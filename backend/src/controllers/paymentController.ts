import { timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import * as orders from '../services/orderService.js';
import { getBank } from '../services/settingsService.js';

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * SePay webhook (https://docs.sepay.vn): POST with `Authorization: Apikey <key>`.
 * Disabled until SEPAY_WEBHOOK_KEY is configured.
 */
export const sepayWebhook = async (req: Request, res: Response) => {
  if (!env.sepayWebhookKey) return res.status(503).json({ success: false, message: 'Webhook chưa được cấu hình' });
  const token = (req.header('authorization') ?? '').replace(/^Apikey\s+/i, '');
  if (!safeEqual(token, env.sepayWebhookKey)) return res.status(401).json({ success: false, message: 'Sai khóa xác thực' });

  const body = req.body as { transferType?: string; transferAmount?: number; content?: string; code?: string; description?: string; accountNumber?: string };
  if (body.transferType !== 'in') return res.json({ success: true, ignored: 'not-incoming' });

  const bank = await getBank();
  if (bank.accountNo && body.accountNumber && body.accountNumber !== bank.accountNo) return res.json({ success: true, ignored: 'other-account' });

  const memo = [body.code, body.content, body.description].filter(Boolean).join(' ');
  const result = await orders.confirmTransfer({ content: memo, amount: Number(body.transferAmount) || 0 });
  return res.json({ success: true, ...result });
};
