import { env } from '../../config/env.js';
import { complete, parseJson } from '../ai/llm.js';
import { mockRecognition } from './mock.js';
import type { RecognitionProvider, RecognitionResult } from './provider.js';

export const SPECIES_LABEL = { dog: 'Chó', cat: 'Mèo', rabbit: 'Thỏ', bird: 'Chim', other: 'Khác' } as const;

const PROMPT = `Bạn là chuyên gia nhận diện thú cưng của DichVuPet. Hãy quan sát ảnh và trả về DUY NHẤT một đối tượng JSON, bằng tiếng Việt:
{
  "species": "dog" | "cat" | "rabbit" | "bird" | "other",
  "breed": string,            // tên giống cụ thể, hoặc "Chó/Mèo lai" nếu là giống lai; nếu ảnh không có động vật: "Không phát hiện thú cưng"
  "confidence": number,       // 0..1, độ chắc chắn thực tế của bạn (đừng luôn đặt cao)
  "traits": string[],         // 3–4 đặc điểm ngoại hình/tính cách đặc trưng của giống
  "careTips": string[]        // 3–4 gợi ý chăm sóc cụ thể cho giống/độ tuổi nhìn thấy
}
Nếu ảnh không có thú cưng, đặt species = "other", confidence ≤ 0.2 và traits/careTips là mảng rỗng. Không thêm chữ nào ngoài JSON.`;

const strings = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim().slice(0, 140)).slice(0, max) : []);

export interface VisionAnswer {
  species: RecognitionResult['species'];
  breed: string;
  confidence: number;
  traits: string[];
  careTips: string[];
}

/** Asks the vision LLM about one image. `hint` tells it what a detector already found so it only has to pick the breed. */
export async function analyzeImage(dataUrl: string, hint?: string): Promise<VisionAnswer> {
  const raw = await complete(
    [
      { role: 'system', content: PROMPT },
      { role: 'user', content: [{ type: 'text', text: hint ?? 'Nhận diện thú cưng trong ảnh này.' }, { type: 'image_url', image_url: { url: dataUrl } }] },
    ],
    { json: true, temperature: 0.2, timeoutMs: 45_000 },
  );
  const out = parseJson<Record<string, unknown>>(raw);
  const species = (typeof out.species === 'string' && out.species in SPECIES_LABEL ? out.species : 'other') as VisionAnswer['species'];
  return {
    species,
    breed: typeof out.breed === 'string' && out.breed.trim() ? out.breed.trim().slice(0, 80) : 'Không xác định',
    confidence: typeof out.confidence === 'number' && Number.isFinite(out.confidence) ? Math.min(1, Math.max(0, out.confidence)) : 0.5,
    traits: strings(out.traits, 5),
    careTips: strings(out.careTips, 5),
  };
}

/** Vision-LLM-only recogniser (used when the YOLO model file is not installed). */
export const llmRecognition: RecognitionProvider = {
  name: `llm:${env.aiModel}`,
  async recognize(input) {
    if (!input.image?.startsWith('data:image/')) return mockRecognition.recognize(input);
    try {
      const a = await analyzeImage(input.image);
      return { ...a, speciesLabel: SPECIES_LABEL[a.species], provider: `llm:${env.aiModel}` };
    } catch (e) {
      console.error('[ai-recognition] LLM failed, using mock fallback:', e instanceof Error ? e.message : e);
      return mockRecognition.recognize(input);
    }
  },
};
