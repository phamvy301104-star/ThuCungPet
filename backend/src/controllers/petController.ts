import type { Request, Response } from 'express';
import * as svc from '../services/petService.js';
import { User } from '../models/User.js';
import { param, HttpError } from '../utils/http.js';

export const list = async (req: Request, res: Response) => res.json(await svc.listPets(req.query));
export const get = async (req: Request, res: Response) => {
  const pet = await svc.getPet(param(req, 'id'));
  const hidden = pet.approval === 'pending' || pet.approval === 'rejected';
  const allowed = req.auth && (req.auth.role === 'admin' || String(pet.seller) === req.auth.id);
  if (hidden && !allowed) throw new HttpError(404, 'Không tìm thấy thú cưng');
  res.json(pet);
};
export const create = async (req: Request, res: Response) => {
  const user = await User.findById(req.auth!.id);
  res.status(201).json(await svc.createPet({ id: req.auth!.id, name: user?.name ?? 'Ẩn danh', role: req.auth!.role }, req.body));
};
export const mine = async (req: Request, res: Response) => res.json(await svc.listMine(req.auth!.id));
export const moderationList = async (req: Request, res: Response) => res.json(await svc.listForModeration(typeof req.query.approval === 'string' ? req.query.approval : undefined));
export const setApproval = async (req: Request, res: Response) => res.json(await svc.setApproval(param(req, 'id'), req.body.approval));
export const remove = async (req: Request, res: Response) => {
  await svc.deletePet(param(req, 'id'), req.auth!.id, req.auth!.role === 'admin');
  res.status(204).end();
};
export const update = async (req: Request, res: Response) => res.json(await svc.updatePet(param(req, 'id'), req.body));
export const favorite = async (req: Request, res: Response) => res.json(await svc.toggleFavorite(req.auth!.id, param(req, 'id')));
export const favorites = async (req: Request, res: Response) => res.json(await svc.myFavorites(req.auth!.id));
