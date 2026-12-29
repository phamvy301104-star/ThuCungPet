import type { Request, Response } from 'express';
import * as svc from '../services/bookingService.js';
import { param } from '../utils/http.js';

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

export const listServices = async (req: Request, res: Response) =>
  res.json(await svc.listServices({ category: str(req.query.category), pet: str(req.query.pet), all: req.query.all === 'true' && req.auth?.role === 'admin' }));
export const getService = async (req: Request, res: Response) => res.json(await svc.getService(param(req, 'id')));
export const createService = async (req: Request, res: Response) => res.status(201).json(await svc.createService(req.body));
export const updateService = async (req: Request, res: Response) => res.json(await svc.updateService(param(req, 'id'), req.body));
export const deleteService = async (req: Request, res: Response) => {
  await svc.deleteService(param(req, 'id'));
  res.status(204).end();
};

export const createBooking = async (req: Request, res: Response) => res.status(201).json(await svc.createBooking(req.auth!.id, req.body));
export const myBookings = async (req: Request, res: Response) => res.json(await svc.myBookings(req.auth!.id));
export const allBookings = async (req: Request, res: Response) => res.json(await svc.allBookings(str(req.query.status)));
export const cancelBooking = async (req: Request, res: Response) =>
  res.json(await svc.cancelBooking(param(req, 'id'), req.auth!.id, req.auth!.role === 'admin'));
export const setBookingStatus = async (req: Request, res: Response) => res.json(await svc.setBookingStatus(param(req, 'id'), req.body.status));
