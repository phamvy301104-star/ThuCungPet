import { llmEnabled } from '../ai/llm.js';
import { llmRecognition } from './llm.js';
import { mockRecognition } from './mock.js';
import { yoloAvailable, yoloRecognition } from './yolo.js';
import type { RecognitionProvider } from './provider.js';

// Preferred: YOLO26l detection (+ LLM breed lookup when a key is set). Without the model file: a vision LLM, then the mock.
export const petRecognition: RecognitionProvider = yoloAvailable() ? yoloRecognition : llmEnabled() ? llmRecognition : mockRecognition;
export type { RecognitionResult, Detection } from './provider.js';
