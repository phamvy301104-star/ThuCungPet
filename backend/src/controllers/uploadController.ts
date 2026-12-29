import type { Request, Response } from 'express';
import { saveDataUrl } from '../services/uploadService.js';
import { HttpError } from '../utils/http.js';

export const upload = async (req: Request, res: Response) => {
  const file = req.body?.file;
  if (typeof file !== 'string') throw new HttpError(400, 'Thiếu tệp tải lên');
  res.status(201).json(await saveDataUrl(file));
};
