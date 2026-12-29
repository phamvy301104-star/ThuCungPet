import { Schema, model } from 'mongoose';

const commentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true },
);

export const POST_STATUSES = ['pending', 'approved', 'rejected'] as const;
export const POST_KINDS = ['post', 'pet', 'product', 'poll'] as const;

const pollOptionSchema = new Schema(
  {
    text: { type: String, required: true, maxlength: 120 },
    votes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { _id: true },
);

const postSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 3000 },
    kind: { type: String, enum: POST_KINDS, default: 'post' },
    category: { type: String, enum: ['dog', 'cat', 'trade', 'experience', 'qa'], default: 'experience' },
    emoji: { type: String, default: '' },
    images: [{ type: String }],
    video: { type: String, default: '' },
    poll: { options: [pollOptionSchema] },
    groupName: { type: String, default: '' },
    tags: [{ type: String }],
    petLabel: { type: String, default: '' },
    extraLikes: { type: Number, default: 0 },
    extraComments: { type: Number, default: 0 },
    extraShares: { type: Number, default: 0 },
    price: { type: Number },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],
    shares: { type: Number, default: 0 },
    status: { type: String, enum: POST_STATUSES, default: 'pending' },
  },
  { timestamps: true },
);

export const Post = model('Post', postSchema);
