import mongoose from 'mongoose';

const { Schema } = mongoose;

const newsItemSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['news', 'announcement', 'achievement', 'award', 'research_update'],
      default: 'news',
    },
    summary: { type: String, required: true, trim: true },
    content: { type: String, default: '', trim: true },
    dateLabel: { type: String, required: true, trim: true },
    publishedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isFeatured: { type: Boolean, default: false },
    coverImageUrl: { type: String, trim: true },
    externalUrl: { type: String, trim: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

newsItemSchema.index({ status: 1, publishedAt: -1 });
newsItemSchema.index({ title: 'text', summary: 'text', tags: 'text' });

export const NewsItem = mongoose.model('NewsItem', newsItemSchema);
