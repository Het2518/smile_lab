import mongoose from 'mongoose';

const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    institution: { type: String, required: true, trim: true, maxlength: 220 },
    degree: { type: String, required: true, trim: true, maxlength: 120 },
    semesterOrYear: { type: String, required: true, trim: true, maxlength: 80 },
    areaOfInterest: { type: String, required: true, trim: true, maxlength: 180 },
    technicalSkills: { type: String, required: true, trim: true, maxlength: 1000 },
    previousExperience: { type: String, default: '', trim: true, maxlength: 3000 },
    linkedinUrl: { type: String, default: '', trim: true, maxlength: 300 },
    portfolioUrl: { type: String, default: '', trim: true, maxlength: 300 },
    statementOfInterest: { type: String, required: true, trim: true, maxlength: 4000 },
    cvFile: {
      filename: { type: String, required: true },
      originalName: { type: String, required: true },
      mimeType: { type: String, required: true },
      size: { type: Number, required: true },
      diskPath: { type: String, required: true },
    },
    additionalInfo: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'],
      default: 'Pending',
    },
    adminRemarks: { type: String, default: '', trim: true, maxlength: 2000 },
    ipHash: { type: String },
  },
  { timestamps: true },
);

applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ areaOfInterest: 1, degree: 1 });
applicationSchema.index({ email: 1, areaOfInterest: 1, createdAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
