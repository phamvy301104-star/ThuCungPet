import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/http.js';

function signToken(id: string, role: string) {
  return jwt.sign({ id, role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as SignOptions);
}

function publicUser(u: { _id: unknown; name: string; email: string; role: string; phone?: string | null; address?: string | null; avatar?: string | null; points?: number | null }) {
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, phone: u.phone ?? '', address: u.address ?? '', avatar: u.avatar ?? '', points: u.points ?? 0 };
}

export async function register(input: { name: string; email: string; password: string; phone?: string }) {
  if (await User.exists({ email: input.email.toLowerCase() })) throw new HttpError(409, 'Email đã được sử dụng');
  const password = await bcrypt.hash(input.password, 10);
  const user = await User.create({ ...input, password });
  return { token: signToken(String(user._id), user.role), user: publicUser(user) };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user?.password || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  return { token: signToken(String(user._id), user.role), user: publicUser(user) };
}

const google = new OAuth2Client();

async function verifyGoogleCredential(credential: string) {
  if (!env.googleClientId) throw new HttpError(503, 'Đăng nhập Google chưa được cấu hình');
  let payload;
  try {
    payload = (await google.verifyIdToken({ idToken: credential, audience: env.googleClientId })).getPayload();
  } catch (e) {
    console.error('[auth] Google credential rejected:', e instanceof Error ? e.message.slice(0, 120) : e);
    throw new HttpError(401, 'Không xác minh được tài khoản Google, vui lòng thử lại');
  }
  if (!payload?.sub || !payload.email || !payload.email_verified) throw new HttpError(401, 'Tài khoản Google chưa xác minh email');
  return { googleId: payload.sub, email: payload.email.toLowerCase(), name: payload.name?.trim() || payload.email.split('@')[0], avatar: payload.picture ?? '' };
}

/**
 * Signs in (or signs up) with a Google ID token. Emails are not verified at registration, so an existing password
 * account is only linked after its password is confirmed; otherwise whoever registered the email first would share it.
 */
export async function loginWithGoogle(credential: string, password?: string) {
  const g = await verifyGoogleCredential(credential);
  let user = await User.findOne({ googleId: g.googleId });
  if (!user) {
    const existing = await User.findOne({ email: g.email }).select('+password +googleId');
    if (!existing) {
      user = await User.create({ ...g, verified: true });
    } else {
      if (existing.googleId || !existing.password) throw new HttpError(409, 'Email này đã liên kết với một tài khoản Google khác');
      if (!password) throw new HttpError(428, 'Email này đã có tài khoản. Nhập mật khẩu để liên kết với Google.');
      if (!(await bcrypt.compare(password, existing.password))) throw new HttpError(401, 'Mật khẩu không đúng');
      existing.googleId = g.googleId;
      if (!existing.avatar) existing.avatar = g.avatar;
      user = await existing.save();
    }
  }
  return { token: signToken(String(user._id), user.role), user: publicUser(user) };
}

export async function getProfile(id: string) {
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'Không tìm thấy người dùng');
  return publicUser(user);
}

export async function updateProfile(id: string, patch: Record<string, unknown>) {
  const user = await User.findByIdAndUpdate(id, patch, { new: true });
  if (!user) throw new HttpError(404, 'Không tìm thấy người dùng');
  return publicUser(user);
}
