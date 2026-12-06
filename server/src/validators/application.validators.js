import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('http://') || v.startsWith('https://'),
    'Must be a valid http(s) URL',
  )
  .optional()
  .default('');

export const applicationCreateSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(140).trim(),
  email: z.string().email('Valid email address is required').max(160).trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(7, 'Valid contact number is required')
    .max(30)
    .regex(/^[+\d\s\-()]{7,30}$/, 'Invalid contact number format'),
  institution: z.string().min(2, 'Institution / University is required').max(220).trim(),
  degree: z.string().min(2, 'Degree / Qualification is required').max(120).trim(),
  semesterOrYear: z.string().min(1, 'Current semester or year is required').max(80).trim(),
  areaOfInterest: z.string().min(2, 'Area of interest is required').max(180).trim(),
  technicalSkills: z.string().min(2, 'Please list relevant technical skills').max(1000).trim(),
  previousExperience: z.string().max(3000).trim().optional().default(''),
  linkedinUrl: optionalHttpUrl,
  portfolioUrl: optionalHttpUrl,
  statementOfInterest: z
    .string()
    .min(20, 'Statement of interest must be at least 20 characters')
    .max(4000)
    .trim(),
  additionalInfo: z.string().max(2000).trim().optional().default(''),
  website: z.string().max(0).optional(), // honeypot
});

export const applicationUpdateSchema = z.object({
  status: z.enum(['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Selected']).optional(),
  adminRemarks: z.string().max(2000).trim().optional(),
});
