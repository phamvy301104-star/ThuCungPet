import type { Request } from 'express';
import { Post } from '../models/Post.js';
import { HttpError, pagedResult, parsePaging } from '../utils/http.js';
import type { Role } from '../types/index.js';

const authorFields = 'name avatar role verified';

export async function listPosts(query: Request['query']) {
  const paging = parsePaging(query, 10);
  const q: Record<string, unknown> = { status: 'approved' };
  if (typeof query.category === 'string' && query.category && query.category !== 'all') q.category = query.category;
  const [items, total] = await Promise.all([
    Post.find(q).sort({ createdAt: -1 }).skip(paging.skip).limit(paging.limit).populate('author', authorFields).populate('comments.author', authorFields),
    Post.countDocuments(q),
  ]);
  return pagedResult(items, total, paging);
}

/** Admin posts go live immediately since admins are the moderators; everyone else needs approval. */
export async function createPost(userId: string, role: Role, data: Record<string, unknown>) {
  const { pollOptions, ...rest } = data as { pollOptions?: string[] } & Record<string, unknown>;
  const status = role === 'admin' ? 'approved' : 'pending';
  const poll = pollOptions?.length ? { options: pollOptions.map((text) => ({ text, votes: [] })) } : undefined;
  const post = await Post.create({ ...rest, ...(poll ? { poll, kind: 'poll' } : {}), author: userId, status });
  return post.populate('author', authorFields);
}

export async function votePoll(id: string, userId: string, option: number) {
  const post = await findLivePost(id);
  const options = post.poll?.options;
  if (!options?.length || !options[option]) throw new HttpError(400, 'Lựa chọn không hợp lệ');
  const already = options[option].votes.some((v) => String(v) === userId);
  // One vote per user: clear it everywhere, then re-add unless the user clicked their current choice again.
  options.forEach((o) => {
    o.votes = o.votes.filter((v) => String(v) !== userId) as typeof o.votes;
  });
  if (!already) options[option].votes.push(userId as never);
  await post.save();
  return { poll: post.poll };
}

export async function listForModeration(status?: string) {
  const q: Record<string, unknown> = status && status !== 'all' ? { status } : {};
  return Post.find(q).sort({ createdAt: -1 }).limit(200).populate('author', authorFields);
}

export async function setPostStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
  const post = await Post.findByIdAndUpdate(id, { status }, { new: true }).populate('author', authorFields);
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  return post;
}

async function findPost(id: string) {
  const p = await Post.findById(id);
  if (!p) throw new HttpError(404, 'Không tìm thấy bài viết');
  return p;
}

/** Nobody can react to a post before it is approved. */
async function findLivePost(id: string) {
  const p = await findPost(id);
  if (p.status !== 'approved') throw new HttpError(400, 'Bài viết chưa được duyệt');
  return p;
}

export async function toggleLike(id: string, userId: string) {
  const post = await findLivePost(id);
  const liked = post.likes.some((l) => String(l) === userId);
  await Post.updateOne({ _id: id }, liked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } });
  return { liked: !liked, likes: post.likes.length + (liked ? -1 : 1) };
}

export async function addComment(id: string, userId: string, content: string) {
  const post = await findLivePost(id);
  post.comments.push({ author: userId, content } as never);
  await post.save();
  await post.populate('comments.author', authorFields);
  return post.comments[post.comments.length - 1];
}

export async function sharePost(id: string) {
  await findLivePost(id);
  const post = await Post.findByIdAndUpdate(id, { $inc: { shares: 1 } }, { new: true });
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  return { shares: post.shares };
}

export async function deletePost(id: string, userId: string, isAdmin: boolean) {
  const post = await findPost(id);
  if (!isAdmin && String(post.author) !== userId) throw new HttpError(403, 'Bạn không có quyền');
  await post.deleteOne();
}
