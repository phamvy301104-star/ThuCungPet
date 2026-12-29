import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import * as ort from 'onnxruntime-node';
import { env } from '../../config/env.js';
import { llmEnabled } from '../ai/llm.js';
import { SPECIES_LABEL, analyzeImage, llmRecognition } from './llm.js';
import { mockRecognition } from './mock.js';
import type { Detection, RecognitionProvider, RecognitionResult } from './provider.js';

const SIZE = 640;
const IOU = 0.5;

/** COCO class ids that matter here: 14 bird, 15 cat, 16 dog, plus other animals so non-pets are reported honestly. */
const ANIMALS: Record<number, { name: string; vi: string; species: RecognitionResult['species'] }> = {
  14: { name: 'bird', vi: 'Chim', species: 'bird' },
  15: { name: 'cat', vi: 'Mèo', species: 'cat' },
  16: { name: 'dog', vi: 'Chó', species: 'dog' },
  17: { name: 'horse', vi: 'Ngựa', species: 'other' },
  18: { name: 'sheep', vi: 'Cừu', species: 'other' },
  19: { name: 'cow', vi: 'Bò', species: 'other' },
  20: { name: 'elephant', vi: 'Voi', species: 'other' },
  21: { name: 'bear', vi: 'Gấu', species: 'other' },
  22: { name: 'zebra', vi: 'Ngựa vằn', species: 'other' },
  23: { name: 'giraffe', vi: 'Hươu cao cổ', species: 'other' },
};

const GENERIC_TIPS: Record<string, string[]> = {
  dog: ['Cho ăn 2 bữa/ngày, đủ đạm và đúng độ tuổi', 'Dắt đi dạo và vận động mỗi ngày', 'Tiêm phòng và tẩy giun định kỳ', 'Chải lông và vệ sinh tai, răng thường xuyên'],
  cat: ['Chia nhỏ 3–4 bữa/ngày, luôn có nước sạch', 'Vệ sinh khay cát hằng ngày', 'Chải lông 1–3 lần/tuần để giảm búi lông', 'Tiêm phòng và khám sức khỏe định kỳ'],
  bird: ['Giữ lồng thoáng, tránh gió lùa và khói', 'Thay nước và thức ăn mỗi ngày', 'Cho tiếp xúc ánh nắng nhẹ buổi sáng'],
};

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  score: number;
  cls: number;
}

let session: Promise<ort.InferenceSession> | null = null;
const modelFile = () => path.resolve(env.yoloModelPath);
const getSession = () => (session ??= ort.InferenceSession.create(modelFile(), { graphOptimizationLevel: 'all' }).catch((e) => {
  session = null;
  throw e;
}));

const iou = (a: Box, b: Box) => {
  const w = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const h = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const inter = w * h;
  return inter / ((a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter || 1);
};

function nms(boxes: Box[]) {
  const sorted = [...boxes].sort((a, b) => b.score - a.score);
  const kept: Box[] = [];
  for (const b of sorted) if (kept.every((k) => k.cls !== b.cls || iou(k, b) < IOU)) kept.push(b);
  return kept;
}

/** Runs YOLO26l on an upright JPEG/PNG buffer and returns animal detections in original-image pixels. */
async function detect(upright: Buffer, width: number, height: number): Promise<Box[]> {
  const r = Math.min(SIZE / width, SIZE / height);
  const nw = Math.round(width * r);
  const nh = Math.round(height * r);
  const padX = Math.floor((SIZE - nw) / 2);
  const padY = Math.floor((SIZE - nh) / 2);
  const raw = await sharp(upright)
    .resize(nw, nh)
    .extend({ top: padY, bottom: SIZE - nh - padY, left: padX, right: SIZE - nw - padX, background: { r: 114, g: 114, b: 114 } })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer();

  const plane = SIZE * SIZE;
  const input = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    input[i] = raw[i * 3] / 255;
    input[plane + i] = raw[i * 3 + 1] / 255;
    input[2 * plane + i] = raw[i * 3 + 2] / 255;
  }
  const s = await getSession();
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) });
  const t = out[s.outputNames[0]];
  const data = t.data as Float32Array;
  // Raw head: [1, 4 + classes, anchors] with cx, cy, w, h followed by per-class scores.
  const anchors = t.dims[2];
  const classes = t.dims[1] - 4;
  const found: Box[] = [];
  for (let a = 0; a < anchors; a++) {
    let best = 0;
    let cls = -1;
    for (const id of Object.keys(ANIMALS)) {
      const k = Number(id);
      if (k >= classes) continue;
      const v = data[(4 + k) * anchors + a];
      if (v > best) {
        best = v;
        cls = k;
      }
    }
    if (best < env.yoloConfidence) continue;
    const cx = data[a];
    const cy = data[anchors + a];
    const w = data[2 * anchors + a];
    const h = data[3 * anchors + a];
    found.push({
      x1: Math.max(0, (cx - w / 2 - padX) / r),
      y1: Math.max(0, (cy - h / 2 - padY) / r),
      x2: Math.min(width, (cx + w / 2 - padX) / r),
      y2: Math.min(height, (cy + h / 2 - padY) / r),
      score: best,
      cls,
    });
  }
  return nms(found).slice(0, 8);
}

const dataUrlToBuffer = (url: string) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');

export const yoloAvailable = () => existsSync(modelFile());

/**
 * Detects animals with YOLO26l, then (when an LLM key is set) asks the vision model for the breed on the cropped
 * animal only. The box always comes from YOLO. The species does too, unless the vision model names a different pet:
 * YOLO confuses e.g. Newfoundlands with bears and hairless cats with dogs, and its score does not reveal it.
 */
export const yoloRecognition: RecognitionProvider = {
  name: 'yolo26l',
  async recognize(input) {
    if (!input.image?.startsWith('data:image/')) return mockRecognition.recognize(input);
    try {
      const upright = await sharp(dataUrlToBuffer(input.image), { failOn: 'none' }).rotate().toBuffer();
      const meta = await sharp(upright).metadata();
      const W = meta.width ?? 0;
      const H = meta.height ?? 0;
      if (!W || !H) throw new Error('Unreadable image');

      const boxes = await detect(upright, W, H);
      const detections: Detection[] = boxes.map((b) => ({
        label: ANIMALS[b.cls].name,
        labelVi: ANIMALS[b.cls].vi,
        score: Math.round(b.score * 1000) / 1000,
        box: [b.x1 / W, b.y1 / H, (b.x2 - b.x1) / W, (b.y2 - b.y1) / H],
      }));

      // Pets (dog/cat/bird) win over other animals, then the highest score.
      const primary = [...boxes].sort((a, b) => Number(ANIMALS[b.cls].species !== 'other') - Number(ANIMALS[a.cls].species !== 'other') || b.score - a.score)[0];
      if (!primary) {
        // COCO has no rabbit/hamster/etc.: let the vision model try the whole picture before giving up.
        if (llmEnabled()) {
          const r = await llmRecognition.recognize(input);
          return { ...r, provider: `yolo26l + ${r.provider}`, detections: [] };
        }
        return { species: 'other', speciesLabel: SPECIES_LABEL.other, breed: 'Không phát hiện thú cưng', confidence: 0, traits: [], careTips: [], provider: 'yolo26l', detections: [] };
      }

      const info = ANIMALS[primary.cls];
      const result: RecognitionResult = {
        species: info.species,
        speciesLabel: info.vi,
        breed: info.species === 'other' ? info.vi : `${info.vi} (chưa xác định giống)`,
        confidence: Math.round(primary.score * 100) / 100,
        traits: [],
        careTips: GENERIC_TIPS[info.species] ?? [],
        provider: 'yolo26l',
        detections,
      };

      if (llmEnabled()) {
        try {
          const padX = (primary.x2 - primary.x1) * 0.08;
          const padY = (primary.y2 - primary.y1) * 0.08;
          const left = Math.max(0, Math.floor(primary.x1 - padX));
          const top = Math.max(0, Math.floor(primary.y1 - padY));
          const crop = await sharp(upright)
            .extract({ left, top, width: Math.min(W - left, Math.ceil(primary.x2 - primary.x1 + 2 * padX)), height: Math.min(H - top, Math.ceil(primary.y2 - primary.y1 + 2 * padY)) })
            .resize({ width: 768, height: 768, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 85 })
            .toBuffer();
          const a = await analyzeImage(`data:image/jpeg;base64,${crop.toString('base64')}`, `Một bộ phát hiện đối tượng (YOLO) đoán đây là ${info.vi.toLowerCase()}, nhưng có thể nhầm loài. Hãy tự xác định loài từ ảnh rồi nêu giống cụ thể.`);
          if (a.species !== 'other' && a.species !== info.species) {
            result.correctedFrom = info.vi;
            result.species = a.species;
            result.speciesLabel = SPECIES_LABEL[a.species];
            result.confidence = Math.round(a.confidence * 100) / 100;
            result.careTips = GENERIC_TIPS[a.species] ?? [];
            // The detector's score was for the wrong species, so the box shows the vision model's confidence instead.
            Object.assign(detections[boxes.indexOf(primary)], { label: a.species, labelVi: SPECIES_LABEL[a.species], score: result.confidence });
          }
          if (result.species !== 'other' || a.species !== 'other') result.breed = a.breed;
          if (a.traits.length) result.traits = a.traits;
          if (a.careTips.length) result.careTips = a.careTips;
          result.provider = `yolo26l + llm:${env.aiModel}`;
        } catch (e) {
          console.error('[ai-recognition] breed lookup failed, keeping YOLO result:', e instanceof Error ? e.message : e);
        }
      }
      return result;
    } catch (e) {
      console.error('[ai-recognition] YOLO failed, falling back:', e instanceof Error ? e.message : e);
      return (llmEnabled() ? llmRecognition : mockRecognition).recognize(input);
    }
  },
};
