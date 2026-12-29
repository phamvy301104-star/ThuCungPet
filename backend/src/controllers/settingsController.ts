import type { Request, Response } from 'express';
import * as settings from '../services/settingsService.js';

export const get = async (_req: Request, res: Response) => res.json(await settings.getSettings());
export const updateSocial = async (req: Request, res: Response) => res.json(await settings.updateSocial(req.body.social));
export const updateBank = async (req: Request, res: Response) => res.json(await settings.updateBank(req.body.bank));
