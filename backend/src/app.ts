import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middlewares/error.js';
import { authenticate } from './middlewares/auth.js';
import { upload } from './controllers/uploadController.js';
import { UPLOAD_DIR } from './services/uploadService.js';

export const app = express();

// Behind Caddy/Nginx: needed so rate limiting sees the real client IP instead of the proxy's.
if (env.isProd) app.set('trust proxy', 1);

// Uploaded files are loaded cross-origin by the SPA in production, so relax CORP for them.
// CSP is off because the SPA (inline styles, VietQR/Google images) is served by this app in single-process mode.
// Google sign-in opens a popup that must reach back to this page and needs to see the page's origin.
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(cors({ origin: env.clientUrl.split(','), credentials: true }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', immutable: true }));
// Registered before the global 8mb parser: short videos need a larger JSON body.
app.post('/api/uploads', express.json({ limit: '40mb' }), authenticate, upload);
app.use(express.json({ limit: '8mb' }));
if (!env.isProd) app.use(morgan('dev'));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 100, standardHeaders: true, legacyHeaders: false }));
// Each AI call costs quota/money, so cap it per client.
app.use('/api/ai', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { message: 'Bạn gửi quá nhanh, vui lòng thử lại sau ít phút.' } }));
app.use('/api', routes);

// Single-process mode (e.g. Cloudflare Tunnel): serve the built SPA when frontend/dist exists. Behind Caddy/Nginx the proxy serves it instead.
const FRONTEND_DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'frontend', 'dist');
if (env.isProd && env.serveFrontend && fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
  app.use(express.static(FRONTEND_DIST, { index: false, setHeaders: (res, file) => {
    if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } }));
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => res.sendFile(path.join(FRONTEND_DIST, 'index.html')));
}
app.use(notFound);
app.use(errorHandler);
