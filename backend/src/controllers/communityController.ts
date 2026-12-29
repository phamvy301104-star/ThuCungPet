import type { Request, Response } from 'express';
import * as posts from '../services/postService.js';
import * as admin from '../services/adminService.js';
import { aiChat } from '../integrations/ai-chat/index.js';
import { petRecognition } from '../integrations/ai-recognition/index.js';
import { param } from '../utils/http.js';

export const listPosts = async (req: Request, res: Response) => res.json(await posts.listPosts(req.query));
export const createPost = async (req: Request, res: Response) => {
  const post = await posts.createPost(req.auth!.id, req.auth!.role, req.body);
  res.status(201).json(post);
};
export const likePost = async (req: Request, res: Response) => res.json(await posts.toggleLike(param(req, 'id'), req.auth!.id));
export const commentPost = async (req: Request, res: Response) => res.status(201).json(await posts.addComment(param(req, 'id'), req.auth!.id, req.body.content));
export const sharePost = async (req: Request, res: Response) => res.json(await posts.sharePost(param(req, 'id')));
export const deletePost = async (req: Request, res: Response) => {
  await posts.deletePost(param(req, 'id'), req.auth!.id, req.auth!.role === 'admin');
  res.status(204).end();
};
export const listForModeration = async (req: Request, res: Response) => res.json(await posts.listForModeration(typeof req.query.status === 'string' ? req.query.status : undefined));
export const setPostStatus = async (req: Request, res: Response) => res.json(await posts.setPostStatus(param(req, 'id'), req.body.status));
export const votePoll = async (req: Request, res: Response) => res.json(await posts.votePoll(param(req, 'id'), req.auth!.id, req.body.option));

export const createContact = async (req: Request, res: Response) => {
  await admin.createContact(req.body);
  res.status(201).json({ message: 'Đã gửi yêu cầu. Chúng tôi sẽ phản hồi trong 2 giờ.' });
};
export const listContacts = async (_req: Request, res: Response) => res.json(await admin.listContacts());
export const handleContact = async (req: Request, res: Response) => res.json(await admin.markContactHandled(param(req, 'id')));

export const stats = async (_req: Request, res: Response) => res.json(await admin.stats());
export const listUsers = async (_req: Request, res: Response) => res.json(await admin.listUsers());
export const setUserRole = async (req: Request, res: Response) => res.json(await admin.setUserRole(param(req, 'id'), req.body.role));

export const chat = async (req: Request, res: Response) => res.json(await aiChat.reply(req.body.message, req.body.history ?? []));
export const recognize = async (req: Request, res: Response) => res.json(await petRecognition.recognize(req.body));
