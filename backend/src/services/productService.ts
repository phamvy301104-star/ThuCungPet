import type { Request } from 'express';
import { Product } from '../models/Product.js';
import { demoStats } from '../config/demoStats.js';
import { HttpError, escapeRegex, pagedResult, parsePaging } from '../utils/http.js';

export async function listProducts(query: Request['query']) {
  const paging = parsePaging(query, 10);
  const q: Record<string, unknown> = {};
  if (typeof query.q === 'string' && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    q.$or = [{ name: rx }, { brand: rx }];
  }
  if (typeof query.category === 'string' && query.category) q.category = query.category;
  if (typeof query.pet === 'string' && query.pet) q.forPet = query.pet;
  if (typeof query.brand === 'string' && query.brand) q.brand = { $in: query.brand.split(',') };
  if (query.featured === 'true') q.featured = true;
  if (query.sale === 'true') q.oldPrice = { $exists: true, $ne: null };
  const price: Record<string, number> = {};
  if (query.minPrice) price.$gte = Number(query.minPrice);
  if (query.maxPrice) price.$lte = Number(query.maxPrice);
  if (Object.keys(price).length) q.price = price;

  const sorts: Record<string, Record<string, 1 | -1>> = {
    popular: { rank: 1, reviews: -1 },
    priceAsc: { price: 1 },
    priceDesc: { price: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
  };
  const sort = sorts[String(query.sort)] ?? sorts.popular;

  const [items, total] = await Promise.all([
    Product.find(q).sort(sort).skip(paging.skip).limit(paging.limit),
    Product.countDocuments(q),
  ]);
  return pagedResult(items, total, paging);
}

export async function productFacets() {
  const s = demoStats.products;
  return {
    total: s.total,
    categories: Object.entries(s.categories).map(([key, count]) => ({ key, count })),
    brands: s.brands,
  };
}

export async function getProduct(id: string) {
  const p = await Product.findById(id);
  if (!p) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  return p;
}

export const createProduct = (data: Record<string, unknown>) => Product.create(data);

export async function updateProduct(id: string, data: Record<string, unknown>) {
  const p = await Product.findByIdAndUpdate(id, data, { new: true });
  if (!p) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  return p;
}

export async function deleteProduct(id: string) {
  const p = await Product.findByIdAndDelete(id);
  if (!p) throw new HttpError(404, 'Không tìm thấy sản phẩm');
}
