import mongoose from 'mongoose';

const { Schema } = mongoose;

const projectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    status: { type: String, enum: ['ongoing', 'completed', 'proposed'], default: 'ongoing' },
    overview: { type: String, required: true, trim: true },
    problemStatement: { type: String, default: '', trim: true },
    objectives: { type: [String], default: [] },
    methodology: { type: String, default: '', trim: true },
    technologies: { type: [String], default: [] },
    outcomes: { type: [String], default: [] },
    researchAreaIds: [{ type: Schema.Types.ObjectId, ref: 'ResearchArea' }],
    teamIds: [{ type: Schema.Types.ObjectId, ref: 'Researcher' }],
    publicationIds: [{ type: Schema.Types.ObjectId, ref: 'Publication' }],
    coverImageUrl: { type: String, trim: true },
    diagramUrls: { type: [String], default: [] },
    fundingAgency: { type: String, trim: true },
    startDate: { type: String, trim: true },
    endDate: { type: String, trim: true },
    externalUrl: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, isPublished: 1, isFeatured: 1 });
projectSchema.index({ title: 'text', overview: 'text', technologies: 'text' });

export const Project = mongoose.model('Project', projectSchema);
