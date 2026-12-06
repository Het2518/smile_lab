import { z } from 'zod';

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid 6-digit hex color')
  .optional();

export const websiteSettingsUpdateSchema = z.object({
  labName: z.string().min(2).max(140).trim().optional(),
  shortName: z.string().min(2).max(40).trim().optional(),
  tagline: z.string().max(260).trim().optional(),
  institution: z.string().max(200).trim().optional(),
  location: z.string().max(200).trim().optional(),
  logoUrl: z.string().max(400).trim().optional(),
  faviconUrl: z.string().max(400).trim().optional(),
  colors: z
    .object({
      primaryNavy: hexColor,
      accentGreen: hexColor,
      signalCyan: hexColor,
      accentBlue: hexColor,
      surfaceLight: hexColor,
      surfaceDark: hexColor,
    })
    .optional(),
  typography: z
    .object({
      displayFont: z.string().min(2).max(80).trim().optional(),
      bodyFont: z.string().min(2).max(80).trim().optional(),
    })
    .optional(),
  hero: z
    .object({
      heading: z.string().min(2).max(200).trim().optional(),
      subheading: z.string().max(240).trim().optional(),
      description: z.string().max(1000).trim().optional(),
      primaryCtaLabel: z.string().max(60).trim().optional(),
      primaryCtaHref: z.string().max(200).trim().optional(),
      secondaryCtaLabel: z.string().max(60).trim().optional(),
      secondaryCtaHref: z.string().max(200).trim().optional(),
      monitorEnabled: z.boolean().optional(),
      heroImageUrl: z.string().max(400).trim().optional().or(z.literal('')),
      slides: z
        .array(
          z.object({
            imageUrl: z.string().min(1).max(400).trim(),
            title: z.string().max(180).trim().optional().default(''),
            caption: z.string().max(320).trim().optional().default(''),
            ctaLabel: z.string().max(60).trim().optional().default(''),
            ctaHref: z.string().max(200).trim().optional().default(''),
          }),
        )
        .optional(),
    })
    .optional(),
  tickerItems: z.array(z.string().min(2).max(240).trim()).optional(),
  openingBanner: z
    .object({
      isActive: z.boolean().optional(),
      badge: z.string().max(60).trim().optional(),
      title: z.string().max(200).trim().optional(),
      subtitle: z.string().max(300).trim().optional(),
      description: z.string().max(1500).trim().optional(),
      researchAreas: z.array(z.string().max(200).trim()).optional(),
      positions: z.string().max(120).trim().optional(),
      mentor: z.string().max(120).trim().optional(),
      stipend: z.string().max(200).trim().optional(),
      deadlineText: z.string().max(80).trim().optional(),
      deadlineIso: z.string().max(60).trim().optional(),
      applyUrl: z.string().max(300).trim().optional(),
      contactEmail: z.string().max(160).trim().optional(),
      facultyProfileUrl: z.string().max(300).trim().optional(),
    })
    .optional(),
  about: z
    .object({
      overview: z.string().max(4000).trim().optional(),
      vision: z.string().max(1500).trim().optional(),
      mission: z.string().max(1500).trim().optional(),
      philosophy: z.string().max(2000).trim().optional(),
      approach: z.string().max(2000).trim().optional(),
      objectives: z.array(z.string().max(400).trim()).optional(),
      collaborationNote: z.string().max(1500).trim().optional(),
    })
    .optional(),
  contact: z
    .object({
      email: z.string().max(160).trim().optional(),
      phone: z.string().max(60).trim().optional(),
      office: z.string().max(200).trim().optional(),
      address: z.string().max(400).trim().optional(),
      mapQuery: z.string().max(240).trim().optional(),
      mapEmbedUrl: z.string().max(600).trim().optional(),
      collaborationIntro: z.string().max(1000).trim().optional(),
    })
    .optional(),
  socialLinks: z
    .object({
      googleScholar: z.string().max(300).trim().optional().or(z.literal('')),
      github: z.string().max(300).trim().optional().or(z.literal('')),
      linkedin: z.string().max(300).trim().optional().or(z.literal('')),
      universityProfile: z.string().max(300).trim().optional().or(z.literal('')),
    })
    .optional(),
  footer: z
    .object({
      copyrightText: z.string().max(260).trim().optional(),
      subtitle: z.string().max(260).trim().optional(),
    })
    .optional(),
  seo: z
    .object({
      defaultTitle: z.string().max(160).trim().optional(),
      defaultDescription: z.string().max(320).trim().optional(),
      keywords: z.array(z.string().max(60).trim()).optional(),
      ogImageUrl: z.string().max(300).trim().optional().or(z.literal('')),
    })
    .optional(),
});

export const homepageSectionSchema = z.object({
  key: z.string().min(2).max(60).trim().optional(),
  sectionType: z.enum([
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
  ]),
  title: z.string().min(2).max(160).trim(),
  subtitle: z.string().max(300).trim().optional().or(z.literal('')),
  description: z.string().max(1200).trim().optional().or(z.literal('')),
  isEnabled: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(100).default(0),
  backgroundStyle: z.enum(['default', 'alt', 'navy']).default('default'),
  maxItems: z.coerce.number().int().min(1).max(24).optional(),
  customContent: z.string().max(6000).optional(),
  ctaLabel: z.string().max(60).trim().optional().or(z.literal('')),
  ctaHref: z.string().max(200).trim().optional().or(z.literal('')),
});

export const reorderSectionsSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export const navigationMenuSchema = z.object({
  label: z.string().min(1).max(60).trim(),
  path: z.string().min(1).max(200).trim(),
  location: z.enum(['header', 'footer']).default('header'),
  order: z.coerce.number().int().min(0).max(100).default(0),
  isVisible: z.boolean().default(true),
  isExternal: z.boolean().default(false),
});
