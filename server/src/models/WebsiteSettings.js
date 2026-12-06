import mongoose from 'mongoose';

const { Schema } = mongoose;

const websiteSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    labName: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    logoUrl: { type: String, required: true, default: '/uploads/seed/logo.png' },
    faviconUrl: { type: String, default: '/uploads/seed/logo.png' },
    colors: {
      primaryNavy: { type: String, default: '#0b2a5e' },
      accentGreen: { type: String, default: '#5bb02a' },
      signalCyan: { type: String, default: '#7fd8ff' },
      accentBlue: { type: String, default: '#1f6fd1' },
      surfaceLight: { type: String, default: '#f3f5fb' },
      surfaceDark: { type: String, default: '#06122e' },
    },
    typography: {
      displayFont: { type: String, default: 'Red Hat Display' },
      bodyFont: { type: String, default: 'Red Hat Text' },
    },
    hero: {
      heading: { type: String, required: true },
      subheading: { type: String, required: true },
      description: { type: String, required: true },
      primaryCtaLabel: { type: String, default: 'Join the lab' },
      primaryCtaHref: { type: String, default: '/contact#join' },
      secondaryCtaLabel: { type: String, default: 'Read our work' },
      secondaryCtaHref: { type: String, default: '/publications' },
      monitorEnabled: { type: Boolean, default: true },
      heroImageUrl: { type: String },
      slides: {
        type: [
          {
            imageUrl: { type: String, required: true },
            title: { type: String, default: '' },
            caption: { type: String, default: '' },
            ctaLabel: { type: String, default: '' },
            ctaHref: { type: String, default: '' },
          },
        ],
        default: [],
      },
    },
    tickerItems: { type: [String], default: [] },
    openingBanner: {
      isActive: { type: Boolean, default: true },
      badge: { type: String, default: 'Current opening' },
      title: { type: String, default: '' },
      subtitle: { type: String, default: '' },
      description: { type: String, default: '' },
      researchAreas: { type: [String], default: [] },
      positions: { type: String, default: '' },
      mentor: { type: String, default: '' },
      stipend: { type: String, default: '' },
      deadlineText: { type: String, default: '' },
      deadlineIso: { type: String, default: '' },
      applyUrl: { type: String, default: '' },
      contactEmail: { type: String, default: '' },
      facultyProfileUrl: { type: String, default: '' },
    },
    about: {
      overview: { type: String, default: '' },
      vision: { type: String, default: '' },
      mission: { type: String, default: '' },
      philosophy: { type: String, default: '' },
      approach: { type: String, default: '' },
      objectives: { type: [String], default: [] },
      collaborationNote: { type: String, default: '' },
    },
    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      office: { type: String, default: '' },
      address: { type: String, default: '' },
      mapQuery: { type: String, default: 'Dhirubhai Ambani University, Gandhinagar' },
      mapEmbedUrl: { type: String, default: '' },
      collaborationIntro: { type: String, default: '' },
    },
    socialLinks: {
      googleScholar: { type: String },
      github: { type: String },
      linkedin: { type: String },
      universityProfile: { type: String },
    },
    footer: {
      copyrightText: { type: String, default: '' },
      subtitle: { type: String, default: '' },
    },
    seo: {
      defaultTitle: { type: String, default: 'SMILE Lab — Signal and Medical Image Learning Lab, DAU' },
      defaultDescription: { type: String, default: '' },
      keywords: { type: [String], default: [] },
      ogImageUrl: { type: String },
    },
  },
  { timestamps: true },
);

export const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);
