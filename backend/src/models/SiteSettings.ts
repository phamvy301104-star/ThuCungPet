import { Schema, model } from 'mongoose';

export const SOCIAL_KEYS = ['facebook', 'instagram', 'tiktok', 'youtube', 'zalo', 'discord'] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];

// Single-document collection (key = 'site') holding admin-editable site configuration.
const siteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'site', unique: true },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      tiktok: { type: String, default: '' },
      youtube: { type: String, default: '' },
      zalo: { type: String, default: '' },
      discord: { type: String, default: '' },
    },
    // Receiving account used to build the VietQR transfer code at checkout.
    bank: {
      bankCode: { type: String, default: '' },
      bankName: { type: String, default: '' },
      accountNo: { type: String, default: '' },
      accountName: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

export const SiteSettings = model('SiteSettings', siteSettingsSchema);
