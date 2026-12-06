import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getDbState } from './config/db.js';
import { env, UPLOADS_ROOT } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiLimiter, sanitizeRequest } from './middleware/security.js';
import { Project } from './models/Project.js';
import { Publication } from './models/Publication.js';
import { ResearchArea } from './models/ResearchArea.js';
import { Researcher } from './models/Researcher.js';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import mediaContactRoutes from './routes/mediaContactRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Request timeout safeguard (30 seconds)
  app.use((req, res, next) => {
    res.setTimeout(30000, () => {
      if (!res.headersSent) {
        res.status(503).json({
          success: false,
          error: { code: 'REQUEST_TIMEOUT', message: 'Request timed out' },
        });
      }
    });
    next();
  });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  );

  const allowedOrigins = new Set(
    env.CLIENT_URL.split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
  );
  if (env.NODE_ENV !== 'production') {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://127.0.0.1:5173');
  }

  const vercelPreviewPattern = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i;

  const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalized)) return true;
    if (env.ALLOW_VERCEL_PREVIEWS === 'true' && vercelPreviewPattern.test(normalized)) {
      return true;
    }
    return false;
  };

  app.use(
    cors({
      origin(origin, callback) {
        if (isAllowedOrigin(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
      optionsSuccessStatus: 204,
    }),
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeRequest);

  if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  // Static uploaded media files
  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      maxAge: '7d',
      etag: true,
      index: false,
    }),
  );

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    const dbState = getDbState();
    const healthy = dbState === 'connected';
    res.status(healthy ? 200 : 503).json({
      success: healthy,
      service: 'smile-lab-api',
      environment: env.NODE_ENV,
      database: dbState,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // Dynamic robots.txt and XML sitemap for SEO
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${env.CLIENT_URL}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const base = env.CLIENT_URL.replace(/\/$/, '');
    const staticPaths = [
      '/',
      '/people',
      '/research',
      '/publications',
      '/news',
      '/activities',
      '/openings',
      '/contact',
    ];
    try {
      const [areas, people, projects, pubs] = await Promise.all([
        ResearchArea.find({ isPublished: true }).select('slug updatedAt').lean(),
        Researcher.find({ isVisible: true }).select('slug updatedAt').lean(),
        Project.find({ isPublished: true }).select('slug updatedAt').lean(),
        Publication.find({ isPublished: true }).select('slug updatedAt').lean(),
      ]);
      const urls = [
        ...staticPaths.map((p) => `<url><loc>${base}${p}</loc></url>`),
        ...areas.map((a) => `<url><loc>${base}/research/${a.slug}</loc></url>`),
        ...people.map((r) => `<url><loc>${base}/people/${r.slug}</loc></url>`),
        ...projects.map((p) => `<url><loc>${base}/projects/${p.slug}</loc></url>`),
        ...pubs.map((p) => `<url><loc>${base}/publications?q=${encodeURIComponent(p.slug)}</loc></url>`),
      ];
      res
        .type('application/xml')
        .send(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`,
        );
    } catch {
      res.type('application/xml').send('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
    }
  });

  // API routes
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api', settingsRoutes);
  app.use('/api', contentRoutes);
  app.use('/api', applicationRoutes);
  app.use('/api', mediaContactRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
