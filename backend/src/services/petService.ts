import type { Request } from 'express';
import { PetListing } from '../models/PetListing.js';
import { User } from '../models/User.js';
import { demoStats } from '../config/demoStats.js';
import { HttpError, escapeRegex, pagedResult, parsePaging } from '../utils/http.js';
import type { Role } from '../types/index.js';

// Listings created before moderation existed have no `approval` field and count as live.
export const liveListing = { status: 'available', approval: { $nin: ['pending', 'rejected'] } } as const;

export async function listPets(query: Request['query']) {
  const paging = parsePaging(query, 8);
  const q: Record<string, unknown> = { ...liveListing };
  if (typeof query.q === 'string' && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    q.$or = [{ name: rx }, { breed: rx }, { description: rx }];
  }
  if (typeof query.species === 'string' && query.species) q.species = query.species;
  if (typeof query.gender === 'string' && query.gender) q.gender = query.gender;
  if (typeof query.sellerType === 'string' && query.sellerType) q.sellerType = query.sellerType;
  if (typeof query.location === 'string' && query.location) q.location = new RegExp(escapeRegex(query.location), 'i');
  if (typeof query.breed === 'string' && query.breed) q.breed = query.breed;
  if (query.maxAge) q.ageMonths = { $lte: Number(query.maxAge) };
  if (query.featured === 'true') q.featured = true;
  const price: Record<string, number> = {};
  if (query.minPrice) price.$gte = Number(query.minPrice);
  if (query.maxPrice) price.$lte = Number(query.maxPrice);
  if (Object.keys(price).length) q.price = price;

  const sorts: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    priceAsc: { price: 1 },
    priceDesc: { price: -1 },
  };
  const sort = sorts[String(query.sort)] ?? sorts.newest;

  const [items, total, counts] = await Promise.all([
    PetListing.find(q).sort(sort).skip(paging.skip).limit(paging.limit),
    PetListing.countDocuments(q),
    PetListing.aggregate([{ $match: { ...liveListing } }, { $group: { _id: '$species', count: { $sum: 1 } } }]),
  ]);
  const speciesCounts = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  return { ...pagedResult(items, total, paging), speciesCounts, stats: demoStats.pets };
}

export async function getPet(id: string) {
  const p = await PetListing.findById(id);
  if (!p) throw new HttpError(404, 'Không tìm thấy thú cưng');
  return p;
}

export async function createPet(user: { id: string; name: string; role: Role }, data: Record<string, unknown>) {
  const approval = user.role === 'admin' ? 'approved' : 'pending';
  // The verified and featured badges are the shop's to give.
  const badges = user.role === 'admin' ? {} : { verified: false, featured: false };
  return PetListing.create({ ...data, ...badges, seller: user.id, sellerName: user.name, sellerType: 'personal', approval });
}

export const listMine = (userId: string) => PetListing.find({ seller: userId }).sort({ createdAt: -1 });

export function listForModeration(approval?: string) {
  const q: Record<string, unknown> = approval && approval !== 'all' ? { approval } : {};
  return PetListing.find(q).sort({ createdAt: -1 }).limit(200);
}

export async function setApproval(id: string, approval: 'pending' | 'approved' | 'rejected') {
  const p = await PetListing.findByIdAndUpdate(id, { approval }, { new: true });
  if (!p) throw new HttpError(404, 'Không tìm thấy thú cưng');
  return p;
}

export async function deletePet(id: string, userId: string, canModerate: boolean) {
  const p = await getPet(id);
  if (!canModerate && String(p.seller) !== userId) throw new HttpError(403, 'Bạn không có quyền');
  await p.deleteOne();
}

export async function updatePet(id: string, data: Record<string, unknown>) {
  const p = await PetListing.findByIdAndUpdate(id, data, { new: true });
  if (!p) throw new HttpError(404, 'Không tìm thấy thú cưng');
  return p;
}

export async function toggleFavorite(userId: string, petId: string) {
  await getPet(petId);
  const user = await User.findById(userId);
  if (!user) throw new HttpError(404, 'Không tìm thấy người dùng');
  const has = user.favorites.some((f) => String(f) === petId);
  await User.updateOne({ _id: userId }, has ? { $pull: { favorites: petId } } : { $addToSet: { favorites: petId } });
  return { favorited: !has };
}

export async function myFavorites(userId: string) {
  const user = await User.findById(userId).populate('favorites');
  return user?.favorites ?? [];
}
