import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === '' ||
      v.startsWith('/') ||
      v.startsWith('http://') ||
      v.startsWith('https://') ||
      v.startsWith('mailto:'),
    'Must be a valid URL or relative path',
  )
  .optional();

export const researcherSchema = z.object({
  slug: z.string().min(2).max(120).trim().optional(),
  name: z.string().min(2).max(140).trim(),
  category: z.enum(['faculty', 'mtech', 'phd', 'associate', 'alumni', 'collaborator']),
  designation: z.string().min(2).max(160).trim(),
  affiliation: z.string().max(200).trim().default('SMILE Lab, DAU Gandhinagar'),
  email: z.string().email().max(160).trim().optional().or(z.literal('')),
  phone: z.string().max(40).trim().optional().or(z.literal('')),
  office: z.string().max(200).trim().optional().or(z.literal('')),
  photoUrl: optionalUrl,
  photoMediaId: z.string().optional().or(z.literal('')),
  shortBio: z.string().max(500).trim().default(''),
  biography: z.string().max(5000).trim().default(''),
  education: z
    .array(
      z.object({
        degree: z.string().min(1).max(200).trim(),
        institution: z.string().min(1).max(250).trim(),
        year: z.string().max(30).trim().optional(),
        details: z.string().max(400).trim().optional(),
      }),
    )
    .default([]),
  researchInterests: z.array(z.string().max(120).trim()).default([]),
  technicalInterests: z.array(z.string().max(120).trim()).default([]),
  currentResearchWork: z.string().max(2000).trim().optional().or(z.literal('')),
  teaching: z.array(z.string().max(200).trim()).default([]),
  achievements: z.array(z.string().max(400).trim()).default([]),
  links: z
    .object({
      github: optionalUrl,
      linkedin: optionalUrl,
      googleScholar: optionalUrl,
      orcid: optionalUrl,
      website: optionalUrl,
      universityProfile: optionalUrl,
    })
    .default({}),
  batchOrCohort: z.string().max(80).trim().optional().or(z.literal('')),
  currentPosition: z.string().max(200).trim().optional().or(z.literal('')),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(10),
  isVisible: z.boolean().default(true),
  isProfileIncomplete: z.boolean().default(false),
});

export const researchAreaSchema = z.object({
  slug: z.string().min(2).max(120).trim().optional(),
  title: z.string().min(2).max(180).trim(),
  shortTitle: z.string().min(2).max(80).trim(),
  summary: z.string().min(10).max(800).trim(),
  introduction: z.string().max(4000).trim().default(''),
  motivation: z.string().max(4000).trim().default(''),
  objectives: z.array(z.string().max(400).trim()).default([]),
  methodologies: z.array(z.string().max(400).trim()).default([]),
  keywords: z.array(z.string().max(80).trim()).default([]),
  iconKey: z.string().max(50).trim().default('activity'),
  accentColor: z.string().max(30).trim().optional(),
  coverImageUrl: optionalUrl,
  researcherIds: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const projectSchema = z.object({
  slug: z.string().min(2).max(140).trim().optional(),
  title: z.string().min(3).max(240).trim(),
  status: z.enum(['ongoing', 'completed', 'proposed']).default('ongoing'),
  overview: z.string().min(10).max(2000).trim(),
  problemStatement: z.string().max(3000).trim().default(''),
  objectives: z.array(z.string().max(400).trim()).default([]),
  methodology: z.string().max(4000).trim().default(''),
  technologies: z.array(z.string().max(80).trim()).default([]),
  outcomes: z.array(z.string().max(500).trim()).default([]),
  researchAreaIds: z.array(z.string()).default([]),
  teamIds: z.array(z.string()).default([]),
  publicationIds: z.array(z.string()).default([]),
  coverImageUrl: optionalUrl,
  diagramUrls: z.array(z.string().trim()).default([]),
  fundingAgency: z.string().max(200).trim().optional().or(z.literal('')),
  startDate: z.string().max(40).trim().optional().or(z.literal('')),
  endDate: z.string().max(40).trim().optional().or(z.literal('')),
  externalUrl: optionalUrl,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const publicationSchema = z.object({
  slug: z.string().min(2).max(180).trim().optional(),
  title: z.string().min(3).max(400).trim(),
  category: z.enum(['Journal', 'Conference', 'Chapter', 'Patent', 'Preprint']),
  year: z.coerce.number().int().min(1990).max(2100).optional().nullable(),
  authors: z.array(z.string().min(1).max(140).trim()).min(1),
  highlightAuthor: z.string().max(140).trim().optional(),
  venue: z.string().min(2).max(300).trim(),
  doi: z.string().max(180).trim().optional().or(z.literal('')),
  externalUrl: optionalUrl,
  pdfUrl: optionalUrl,
  pdfMediaId: z.string().optional().or(z.literal('')),
  abstract: z.string().max(6000).trim().optional().or(z.literal('')),
  keywords: z.array(z.string().max(80).trim()).default([]),
  researchAreaIds: z.array(z.string()).default([]),
  researcherIds: z.array(z.string()).default([]),
  patentNumber: z.string().max(100).trim().optional().or(z.literal('')),
  patentStatus: z.string().max(100).trim().optional().or(z.literal('')),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const newsSchema = z.object({
  slug: z.string().min(2).max(160).trim().optional(),
  title: z.string().min(3).max(260).trim(),
  type: z.enum(['news', 'announcement', 'achievement', 'award', 'research_update']).default('news'),
  summary: z.string().min(5).max(1200).trim(),
  content: z.string().max(8000).trim().default(''),
  dateLabel: z.string().min(2).max(60).trim(),
  publishedAt: z.coerce.date().optional(),
  status: z.enum(['draft', 'published']).default('published'),
  isFeatured: z.boolean().default(false),
  coverImageUrl: optionalUrl,
  externalUrl: optionalUrl,
  tags: z.array(z.string().max(60).trim()).default([]),
});

export const eventSchema = z.object({
  slug: z.string().min(2).max(160).trim().optional(),
  title: z.string().min(3).max(260).trim(),
  type: z.enum(['conference', 'workshop', 'seminar', 'symposium', 'colloquium']).default('workshop'),
  description: z.string().min(5).max(5000).trim(),
  location: z.string().min(2).max(250).trim(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
  registrationUrl: optionalUrl,
  status: z.enum(['draft', 'published']).default('published'),
  isFeatured: z.boolean().default(false),
  coverImageUrl: optionalUrl,
});

export const facilitySchema = z.object({
  name: z.string().min(2).max(180).trim(),
  category: z.enum(['biosignal', 'computing', 'rehabilitation', 'imaging', 'workspace']).default('biosignal'),
  description: z.string().min(5).max(2500).trim(),
  specifications: z.array(z.string().max(200).trim()).default([]),
  imageUrl: optionalUrl,
  status: z.enum(['available', 'in_setup', 'collaborative']).default('available'),
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const contactCreateSchema = z.object({
  name: z.string().min(2, 'Please provide your name').max(120).trim(),
  email: z.string().email('Please provide a valid email').max(160).trim().toLowerCase(),
  affiliation: z.string().max(180).trim().optional().or(z.literal('')),
  inquiryType: z.enum(['general', 'phd_mtech', 'collaboration', 'industry', 'media']).default('general'),
  subject: z.string().min(3, 'Please provide a subject').max(200).trim(),
  message: z.string().min(10, 'Message must be at least 10 characters').max(4000).trim(),
  website: z.string().max(0).optional(),
});

export const contactUpdateSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']).optional(),
  adminNote: z.string().max(1000).trim().optional(),
});
