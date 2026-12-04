import mongoose from 'mongoose';

const { Schema } = mongoose;

const homepageSectionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    sectionType: {
      type: String,
      enum: [
        'hero',
        'stats',
        'research_areas',
        'faculty_spotlight',
        'featured_projects',
        'featured_publications',
        'team_preview',
        'highlights_gallery',
        'news_and_patents',
        'openings_cta',
        'custom',
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true },
    description: { type: String, trim: true },
    isEnabled: { type: Boolean, default: true },
    order: { type: Number, required: true, default: 0 },
    backgroundStyle: { type: String, enum: ['default', 'alt', 'navy'], default: 'default' },
    maxItems: { type: Number, min: 1, max: 24 },
    customContent: { type: String },
    ctaLabel: { type: String, trim: true },
    ctaHref: { type: String, trim: true },
  },
  { timestamps: true },
);

homepageSectionSchema.index({ order: 1, isEnabled: 1 });

export const HomepageSection = mongoose.model('HomepageSection', homepageSectionSchema);
