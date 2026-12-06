import mongoose from 'mongoose';

const { Schema } = mongoose;

const educationSchema = new Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    year: { type: String, trim: true },
    details: { type: String, trim: true },
  },
  { _id: false },
);

const researcherSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    category: {
      type: String,
      enum: ['faculty', 'collaborator', 'phd', 'mtech', 'btech', 'intern', 'associate', 'alumni'],
      required: true,
    },
    designation: { type: String, required: true, trim: true },
    affiliation: { type: String, default: 'SMILE Lab, DAU Gandhinagar', trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    office: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    photoMediaId: { type: Schema.Types.ObjectId, ref: 'Media' },
    shortBio: { type: String, default: '', trim: true },
    biography: { type: String, default: '', trim: true },
    education: { type: [educationSchema], default: [] },
    researchInterests: { type: [String], default: [] },
    technicalInterests: { type: [String], default: [] },
    currentResearchWork: { type: String, trim: true },
    teaching: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    links: {
      github: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      googleScholar: { type: String, trim: true },
      orcid: { type: String, trim: true },
      website: { type: String, trim: true },
      universityProfile: { type: String, trim: true },
    },
    batchOrCohort: { type: String, trim: true },
    currentPosition: { type: String, trim: true },
    displayOrder: { type: Number, default: 10 },
    isVisible: { type: Boolean, default: true },
    isProfileIncomplete: { type: Boolean, default: false },
  },
  { timestamps: true },
);

researcherSchema.index({ category: 1, isVisible: 1, displayOrder: 1 });
researcherSchema.index({ name: 'text', researchInterests: 'text', designation: 'text' });

export const Researcher = mongoose.model('Researcher', researcherSchema);
