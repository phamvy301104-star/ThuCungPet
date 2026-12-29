export interface Detection {
  /** COCO class name (English) and its Vietnamese label. */
  label: string;
  labelVi: string;
  score: number;
  /** Box as fractions of the image: [x, y, width, height]. */
  box: [number, number, number, number];
}

export interface RecognitionResult {
  species: 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';
  speciesLabel: string;
  breed: string;
  confidence: number;
  traits: string[];
  careTips: string[];
  provider: string;
  /** Every animal the detector found (YOLO only). */
  detections?: Detection[];
  /** Vietnamese label the detector first gave, when the vision model overruled its species. */
  correctedFrom?: string;
}

export interface RecognitionProvider {
  name: string;
  recognize(input: { fileName?: string; image?: string }): Promise<RecognitionResult>;
}
