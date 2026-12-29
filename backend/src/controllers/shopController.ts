import type { Request, Response } from 'express';
import * as products from '../services/productService.js';
import * as orders from '../services/orderService.js';
import { param } from '../utils/http.js';

export const listProducts = async (req: Request, res: Response) => res.json(await products.listProducts(req.query));
export const facets = async (_req: Request, res: Response) => res.json(await products.productFacets());
export const getProduct = async (req: Request, res: Response) => res.json(await products.getProduct(param(req, 'id')));
export const createProduct = async (req: Request, res: Response) => res.status(201).json(await products.createProduct(req.body));
export const updateProduct = async (req: Request, res: Response) => res.json(await products.updateProduct(param(req, 'id'), req.body));
export const deleteProduct = async (req: Request, res: Response) => {
  await products.deleteProduct(param(req, 'id'));
  res.status(204).end();
};

export const createOrder = async (req: Request, res: Response) => res.status(201).json(await orders.createOrder(req.auth!.id, req.body));
export const myOrders = async (req: Request, res: Response) => res.json(await orders.myOrders(req.auth!.id));
export const allOrders = async (_req: Request, res: Response) => res.json(await orders.allOrders());
export const setOrderStatus = async (req: Request, res: Response) => res.json(await orders.setOrderStatus(param(req, 'id'), req.body.status));
export const getOrder = async (req: Request, res: Response) => res.json(await orders.getOrder(param(req, 'id'), req.auth!.id, req.auth!.role !== 'user'));
export const markOrderPaid = async (req: Request, res: Response) => res.json(await orders.markPaid(param(req, 'id')));
