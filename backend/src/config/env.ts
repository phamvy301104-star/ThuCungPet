import 'dotenv/config';

if (process.env.NODE_ENV === 'production' && (process.env.JWT_SECRET ?? '').length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/dichvupet',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  isProd: process.env.NODE_ENV === 'production',
  // Set SERVE_FRONTEND=false when a reverse proxy serves frontend/dist itself.
  serveFrontend: process.env.SERVE_FRONTEND !== 'false',
  // Shared secret SePay sends with each bank-transfer webhook; leave empty to disable auto-confirmation.
  sepayWebhookKey: process.env.SEPAY_WEBHOOK_KEY ?? '',
  // OAuth client id for "Sign in with Google"; leave empty to disable it. Not a secret: the browser needs it too.
  googleClientId: (process.env.GOOGLE_CLIENT_ID ?? '').trim(),
  // OpenAI-compatible LLM (defaults target Google Gemini). Without a key the app falls back to the built-in rule-based/mock providers.
  aiApiKey: process.env.AI_API_KEY ?? '',
  aiBaseUrl: (process.env.AI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta/openai').replace(/\/+$/, ''),
  aiModel: process.env.AI_MODEL ?? 'gemini-3.5-flash-lite',
  // YOLO26l (ONNX) powers pet detection. Download: https://huggingface.co/Younicorn/yolo26l-ONNX (onnx/model.onnx -> backend/models/yolo26l.onnx)
  yoloModelPath: process.env.YOLO_MODEL_PATH ?? 'models/yolo26l.onnx',
  yoloConfidence: Number(process.env.YOLO_CONFIDENCE ?? 0.25),
};
