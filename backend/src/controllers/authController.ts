import type { Request, Response } from 'express';
import * as auth from '../services/authService.js';

export const register = async (req: Request, res: Response) => res.status(201).json(await auth.register(req.body));
export const login = async (req: Request, res: Response) => res.json(await auth.login(req.body.email, req.body.password));
export const googleLogin = async (req: Request, res: Response) => res.json(await auth.loginWithGoogle(req.body.credential, req.body.password));
export const me = async (req: Request, res: Response) => res.json(await auth.getProfile(req.auth!.id));
export const updateMe = async (req: Request, res: Response) => res.json(await auth.updateProfile(req.auth!.id, req.body));
