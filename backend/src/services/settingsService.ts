import { env } from '../config/env.js';
import { SiteSettings, SOCIAL_KEYS, type SocialKey } from '../models/SiteSettings.js';

type SocialLinks = Record<SocialKey, string>;
export interface BankAccount {
  bankCode: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}

interface SettingsDoc {
  social?: Partial<SocialLinks> | null;
  bank?: Partial<BankAccount> | null;
}

const toPublic = (doc: SettingsDoc | null) => ({
  social: Object.fromEntries(SOCIAL_KEYS.map((k) => [k, doc?.social?.[k] ?? ''])) as SocialLinks,
  bank: {
    bankCode: doc?.bank?.bankCode ?? '',
    bankName: doc?.bank?.bankName ?? '',
    accountNo: doc?.bank?.accountNo ?? '',
    accountName: doc?.bank?.accountName ?? '',
  } as BankAccount,
  googleClientId: env.googleClientId,
});

const update = async (set: Record<string, string>) =>
  toPublic(await SiteSettings.findOneAndUpdate({ key: 'site' }, { $set: set }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean());

export const getSettings = async () => toPublic(await SiteSettings.findOne({ key: 'site' }).lean());
export const getBank = async () => (await getSettings()).bank;

export const updateSocial = (social: Partial<SocialLinks>) =>
  update(Object.fromEntries(Object.entries(social).map(([k, val]) => [`social.${k}`, val])));

export const updateBank = (bank: BankAccount) => update(Object.fromEntries(Object.entries(bank).map(([k, val]) => [`bank.${k}`, val])));
