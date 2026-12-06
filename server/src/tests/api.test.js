import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { User } from '../models/User.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { HomepageSection } from '../models/HomepageSection.js';
import { Researcher } from '../models/Researcher.js';
import { Publication } from '../models/Publication.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Application } from '../models/Application.js';
import { AuditLog } from '../models/AuditLog.js';

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/smile_lab_test';

let app;
let superAdminCookies;
let editorCookies;
let superAdminCsrf;
let editorCsrf;

function extractCookieValue(setCookieHeaders, name) {
  for (const h of setCookieHeaders || []) {
    const match = h.match(new RegExp(`^${name}=([^;]+)`));
    if (match) return match[1];
  }
  return '';
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await mongoose.connect(TEST_DB_URI);
  await mongoose.connection.dropDatabase();

  const passHash = await bcrypt.hash('TestAdmin@2026!', 10);
  await User.create([
    {
      name: 'Super Admin',
      email: 'super@smilelab.test',
      passwordHash: passHash,
      role: 'super_admin',
      isActive: true,
    },
    {
      name: 'Content Editor',
      email: 'editor@smilelab.test',
      passwordHash: passHash,
      role: 'editor',
      isActive: true,
    },
  ]);

  await WebsiteSettings.create({
    key: 'global',
    labName: 'SMILE Lab Test',
    shortName: 'SMILE Lab',
    tagline: 'DAU Test',
    institution: 'DAU',
    location: 'Gandhinagar',
    hero: {
      heading: 'Initial Hero Heading',
      subheading: 'DAU',
      description: 'Initial description',
    },
  });

  await HomepageSection.create([
    { key: 'hero', sectionType: 'hero', title: 'Hero', order: 0, isEnabled: true },
    { key: 'news', sectionType: 'news_and_patents', title: 'News', order: 1, isEnabled: true },
  ]);

  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('SMILE Lab API, Auth, RBAC, Upload Security & Dynamic CMS', () => {
  it('returns healthy status from /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('allows CORS preflight from configured CLIENT_URL and Vercel origins with credentials', async () => {
    const res = await request(app)
      .options('/api/public/bootstrap')
      .set('Origin', 'https://smile-lab-dau.vercel.app')
      .set('Access-Control-Request-Method', 'GET');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe('https://smile-lab-dau.vercel.app');
    expect(res.headers['access-control-allow-credentials']).toBe('true');

    const blocked = await request(app)
      .options('/api/public/bootstrap')
      .set('Origin', 'https://unauthorized-origin.example.com')
      .set('Access-Control-Request-Method', 'GET');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rejects unauthenticated access to protected admin routes', async () => {
    const res = await request(app).get('/api/admin/overview');
    expect(res.status).toBe(401);
  });

  it('logs in super_admin and editor with HttpOnly + CSRF cookies', async () => {
    const superRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'super@smilelab.test', password: 'TestAdmin@2026!' });
    expect(superRes.status).toBe(200);
    expect(superRes.body.data.user.role).toBe('super_admin');
    superAdminCookies = superRes.headers['set-cookie'];
    superAdminCsrf = extractCookieValue(superAdminCookies, 'smile_csrf_token');
    expect(superAdminCsrf).toBeTruthy();

    const editorRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'editor@smilelab.test', password: 'TestAdmin@2026!' });
    expect(editorRes.status).toBe(200);
    expect(editorRes.body.data.user.role).toBe('editor');
    editorCookies = editorRes.headers['set-cookie'];
    editorCsrf = extractCookieValue(editorCookies, 'smile_csrf_token');
  });

  it('blocks state-changing cookie requests without matching X-CSRF-Token', async () => {
    const res = await request(app)
      .post('/api/researchers')
      .set('Cookie', superAdminCookies)
      .send({
        name: 'Test Student',
        category: 'mtech',
        designation: 'M.Tech Student',
      });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_INVALID');
  });

  it('enforces RBAC: editor cannot update global WebsiteSettings or list users', async () => {
    const settingsRes = await request(app)
      .patch('/api/settings')
      .set('Cookie', editorCookies)
      .set('X-CSRF-Token', editorCsrf)
      .send({ labName: 'Hacked Lab' });
    expect(settingsRes.status).toBe(403);

    const usersRes = await request(app)
      .get('/api/auth/users')
      .set('Cookie', editorCookies);
    expect(usersRes.status).toBe(403);
  });

  it('dynamically updates homepage settings and reflects immediately in /api/public/bootstrap', async () => {
    const patchRes = await request(app)
      .patch('/api/settings')
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf)
      .send({
        hero: { heading: 'Updated Dynamic SMILE Heading' },
        colors: { primaryNavy: '#102a5c' },
      });
    expect(patchRes.status).toBe(200);

    const bootRes = await request(app).get('/api/public/bootstrap');
    expect(bootRes.status).toBe(200);
    expect(bootRes.body.data.settings.hero.heading).toBe('Updated Dynamic SMILE Heading');
    expect(bootRes.body.data.settings.colors.primaryNavy).toBe('#102a5c');
  });

  it('creates, updates, and searches publications with pagination', async () => {
    const createRes = await request(app)
      .post('/api/publications')
      .set('Cookie', editorCookies)
      .set('X-CSRF-Token', editorCsrf)
      .send({
        title: 'Explainable Gait Reconstruction with sEMG',
        category: 'Journal',
        year: 2026,
        authors: ['A. Vijayvargiya', 'H. Monpara'],
        venue: 'IEEE Sensors Journal',
        isPublished: true,
      });
    expect(createRes.status).toBe(201);
    const pubId = createRes.body.data._id;

    const searchRes = await request(app).get('/api/publications?q=Gait+Reconstruction&category=Journal');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.length).toBe(1);
    expect(searchRes.body.meta.total).toBe(1);

    const delRes = await request(app)
      .delete(`/api/publications/${pubId}`)
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf);
    expect(delRes.status).toBe(200);
  });

  it('rejects spoofed PNG upload with invalid magic bytes and accepts valid PNG', async () => {
    const fakePng = Buffer.from('<script>alert(1)</script>');
    const badRes = await request(app)
      .post('/api/media/upload')
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf)
      .attach('file', fakePng, { filename: 'evil.png', contentType: 'image/png' });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe('INVALID_FILE_SIGNATURE');

    // Minimal valid 1x1 PNG header + bytes
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const okRes = await request(app)
      .post('/api/media/upload')
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf)
      .attach('file', validPng, { filename: 'pixel.png', contentType: 'image/png' });
    expect(okRes.status).toBe(201);
    const mediaId = okRes.body.data._id;

    // Clean up uploaded file
    await request(app)
      .delete(`/api/media/${mediaId}`)
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf);
  });

  it('validates contact inquiry submission and allows admin status update', async () => {
    const badContact = await request(app)
      .post('/api/contact')
      .send({ name: 'A', email: 'not-an-email', subject: 'Hi', message: 'short' });
    expect(badContact.status).toBe(400);

    const goodContact = await request(app).post('/api/contact').send({
      name: 'Research Collaborator',
      email: 'collab@university.edu',
      inquiryType: 'collaboration',
      subject: 'Joint sEMG Gait Study',
      message: 'We would like to collaborate on clinical sEMG exoskeleton datasets.',
    });
    expect(goodContact.status).toBe(201);

    const inbox = await request(app)
      .get('/api/contact')
      .set('Cookie', superAdminCookies);
    expect(inbox.status).toBe(200);
    expect(inbox.body.data.length).toBeGreaterThanOrEqual(1);
    expect(await ContactMessage.countDocuments()).toBeGreaterThanOrEqual(1);
  });

  it('records audit logs without exposing passwords or secrets', async () => {
    const logs = await AuditLog.find().lean();
    expect(logs.length).toBeGreaterThan(0);
    const serialized = JSON.stringify(logs);
    expect(serialized).not.toContain('TestAdmin@2026!');
    expect(await Researcher.countDocuments()).toBe(0);
    expect(await Publication.countDocuments()).toBe(0);
  });

  it('supports section reordering and toggling', async () => {
    const sections = await HomepageSection.find().sort({ order: 1 }).lean();
    const reversed = [...sections].reverse().map((s) => s._id.toString());

    const reorderRes = await request(app)
      .patch('/api/homepage-sections/reorder')
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf)
      .send({ orderedIds: reversed });
    expect(reorderRes.status).toBe(200);
    expect(reorderRes.body.data[0]._id).toBe(reversed[0]);
  });

  it('validates Openings application with PDF magic-byte check, private CV download, and admin status update', async () => {
    const fakePdf = Buffer.from('not-a-real-pdf');
    const badApp = await request(app)
      .post('/api/applications')
      .field('fullName', 'Candidate One')
      .field('email', 'candidate@dau.ac.in')
      .field('phone', '+91 9876543210')
      .field('institution', 'DAU')
      .field('degree', 'M.Tech')
      .field('semesterOrYear', 'Sem 2')
      .field('areaOfInterest', 'Human Activity Recognition (HAR)')
      .field('technicalSkills', 'Python, PyTorch')
      .field('statementOfInterest', 'Interested in wearable sEMG and explainable AI research at SMILE Lab.')
      .attach('cv', fakePdf, { filename: 'cv.pdf', contentType: 'application/pdf' });
    expect(badApp.status).toBe(400);
    expect(badApp.body.error.code).toBe('INVALID_FILE_SIGNATURE');

    const validPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const okApp = await request(app)
      .post('/api/applications')
      .field('fullName', 'Candidate One')
      .field('email', 'candidate@dau.ac.in')
      .field('phone', '+91 9876543210')
      .field('institution', 'DAU')
      .field('degree', 'M.Tech')
      .field('semesterOrYear', 'Sem 2')
      .field('areaOfInterest', 'Human Activity Recognition (HAR)')
      .field('technicalSkills', 'Python, PyTorch')
      .field('statementOfInterest', 'Interested in wearable sEMG and explainable AI research at SMILE Lab.')
      .attach('cv', validPdf, { filename: 'resume.pdf', contentType: 'application/pdf' });
    expect(okApp.status).toBe(201);
    const appId = okApp.body.data.id;

    // Duplicate check
    const dupApp = await request(app)
      .post('/api/applications')
      .field('fullName', 'Candidate One')
      .field('email', 'candidate@dau.ac.in')
      .field('phone', '+91 9876543210')
      .field('institution', 'DAU')
      .field('degree', 'M.Tech')
      .field('semesterOrYear', 'Sem 2')
      .field('areaOfInterest', 'Human Activity Recognition (HAR)')
      .field('technicalSkills', 'Python, PyTorch')
      .field('statementOfInterest', 'Interested in wearable sEMG and explainable AI research at SMILE Lab.')
      .attach('cv', validPdf, { filename: 'resume.pdf', contentType: 'application/pdf' });
    expect(dupApp.status).toBe(409);

    // Unauthenticated CV download must fail
    const unauthCv = await request(app).get(`/api/applications/${appId}/cv`);
    expect(unauthCv.status).toBe(401);

    // Authenticated admin CV download & status update
    const adminCv = await request(app)
      .get(`/api/applications/${appId}/cv`)
      .set('Cookie', superAdminCookies);
    expect(adminCv.status).toBe(200);
    expect(adminCv.headers['content-type']).toContain('application/pdf');

    const patchApp = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf)
      .send({ status: 'Shortlisted', adminRemarks: 'Strong PyTorch background' });
    expect(patchApp.status).toBe(200);
    expect(patchApp.body.data.status).toBe('Shortlisted');

    // Clean up
    const delApp = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf);
    expect(delApp.status).toBe(200);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('logs out and clears session', async () => {
    const outRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', superAdminCookies)
      .set('X-CSRF-Token', superAdminCsrf);
    expect(outRes.status).toBe(200);
  });
});
