import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  UPLOADS_DIR,
  ensureDataDirs,
  generateId,
  initStore,
  readStore,
  writeStore,
  type ProductRecord,
  type MachineRecord,
  type RfqRecord,
  type RfqStatus,
  type OrderRecord,
  type QuotationRecord,
  type ReviewRecord,
  type ReviewStatus,
  type ReviewAnalytics,
} from './server/store.js';
import {
  createSessionToken,
  createSignedCadDownloadToken,
  findUserByEmail,
  hashPassword,
  hashResetCode,
  isAdminClaimed,
  isAdminConfigured,
  isClaimedAdminMatch,
  isEnvAdminConfigured,
  isEnvAdminMatch,
  requireAdmin,
  requireAuth,
  safeEqualString,
  sanitizeUser,
  verifyPassword,
  verifySignedCadDownloadToken,
  type AuthenticatedRequest,
} from './server/auth.js';
import {
  buildOwnerRfqEmail,
  dispatchEmailNotification,
  getAdminNotificationRecipient,
  getMissingSmtpVars,
  isSmtpConfigured,
  verifySmtpConnection,
} from './server/email.js';
import { closeDbPool, flushDbWrites, getMysqlStatus, recordActivityLog } from './server/db.js';
import { streamCompanyBrochurePdf } from './server/brochure.js';
import { streamQuotationPdf } from './server/quotationPdf.js';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

ensureDataDirs();

const ALLOWED_CAD_EXTENSIONS = new Set([
  '.step',
  '.stp',
  '.iges',
  '.igs',
  '.dxf',
  '.dwg',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDataDirs();
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_CAD_EXTENSIONS.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_CAD_EXTENSIONS.has(ext)) {
      cb(new Error('Unsupported file format. Allowed: STEP, STP, IGES, IGS, DXF, DWG, PDF, PNG, JPG.'));
      return;
    }
    cb(null, true);
  },
});

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function resolveSafeUploadPath(storedName: string): string | null {
  if (!storedName || storedName.includes('/') || storedName.includes('\\') || storedName.includes('..')) {
    return null;
  }
  const resolvedBase = path.resolve(UPLOADS_DIR) + path.sep;
  const resolvedTarget = path.resolve(UPLOADS_DIR, storedName);
  if (!resolvedTarget.startsWith(resolvedBase)) {
    return null;
  }
  return resolvedTarget;
}

async function startServer() {
  await initStore();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  // Basic security headers + optional CORS allowlist for separate frontend hosting (e.g., Netlify)
  const allowedOrigins = new Set(
    (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
  if (process.env.APP_URL?.trim()) {
    allowedOrigins.add(process.env.APP_URL.trim().replace(/\/+$/, ''));
  }

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const origin = req.headers.origin?.replace(/\/+$/, '');
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  // Health & capabilities status (no secrets leaked)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      smtpConfigured: isSmtpConfigured(),
      adminConfigured: isAdminConfigured(),
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // ---------- Reviews Helpers ----------
  function computeReviewAnalytics(reviews: ReviewRecord[]): ReviewAnalytics {
    const approved = reviews.filter((r) => r.status === 'approved');
    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    for (const r of approved) {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0))) as 1 | 2 | 3 | 4 | 5;
      distribution[star] += 1;
      sum += star;
    }
    return {
      averageRating: approved.length > 0 ? Math.round((sum / approved.length) * 10) / 10 : 0,
      totalApproved: approved.length,
      distribution,
    };
  }

  function toPublicReview(r: ReviewRecord) {
    return {
      id: r.id,
      customerName: r.customerName,
      companyName: r.companyName,
      serviceReceived: r.serviceReceived,
      rating: r.rating,
      qualityRating: r.qualityRating,
      accuracyRating: r.accuracyRating,
      deliveryRating: r.deliveryRating,
      serviceRating: r.serviceRating,
      message: r.message,
      adminResponse: r.adminResponse,
      featured: r.featured,
      createdAt: r.createdAt,
      approvedAt: r.approvedAt,
    };
  }

  function parseOptionalStar(val: unknown): number | undefined {
    if (val === undefined || val === null || val === '') return undefined;
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 5) return undefined;
    return num;
  }

  function getApprovedPublicReviews(reviews: ReviewRecord[]) {
    return reviews
      .filter((r) => r.status === 'approved')
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .map(toPublicReview);
  }

  // Public catalog, machines, careers, verified reviews, and site content
  app.get('/api/public/catalog', (_req, res) => {
    const store = readStore();
    res.json({
      products: store.products.filter((p) => p.published),
      machines: store.machines.filter((m) => m.published),
      careers: store.careers.filter((c) => c.published),
      siteContent: store.siteContent,
      reviews: getApprovedPublicReviews(store.reviews),
      reviewAnalytics: computeReviewAnalytics(store.reviews),
    });
  });

  // Public approved reviews & analytics (never exposes reviewer emails)
  app.get('/api/reviews', (_req, res) => {
    const store = readStore();
    res.json({
      reviews: getApprovedPublicReviews(store.reviews),
      analytics: computeReviewAnalytics(store.reviews),
    });
  });

  // Authenticated review submission (always saved as pending until admin verifies & approves)
  const ALLOWED_REVIEW_SERVICES = new Set([
    'CNC Turning Job Work',
    '4-Axis VMC Machining',
    'Standard VMC Job Work',
    'Automotive Turned Components',
    'Traub & Bar Feeder Components',
    'Precision Machining Components Production',
    'CNC Turning',
    '4-Axis VMC Job Work',
    'CNC Bar Feeder Turning',
    'Traub Automatic Turning',
    'Combined CNC & VMC Operations',
  ]);

  app.post('/api/reviews', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const customerName = cleanStr(req.body?.customerName, 100) || cleanStr(req.user!.name, 100);
    const companyName = cleanStr(req.body?.companyName, 120) || cleanStr(req.user!.company, 120) || 'Customer';
    const email = req.user!.email.toLowerCase();
    const serviceRaw = cleanStr(req.body?.serviceReceived, 100);
    const serviceReceived = ALLOWED_REVIEW_SERVICES.has(serviceRaw)
      ? serviceRaw
      : 'CNC Turning Job Work';
    const message = cleanStr(req.body?.message, 1200);
    const rawRating = Number(req.body?.rating);

    if (!customerName || !companyName || !isValidEmail(email)) {
      res.status(400).json({ error: 'Customer name, company name, and a valid account email are required.' });
      return;
    }
    if (!Number.isInteger(rawRating) || rawRating < 1 || rawRating > 5) {
      res.status(400).json({ error: 'Please select a star rating from 1 to 5.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please write a brief review message (at least 10 characters).' });
      return;
    }

    const ts = new Date().toISOString();
    const review: ReviewRecord = {
      id: generateId('rev'),
      customerName,
      companyName,
      email,
      serviceReceived,
      rating: rawRating,
      qualityRating: parseOptionalStar(req.body?.qualityRating),
      accuracyRating: parseOptionalStar(req.body?.accuracyRating),
      deliveryRating: parseOptionalStar(req.body?.deliveryRating),
      serviceRating: parseOptionalStar(req.body?.serviceRating),
      message,
      status: 'pending',
      featured: false,
      createdAt: ts,
      updatedAt: ts,
      approvedAt: null,
    };

    const store = readStore();
    store.reviews.unshift(review);
    writeStore(store);

    const adminMail = await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: `New Customer Review Pending Approval (${rawRating}/5) — ${companyName}`,
      text: `A new review is awaiting verification in the Admin Dashboard.\n\nCustomer: ${customerName}\nCompany: ${companyName}\nEmail: ${email}\nService: ${serviceReceived}\nRating: ${rawRating} / 5\n\nMessage:\n${message}`,
      category: 'review_admin',
    });

    res.status(201).json({
      review: toPublicReview(review),
      status: review.status,
      emailStatus: adminMail.status,
    });
  });

  // Downloadable PDF brochure (verified IndiaMART data only)
  app.get('/api/brochure', (_req, res) => {
    const store = readStore();
    store.brochureDownloads = (store.brochureDownloads || 0) + 1;
    writeStore(store);
    streamCompanyBrochurePdf(res);
  });

  // ---------- Authentication ----------
  const getGoogleOAuthConfig = (req: Request) => {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
    const configuredAppUrl = process.env.APP_URL?.trim().replace(/\/+$/, '') || '';
    const proto = (req.headers['x-forwarded-proto']?.toString().split(',')[0]?.trim()) || req.protocol || 'http';
    const host = req.get('host') || `localhost:${PORT}`;
    const baseUrl = configuredAppUrl || `${proto}://${host}`;
    return {
      clientId,
      clientSecret,
      baseUrl,
      redirectUri: `${baseUrl}/api/auth/google/callback`,
      configured: Boolean(clientId && clientSecret),
      isSecure: baseUrl.startsWith('https://'),
    };
  };

  const readCookieValue = (req: Request, name: string): string | null => {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;
    for (const chunk of cookieHeader.split(';')) {
      const idx = chunk.indexOf('=');
      if (idx === -1) continue;
      const key = chunk.slice(0, idx).trim();
      if (key === name) {
        return decodeURIComponent(chunk.slice(idx + 1).trim());
      }
    }
    return null;
  };

  const safeJsonForInlineScript = (data: unknown) =>
    JSON.stringify(data)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');

  const escapeHtmlText = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const sendGooglePopupResponse = (
    res: Response,
    targetOrigin: string,
    payload: { type: 'dew-google-auth'; token: string; user: ReturnType<typeof sanitizeUser> } | { type: 'dew-google-auth-error'; error: string },
    statusCode = 200
  ) => {
    const heading = payload.type === 'dew-google-auth' ? 'Sign-in complete' : 'Google Sign-In failed';
    const message =
      payload.type === 'dew-google-auth'
        ? 'You can close this window and return to Desai Engineering Works.'
        : payload.error;
    res.status(statusCode).type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtmlText(heading)}</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .box { max-width: 420px; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 28px; }
      h1 { font-size: 20px; margin: 0 0 10px; }
      p { font-size: 14px; color: #cbd5e1; line-height: 1.5; margin: 0 0 18px; }
      button { background: #f59e0b; color: #0f172a; border: 0; border-radius: 999px; padding: 10px 22px; font-weight: 600; cursor: pointer; }
    </style>
  </head>
  <body>
    <div class="box">
      <h1>${escapeHtmlText(heading)}</h1>
      <p>${escapeHtmlText(message)}</p>
      <button type="button" onclick="window.close()">Close Window</button>
    </div>
    <script>
      (function () {
        var payload = ${safeJsonForInlineScript(payload)};
        var targetOrigin = ${safeJsonForInlineScript(targetOrigin)};
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(payload, targetOrigin);
            if (payload.type === 'dew-google-auth') {
              setTimeout(function () { window.close(); }, 150);
            }
          }
        } catch (err) {}
      })();
    </script>
  </body>
</html>`);
  };

  app.get('/api/auth/providers', (req, res) => {
    const google = getGoogleOAuthConfig(req);
    res.json({
      googleConfigured: google.configured,
      googleRedirectUri: google.configured ? google.redirectUri : undefined,
      smtpConfigured: isSmtpConfigured(),
      adminEnvConfigured: isEnvAdminConfigured(),
      adminClaimed: isAdminClaimed(),
    });
  });

  app.get('/api/auth/google', (req: Request, res: Response) => {
    const google = getGoogleOAuthConfig(req);
    if (!google.configured) {
      res.status(503).send('Google Sign-In is not configured on this server.');
      return;
    }

    const reqHost = req.get('host');
    let expectedOrigin = google.baseUrl;
    try {
      expectedOrigin = new URL(google.redirectUri).origin;
      if (reqHost && new URL(expectedOrigin).host !== reqHost) {
        sendGooglePopupResponse(
          res,
          expectedOrigin,
          {
            type: 'dew-google-auth-error',
            error: `Host mismatch: open the site at ${expectedOrigin} (matching APP_URL) and click Continue with Google again.`,
          },
          400
        );
        return;
      }
    } catch {
      // Proceed with configured baseUrl if URL parsing fails
    }

    const state = crypto.randomBytes(24).toString('hex');
    const cookieFlags = [
      `dew_oauth_state=${encodeURIComponent(state)}`,
      'HttpOnly',
      'SameSite=Lax',
      'Path=/api/auth/google/callback',
      'Max-Age=600',
    ];
    if (google.isSecure) {
      cookieFlags.push('Secure');
    }
    res.setHeader('Set-Cookie', cookieFlags.join('; '));

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', google.clientId);
    authUrl.searchParams.set('redirect_uri', google.redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('prompt', 'select_account');

    res.redirect(302, authUrl.toString());
  });

  app.get('/api/auth/google/callback', async (req: Request, res: Response) => {
    const google = getGoogleOAuthConfig(req);
    const clearFlags = [
      'dew_oauth_state=',
      'HttpOnly',
      'SameSite=Lax',
      'Path=/api/auth/google/callback',
      'Max-Age=0',
    ];
    if (google.isSecure) {
      clearFlags.push('Secure');
    }
    res.setHeader('Set-Cookie', clearFlags.join('; '));

    if (!google.configured) {
      sendGooglePopupResponse(res, google.baseUrl, {
        type: 'dew-google-auth-error',
        error: 'Google Sign-In is not configured on this server.',
      }, 503);
      return;
    }

    const oauthError = cleanStr(req.query?.error, 100);
    if (oauthError) {
      sendGooglePopupResponse(res, google.baseUrl, {
        type: 'dew-google-auth-error',
        error:
          oauthError === 'access_denied'
            ? 'Google Sign-In was canceled.'
            : `Google returned an error: ${oauthError}`,
      }, 400);
      return;
    }

    const code = typeof req.query?.code === 'string' ? req.query.code.trim() : '';
    const state = typeof req.query?.state === 'string' ? req.query.state.trim() : '';
    const expectedState = readCookieValue(req, 'dew_oauth_state') || '';

    if (!code || !state || !expectedState || !safeEqualString(state, expectedState)) {
      sendGooglePopupResponse(res, google.baseUrl, {
        type: 'dew-google-auth-error',
        error: 'Invalid or expired OAuth session. Make sure you opened the site using the same URL configured in APP_URL (e.g. http://localhost:3000) and try again.',
      }, 400);
      return;
    }

    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: google.clientId,
          client_secret: google.clientSecret,
          redirect_uri: google.redirectUri,
          grant_type: 'authorization_code',
        }).toString(),
      });

      const tokenData = (await tokenRes.json().catch(() => ({}))) as {
        access_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenRes.ok || !tokenData.access_token) {
        sendGooglePopupResponse(res, google.baseUrl, {
          type: 'dew-google-auth-error',
          error:
            tokenData.error_description ||
            `Could not complete Google token exchange (${tokenData.error || tokenRes.status}). Verify redirect URI ${google.redirectUri} in Google Cloud Console.`,
        }, 400);
        return;
      }

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      const profile = (await profileRes.json().catch(() => ({}))) as {
        email?: string;
        email_verified?: boolean;
        name?: string;
        given_name?: string;
      };

      const email = cleanStr(profile.email, 160).toLowerCase();
      if (!profileRes.ok || !email || !isValidEmail(email) || profile.email_verified !== true) {
        sendGooglePopupResponse(res, google.baseUrl, {
          type: 'dew-google-auth-error',
          error: 'Google did not return a verified email address for this account.',
        }, 400);
        return;
      }

      const store = readStore();
      const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const claimedEmail = store.adminCredential?.email.toLowerCase();
      if ((envAdminEmail && email === envAdminEmail) || (claimedEmail && email === claimedEmail)) {
        sendGooglePopupResponse(res, google.baseUrl, {
          type: 'dew-google-auth-error',
          error: 'This email is reserved for administration. Please sign in through the Admin Portal.',
        }, 403);
        return;
      }

      let user = store.users.find((u) => u.email.toLowerCase() === email);
      if (!user) {
        const displayName = cleanStr(profile.name || profile.given_name || email.split('@')[0], 100) || 'Customer';
        user = {
          id: generateId('usr'),
          name: displayName,
          company: 'Independent Buyer',
          email,
          phone: '',
          role: 'customer',
          passwordHash: hashPassword(crypto.randomBytes(24).toString('hex')),
          createdAt: new Date().toISOString(),
        };
        store.users.push(user);
        writeStore(store);
      }

      const sessionToken = createSessionToken(user);
      sendGooglePopupResponse(res, google.baseUrl, {
        type: 'dew-google-auth',
        token: sessionToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      console.error('Google OAuth callback error:', err);
      sendGooglePopupResponse(res, google.baseUrl, {
        type: 'dew-google-auth-error',
        error: 'Unable to reach Google sign-in services. Please try again.',
      }, 500);
    }
  });

  // One-time first-run admin setup when ADMIN_EMAIL/ADMIN_PASSWORD env vars are not configured
  app.post('/api/auth/admin/claim', (req, res) => {
    if (isEnvAdminConfigured() || isAdminClaimed()) {
      res.status(403).json({ error: 'Administrator credentials are already configured.' });
      return;
    }
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid admin email and password (minimum 8 characters).' });
      return;
    }
    const store = readStore();
    store.adminCredential = {
      email,
      passwordHash: hashPassword(password),
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const adminUser = {
      id: 'admin-claimed',
      name: 'Desai Engineering Admin',
      company: 'Desai Engineering Works',
      email,
      phone: '+91 9422028029',
      role: 'admin' as const,
      createdAt: store.adminCredential.claimedAt,
    };
    const token = createSessionToken(adminUser);
    res.status(201).json({ token, user: adminUser });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const company = cleanStr(req.body?.company, 120);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 32);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid name, email address, and password (minimum 8 characters).' });
      return;
    }

    const store = readStore();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const claimedEmail = store.adminCredential?.email.toLowerCase();
    if ((envAdminEmail && email === envAdminEmail) || (claimedEmail && email === claimedEmail)) {
      res.status(403).json({ error: 'This email is reserved for administration.' });
      return;
    }

    const user = {
      id: generateId('usr'),
      name,
      company: company || 'Independent Buyer',
      email,
      phone,
      role: 'customer' as const,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    store.users.push(user);
    writeStore(store);

    const token = createSessionToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // Check env-configured administrator credentials first
    if (isEnvAdminMatch(email, password)) {
      const adminUser = {
        id: 'admin-env',
        name: 'Desai Engineering Admin',
        company: 'Desai Engineering Works',
        email,
        phone: '+91 9422028029',
        role: 'admin' as const,
        createdAt: new Date().toISOString(),
      };
      const token = createSessionToken(adminUser);
      res.json({ token, user: adminUser });
      return;
    }

    // Fallback: one-time claimed admin credential (only when env admin vars are unset)
    if (isClaimedAdminMatch(email, password)) {
      const store = readStore();
      const adminUser = {
        id: 'admin-claimed',
        name: 'Desai Engineering Admin',
        company: 'Desai Engineering Works',
        email,
        phone: '+91 9422028029',
        role: 'admin' as const,
        createdAt: store.adminCredential?.claimedAt || new Date().toISOString(),
      };
      const token = createSessionToken(adminUser);
      res.json({ token, user: adminUser });
      return;
    }

    const user = findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSessionToken(user);
    res.json({ token, user: sanitizeUser(user) });
  });

  // Password recovery request (never reveals whether email exists; never returns raw code)
  app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const user = findUserByEmail(email);
    if (user) {
      const code = String(crypto.randomInt(100000, 999999));
      const store = readStore();
      // Invalidate any previous unused codes for this user
      for (const r of store.passwordResets) {
        if (r.userId === user.id && !r.used) r.used = true;
      }
      store.passwordResets.unshift({
        id: generateId('rst'),
        userId: user.id,
        email: user.email,
        codeHash: hashResetCode(code),
        expiresAt: Date.now() + 15 * 60 * 1000,
        used: false,
        createdAt: new Date().toISOString(),
      });
      // Keep recent 50 reset records
      store.passwordResets = store.passwordResets.slice(0, 50);
      writeStore(store);

      await dispatchEmailNotification({
        recipient: user.email,
        subject: 'Password Recovery Code — Desai Engineering Works',
        text: `Dear ${user.name},\n\nYour password recovery code is: ${code}\nIt expires in 15 minutes.\n\nIf you did not request this, you can safely ignore this message.\n\nDesai Engineering Works, MIDC Bhosari, Pune`,
        category: 'password_reset',
      });
    }

    res.json({
      message:
        'If an account matches this email, a 6-digit recovery code has been sent (valid for 15 minutes).',
      smtpConfigured: isSmtpConfigured(),
    });
  });

  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const code = cleanStr(req.body?.code, 16);
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!isValidEmail(email) || !code || newPassword.length < 8) {
      res.status(400).json({ error: 'Provide your email, 6-digit recovery code, and a new password (min 8 chars).' });
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.status(400).json({ error: 'Invalid or expired recovery code.' });
      return;
    }

    const expectedHash = hashResetCode(code);
    const reset = store.passwordResets.find(
      (r) =>
        r.userId === user.id &&
        !r.used &&
        r.expiresAt > Date.now() &&
        safeEqualString(r.codeHash, expectedHash)
    );
    if (!reset) {
      res.status(400).json({ error: 'Invalid or expired recovery code.' });
      return;
    }

    reset.used = true;
    user.passwordHash = hashPassword(newPassword);
    writeStore(store);

    res.json({ reset: true, message: 'Password updated. You can now sign in.' });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    if (user.role === 'admin' && (user.userId === 'admin-env' || user.userId === 'admin-claimed')) {
      res.json({
        user: {
          id: user.userId,
          name: user.name,
          company: user.company,
          email: user.email,
          phone: '+91 9422028029',
          role: 'admin',
        },
      });
      return;
    }
    const found = readStore().users.find((u) => u.id === user.userId);
    if (!found) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: sanitizeUser(found) });
  });

  // ---------- Private CAD File Upload & Download ----------
  app.post('/api/uploads/cad', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'File upload failed.';
        res.status(400).json({ error: message });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No drawing file attached.' });
        return;
      }
      const uploadedByEmail = req.user!.email.toLowerCase();

      const store = readStore();
      const record = {
        id: generateId('cad'),
        originalName: path.basename(req.file.originalname).slice(0, 140),
        storedName: req.file.filename,
        mimeType: req.file.mimetype || 'application/octet-stream',
        sizeBytes: req.file.size,
        uploadedByUserId: req.user!.userId,
        uploadedByEmail,
        rfqId: null,
        createdAt: new Date().toISOString(),
      };
      store.cadFiles.push(record);
      writeStore(store);

      res.status(201).json({
        file: {
          id: record.id,
          originalName: record.originalName,
          sizeBytes: record.sizeBytes,
          mimeType: record.mimeType,
        },
      });
    });
  });

  app.get('/api/uploads/cad/:id', (req: AuthenticatedRequest, res: Response) => {
    const fileId = cleanStr(req.params.id, 60);
    const store = readStore();
    const record = store.cadFiles.find((f) => f.id === fileId);
    if (!record) {
      res.status(404).json({ error: 'Drawing file not found.' });
      return;
    }

    const hasValidSignedToken = verifySignedCadDownloadToken(fileId, req.query?.exp, req.query?.sig);
    const respondWithFile = () => {
      const targetPath = resolveSafeUploadPath(record.storedName);
      if (!targetPath || !fs.existsSync(targetPath)) {
        res.status(404).json({ error: 'Stored drawing file is missing.' });
        return;
      }

      const safeDownloadName = path.basename(record.originalName).replace(/["\r\n]/g, '_');
      res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.sendFile(targetPath);
    };

    if (hasValidSignedToken) {
      respondWithFile();
      return;
    }

    requireAuth(req, res, () => {
      const user = req.user!;
      const isOwner =
        (record.uploadedByUserId && record.uploadedByUserId === user.userId) ||
        record.uploadedByEmail.toLowerCase() === user.email.toLowerCase();

      if (user.role !== 'admin' && !isOwner) {
        res.status(403).json({ error: 'Access denied to this drawing.' });
        return;
      }
      respondWithFile();
    });
  });

  const resolveRequestBaseUrl = (req: Request) => {
    const configuredAppUrl = process.env.APP_URL?.trim().replace(/\/+$/, '') || '';
    if (configuredAppUrl) return configuredAppUrl;
    const proto = req.headers['x-forwarded-proto']?.toString().split(',')[0]?.trim() || req.protocol || 'http';
    const host = req.get('host') || `localhost:${PORT}`;
    return `${proto}://${host}`;
  };

  const sendOwnerRfqNotification = async (req: Request, rfq: RfqRecord, force = false) => {
    const baseUrl = resolveRequestBaseUrl(req);
    let attachmentUrl: string | null = null;
    if (rfq.cadFileId) {
      const { exp, sig } = createSignedCadDownloadToken(rfq.cadFileId);
      attachmentUrl = `${baseUrl}/api/uploads/cad/${encodeURIComponent(rfq.cadFileId)}?exp=${exp}&sig=${encodeURIComponent(sig)}`;
    }
    const emailContent = buildOwnerRfqEmail({ rfq, appUrl: baseUrl, attachmentUrl });
    const adminMail = await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
      category: 'rfq_admin',
      rfqId: rfq.id,
      dedupeKey: `rfq_admin:${rfq.id}`,
      force,
    });

    const latestStore = readStore();
    const targetRfq = latestStore.rfqs.find((r) => r.id === rfq.id);
    if (targetRfq) {
      targetRfq.ownerNotificationStatus = adminMail.status;
      targetRfq.ownerNotificationSentAt = adminMail.status === 'sent' ? adminMail.lastAttemptAt : targetRfq.ownerNotificationSentAt;
      targetRfq.ownerNotificationError = adminMail.status === 'sent' ? undefined : adminMail.detail;
      writeStore(latestStore);
      Object.assign(rfq, targetRfq);
    }

    return adminMail;
  };

  // ---------- RFQ Submission (Login Required) ----------
  app.post('/api/rfqs', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const contactName = cleanStr(req.body?.contactName, 100);
    const company = cleanStr(req.body?.company, 140);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 32);
    const componentName = cleanStr(req.body?.componentName, 160);
    const material = cleanStr(req.body?.material, 120);
    const processType = cleanStr(req.body?.processType, 120);
    const quantity = cleanStr(req.body?.quantity, 80);
    const deliveryDate = cleanStr(req.body?.deliveryDate, 40);
    const notes = cleanStr(req.body?.notes, 2000);
    const cadFileId = cleanStr(req.body?.cadFileId, 60) || null;
    const clientRequestId = cleanStr(req.body?.clientRequestId, 80) || undefined;

    if (!contactName || !isValidEmail(email) || !componentName) {
      res.status(400).json({ error: 'Contact name, valid email, and component name are required.' });
      return;
    }

    const store = readStore();

    // Idempotency guard: prevent duplicate RFQs & duplicate owner emails on retry
    if (clientRequestId) {
      const duplicate = store.rfqs.find(
        (r) => r.clientRequestId === clientRequestId && r.userId === req.user?.userId
      );
      if (duplicate) {
        res.status(200).json({
          rfq: duplicate,
          duplicate: true,
          notifications: {
            adminEmailStatus: duplicate.ownerNotificationStatus || 'queued_smtp_unconfigured',
          },
        });
        return;
      }
    }

    let cadOriginalName: string | null = null;
    if (cadFileId) {
      const cad = store.cadFiles.find((f) => f.id === cadFileId);
      const ownedByAnotherUser =
        Boolean(cad?.uploadedByUserId) && cad?.uploadedByUserId !== req.user?.userId;
      if (!cad || cad.rfqId || ownedByAnotherUser) {
        res.status(400).json({ error: 'Invalid or unavailable CAD drawing attachment.' });
        return;
      }
      cadOriginalName = cad.originalName;
      cad.uploadedByEmail = email;
      if (req.user?.userId) {
        cad.uploadedByUserId = req.user.userId;
      }
    }

    const year = new Date().getFullYear();
    const seq = String(store.rfqs.length + 1).padStart(4, '0');
    const rfq: RfqRecord = {
      id: generateId('rfq'),
      referenceCode: `DEW-RFQ-${year}-${seq}`,
      userId: req.user?.userId || null,
      contactName,
      company: company || 'Not specified',
      email,
      phone,
      componentName,
      material: material || 'To be confirmed per drawing',
      processType: processType || 'CNC / VMC Machining',
      quantity: quantity || 'To be discussed',
      deliveryDate: deliveryDate || undefined,
      notes,
      cadFileId: cadOriginalName ? cadFileId : null,
      cadOriginalName,
      status: 'received',
      clientRequestId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (cadFileId && cadOriginalName) {
      const cad = store.cadFiles.find((f) => f.id === cadFileId);
      if (cad) cad.rfqId = rfq.id;
    }

    store.rfqs.unshift(rfq);
    writeStore(store);
    await flushDbWrites();
    void recordActivityLog({
      id: generateId('act'),
      actorUserId: req.user?.userId || null,
      actorEmail: req.user?.email || email,
      actorRole: req.user?.role || 'customer',
      action: 'rfq_submitted',
      entityType: 'rfq',
      entityId: rfq.id,
      detail: `Submitted ${rfq.referenceCode} for ${rfq.componentName}`,
    });

    const customerMail = await dispatchEmailNotification({
      recipient: email,
      subject: `RFQ Received: ${rfq.referenceCode} — Desai Engineering Works`,
      text: `Dear ${contactName},\n\nThank you for submitting your quotation request (${rfq.referenceCode}) for ${componentName}.\nMaterial: ${rfq.material}\nProcess: ${rfq.processType}\nQuantity: ${rfq.quantity}\n\nOur engineering team in MIDC Bhosari, Pune will review your details and follow up.\n\nRegards,\nDesai Engineering Works\n+91 9422028029`,
      category: 'rfq_customer',
      rfqId: rfq.id,
      dedupeKey: `rfq_customer:${rfq.id}`,
    });

    const adminMail = await sendOwnerRfqNotification(req, rfq, false);

    res.status(201).json({
      rfq,
      notifications: {
        customerEmailStatus: customerMail.status,
        adminEmailStatus: adminMail.status,
        adminEmailError: adminMail.status === 'sent' ? undefined : adminMail.detail,
      },
    });
  });

  // Retry failed/queued owner RFQ email notification (Admin only, prevents duplicate sends)
  app.post('/api/admin/rfqs/:id/retry-notification', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const rfq = store.rfqs.find((r) => r.id === id);
    if (!rfq) {
      res.status(404).json({ error: 'RFQ not found.' });
      return;
    }

    if (rfq.ownerNotificationStatus === 'sent') {
      res.json({
        rfq,
        skippedDuplicate: true,
        notification: {
          status: 'sent',
          detail: 'Owner email was already delivered for this RFQ; duplicate send prevented.',
        },
      });
      return;
    }

    // Mark as retry before attempting SMTP dispatch
    rfq.ownerNotificationStatus = 'retry';
    rfq.updatedAt = new Date().toISOString();
    writeStore(store);

    const notification = await sendOwnerRfqNotification(req, rfq, true);
    res.json({ rfq, skippedDuplicate: false, notification });
  });

  // Admin MySQL database health check (never exposes credentials)
  app.get('/api/admin/db/status', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    const status = await getMysqlStatus();
    res.json(status);
  });

  // Admin SMTP health check (never exposes credentials)
  app.get('/api/admin/email/status', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    const status = await verifySmtpConnection();
    res.json({
      ...status,
      ownerEmail: getAdminNotificationRecipient(),
      host: process.env.SMTP_HOST?.trim() || null,
      port: Number(process.env.SMTP_PORT || 587),
    });
  });

  // ---------- Contact Inquiry ----------
  app.post('/api/contact', async (req: Request, res: Response) => {
    const name = cleanStr(req.body?.name, 100);
    const company = cleanStr(req.body?.company, 140);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 32);
    const subject = cleanStr(req.body?.subject, 140);
    const message = cleanStr(req.body?.message, 2000);

    if (!name || !isValidEmail(email) || !message) {
      res.status(400).json({ error: 'Name, valid email, and message are required.' });
      return;
    }

    const store = readStore();
    const inquiry = {
      id: generateId('inq'),
      name,
      company,
      email,
      phone,
      subject: subject || 'General Manufacturing Enquiry',
      message,
      createdAt: new Date().toISOString(),
    };
    store.contactInquiries.unshift(inquiry);
    writeStore(store);

    const mail = await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: `Website Contact: ${inquiry.subject}`,
      text: `From: ${name} (${company})\nEmail: ${email}\nPhone: ${phone}\n\n${message}`,
      category: 'contact_inquiry',
    });

    res.status(201).json({ inquiry, emailStatus: mail.status });
  });

  // ---------- Career Applications ----------
  app.post('/api/careers/apply', async (req: Request, res: Response) => {
    const careerId = cleanStr(req.body?.careerId, 60) || null;
    const roleTitle = cleanStr(req.body?.roleTitle, 140);
    const applicantName = cleanStr(req.body?.applicantName, 100);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 32);
    const experience = cleanStr(req.body?.experience, 100);
    const message = cleanStr(req.body?.message, 1500);

    if (!applicantName || !isValidEmail(email) || !roleTitle) {
      res.status(400).json({ error: 'Applicant name, valid email, and target role are required.' });
      return;
    }

    const store = readStore();
    const application = {
      id: generateId('app'),
      careerId,
      roleTitle,
      applicantName,
      email,
      phone,
      experience,
      message,
      createdAt: new Date().toISOString(),
    };
    store.applications.unshift(application);
    writeStore(store);

    const mail = await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: `Career Application: ${roleTitle} — ${applicantName}`,
      text: `Role: ${roleTitle}\nApplicant: ${applicantName}\nEmail: ${email}\nPhone: ${phone}\nExperience: ${experience}\n\n${message}`,
      category: 'career_application',
    });

    res.status(201).json({ application, emailStatus: mail.status });
  });

  // ---------- Customer Portal ----------
  app.get('/api/customer/overview', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const store = readStore();
    const userEmail = user.email.toLowerCase();

    const rfqs = store.rfqs.filter(
      (r) => (r.userId && r.userId === user.userId) || r.email.toLowerCase() === userEmail
    );
    const quotations = store.quotations.filter(
      (q) => (q.userId && q.userId === user.userId) || q.customerEmail.toLowerCase() === userEmail
    );
    const orders = store.orders.filter(
      (o) => (o.userId && o.userId === user.userId) || o.customerEmail.toLowerCase() === userEmail
    );
    const notifications = store.emailNotifications
      .filter((n) => n.recipient.toLowerCase() === userEmail)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const documents = store.cadFiles
      .filter(
        (f) =>
          (f.uploadedByUserId && f.uploadedByUserId === user.userId) ||
          f.uploadedByEmail.toLowerCase() === userEmail
      )
      .map((f) => {
        const linkedRfq = f.rfqId ? store.rfqs.find((r) => r.id === f.rfqId) : null;
        return {
          id: f.id,
          originalName: f.originalName,
          sizeBytes: f.sizeBytes,
          uploadedByEmail: f.uploadedByEmail,
          rfqId: f.rfqId,
          rfqReference: linkedRfq?.referenceCode || null,
          createdAt: f.createdAt,
        };
      });
    const myReviews = store.reviews
      .filter((r) => r.email.toLowerCase() === userEmail)
      .map((r) => ({
        id: r.id,
        serviceReceived: r.serviceReceived,
        rating: r.rating,
        qualityRating: r.qualityRating,
        accuracyRating: r.accuracyRating,
        deliveryRating: r.deliveryRating,
        serviceRating: r.serviceRating,
        message: r.message,
        adminResponse: r.adminResponse,
        status: r.status,
        featured: r.featured,
        createdAt: r.createdAt,
      }));
    const unreadNotifications = notifications.filter((n) => !n.read).length;

    res.json({ rfqs, quotations, orders, notifications, unreadNotifications, documents, myReviews });
  });

  app.post('/api/customer/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const userEmail = req.user!.email.toLowerCase();
    const store = readStore();
    for (const n of store.emailNotifications) {
      if (n.recipient.toLowerCase() === userEmail) n.read = true;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/customer/support', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const subject = cleanStr(req.body?.subject, 140);
    const message = cleanStr(req.body?.message, 2000);
    if (!message) {
      res.status(400).json({ error: 'Please describe your support question or issue.' });
      return;
    }
    const store = readStore();
    const user = req.user!;
    const inquiry = {
      id: generateId('inq'),
      name: user.name,
      company: user.company || 'Customer',
      email: user.email.toLowerCase(),
      phone: '',
      subject: subject || 'Customer Portal Support Request',
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    store.contactInquiries.unshift(inquiry);
    writeStore(store);

    await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: `Support Ticket: ${inquiry.subject} (${user.company || user.name})`,
      text: `Customer support request from ${user.name} (${user.email}).\n\n${message}`,
      category: 'contact_inquiry',
    });

    res.status(201).json({ inquiry });
  });

  app.patch('/api/customer/quotations/:id/respond', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const action = cleanStr(req.body?.action, 32);
    const note = cleanStr(req.body?.note, 800);

    if (!['accept', 'reject', 'request_changes'].includes(action)) {
      res.status(400).json({ error: 'Action must be accept, reject, or request_changes.' });
      return;
    }

    const store = readStore();
    const quote = store.quotations.find((q) => q.id === id);
    if (!quote) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    const user = req.user!;
    const isOwner =
      (quote.userId && quote.userId === user.userId) ||
      quote.customerEmail.toLowerCase() === user.email.toLowerCase();
    if (!isOwner && user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied to this quotation.' });
      return;
    }

    const rfq = store.rfqs.find((r) => r.id === quote.rfqId);
    const ts = new Date().toISOString();

    if (action === 'accept') {
      quote.status = 'accepted';
      if (rfq) {
        rfq.status = 'approved';
        rfq.updatedAt = ts;
      }
    } else if (action === 'reject') {
      quote.status = 'rejected';
      if (rfq) {
        rfq.status = 'rejected';
        rfq.updatedAt = ts;
      }
    } else {
      quote.status = 'revision_requested';
      if (rfq) {
        rfq.status = 'under_review';
        rfq.updatedAt = ts;
      }
    }
    if (note) quote.customerNote = note;
    quote.updatedAt = ts;
    writeStore(store);

    const actionLabel =
      action === 'accept' ? 'Accepted' : action === 'reject' ? 'Rejected' : 'Revision Requested';
    await dispatchEmailNotification({
      recipient: getAdminNotificationRecipient(),
      subject: `Quotation ${quote.quoteNumber} ${actionLabel} — ${user.name}`,
      text: `Customer ${user.name} (${user.email}) marked quotation ${quote.quoteNumber} (${quote.componentName}) as ${actionLabel}.\n${note ? `Customer note: ${note}` : ''}`,
      category: 'quotation_update',
    });

    res.json({ quotation: quote, rfq: rfq || null });
  });

  app.patch('/api/customer/reviews/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const serviceReceived = cleanStr(req.body?.serviceReceived, 120);
    const message = cleanStr(req.body?.message, 1500);
    const ratingNum = Number(req.body?.rating);

    if (!serviceReceived || !message) {
      res.status(400).json({ error: 'Service and review feedback are required.' });
      return;
    }
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
      return;
    }

    const store = readStore();
    const review = store.reviews.find((r) => r.id === id);
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    if (review.email.toLowerCase() !== req.user!.email.toLowerCase()) {
      res.status(403).json({ error: 'You can only edit your own reviews.' });
      return;
    }

    review.serviceReceived = serviceReceived;
    review.rating = ratingNum;
    review.qualityRating = parseOptionalStar(req.body?.qualityRating) ?? review.qualityRating;
    review.accuracyRating = parseOptionalStar(req.body?.accuracyRating) ?? review.accuracyRating;
    review.deliveryRating = parseOptionalStar(req.body?.deliveryRating) ?? review.deliveryRating;
    review.serviceRating = parseOptionalStar(req.body?.serviceRating) ?? review.serviceRating;
    review.message = message;
    // Edited reviews require fresh admin approval before public display
    review.status = 'pending';
    review.featured = false;
    review.approvedAt = null;
    review.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({
      review: {
        id: review.id,
        serviceReceived: review.serviceReceived,
        rating: review.rating,
        qualityRating: review.qualityRating,
        accuracyRating: review.accuracyRating,
        deliveryRating: review.deliveryRating,
        serviceRating: review.serviceRating,
        message: review.message,
        adminResponse: review.adminResponse,
        status: review.status,
        featured: review.featured,
        createdAt: review.createdAt,
      },
    });
  });

  app.delete('/api/customer/reviews/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    const review = store.reviews[idx];
    if (review.email.toLowerCase() !== req.user!.email.toLowerCase()) {
      res.status(403).json({ error: 'You can only delete your own reviews.' });
      return;
    }
    store.reviews.splice(idx, 1);
    writeStore(store);
    res.json({ deleted: true });
  });

  app.patch('/api/customer/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const sessionUser = req.user!;
    if (sessionUser.role === 'admin' && (sessionUser.userId === 'admin-env' || sessionUser.userId === 'admin-claimed')) {
      res.status(400).json({ error: 'Administrator profile details are managed via server settings.' });
      return;
    }
    const store = readStore();
    const user = store.users.find((u) => u.id === sessionUser.userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const name = cleanStr(req.body?.name, 100);
    const company = cleanStr(req.body?.company, 120);
    const phone = cleanStr(req.body?.phone, 32);

    if (!name) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword) {
      if (!currentPassword || !verifyPassword(currentPassword, user.passwordHash)) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }
      if (newPassword.length < 8) {
        res.status(400).json({ error: 'New password must be at least 8 characters.' });
        return;
      }
      user.passwordHash = hashPassword(newPassword);
    }

    user.name = name;
    user.company = company || user.company;
    user.phone = phone;
    writeStore(store);

    const token = createSessionToken(user);
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/customer/quotations/:id/download', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const quote = store.quotations.find((q) => q.id === id);
    if (!quote) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    const user = req.user!;
    const isOwner =
      (quote.userId && quote.userId === user.userId) ||
      quote.customerEmail.toLowerCase() === user.email.toLowerCase();
    if (user.role !== 'admin' && !isOwner) {
      res.status(403).json({ error: 'Access denied to this quotation.' });
      return;
    }

    const rfq = store.rfqs.find((r) => r.id === quote.rfqId);
    streamQuotationPdf(res, quote, rfq);
  });

  // ---------- Admin Dashboard ----------
  app.get('/api/admin/overview', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const adminEmailLower = getAdminNotificationRecipient().toLowerCase();
    const customers = store.users.map((u) => {
      const emailLower = u.email.toLowerCase();
      return {
        ...sanitizeUser(u),
        rfqCount: store.rfqs.filter((r) => r.userId === u.id || r.email.toLowerCase() === emailLower).length,
        orderCount: store.orders.filter((o) => o.userId === u.id || o.customerEmail.toLowerCase() === emailLower).length,
      };
    });
    const cadFiles = store.cadFiles.map((f) => {
      const linkedRfq = f.rfqId ? store.rfqs.find((r) => r.id === f.rfqId) : null;
      return {
        id: f.id,
        originalName: f.originalName,
        sizeBytes: f.sizeBytes,
        uploadedByEmail: f.uploadedByEmail,
        rfqId: f.rfqId,
        rfqReference: linkedRfq?.referenceCode || null,
        createdAt: f.createdAt,
      };
    });

    // Monthly analytics for last 6 months (strictly derived from real stored records)
    const now = new Date();
    const monthBuckets: Array<{ key: string; month: string; rfqs: number; quotations: number; orders: number }> = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const month = d.toLocaleString('en-US', { month: 'short' });
      monthBuckets.push({ key, month, rfqs: 0, quotations: 0, orders: 0 });
    }
    const bucketByKey = new Map(monthBuckets.map((b) => [b.key, b]));
    const monthKeyOf = (iso: string) => (typeof iso === 'string' && iso.length >= 7 ? iso.slice(0, 7) : '');
    for (const r of store.rfqs) {
      const b = bucketByKey.get(monthKeyOf(r.createdAt));
      if (b) b.rfqs += 1;
    }
    for (const q of store.quotations) {
      const b = bucketByKey.get(monthKeyOf(q.createdAt));
      if (b) b.quotations += 1;
    }
    for (const o of store.orders) {
      const b = bucketByKey.get(monthKeyOf(o.createdAt));
      if (b) b.orders += 1;
    }

    const monthlyAnalytics = monthBuckets.map(({ month, rfqs, quotations, orders }) => ({
      month,
      rfqs,
      quotations,
      orders,
    }));

    const adminNotifications = store.emailNotifications
      .filter((n) => n.recipient.toLowerCase() === adminEmailLower)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const unreadNotifications = adminNotifications.filter((n) => !n.read).length;
    const unreadEnquiries = store.contactInquiries.filter((c) => !c.read).length;

    const recentActivity = [
      ...store.rfqs.slice(0, 6).map((r) => ({
        id: `act-${r.id}`,
        type: 'rfq' as const,
        title: `RFQ ${r.referenceCode} — ${r.componentName}`,
        subtitle: `${r.company} · ${r.status.replace('_', ' ')}`,
        timestamp: r.updatedAt || r.createdAt,
      })),
      ...store.quotations.slice(0, 6).map((q) => ({
        id: `act-${q.id}`,
        type: 'quotation' as const,
        title: `Quotation ${q.quoteNumber}`,
        subtitle: `${q.componentName} · ${q.status.replace('_', ' ')}`,
        timestamp: q.updatedAt || q.createdAt,
      })),
      ...store.orders.slice(0, 6).map((o) => ({
        id: `act-${o.id}`,
        type: 'order' as const,
        title: `Order ${o.orderNumber}`,
        subtitle: `${o.componentName} · ${o.stage.replace('_', ' ')}`,
        timestamp: o.updatedAt || o.createdAt,
      })),
      ...store.reviews.slice(0, 6).map((rv) => ({
        id: `act-${rv.id}`,
        type: 'review' as const,
        title: `Review (${rv.rating}/5) — ${rv.companyName}`,
        subtitle: `${rv.customerName} · ${rv.status}`,
        timestamp: rv.updatedAt || rv.createdAt,
      })),
      ...store.contactInquiries.slice(0, 6).map((inq) => ({
        id: `act-${inq.id}`,
        type: 'inquiry' as const,
        title: `Enquiry — ${inq.subject}`,
        subtitle: inq.company || inq.name,
        timestamp: inq.createdAt,
      })),
    ]
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
      .slice(0, 12);

    res.json({
      products: store.products,
      machines: store.machines,
      rfqs: store.rfqs,
      quotations: store.quotations,
      orders: store.orders,
      careers: store.careers,
      applications: store.applications,
      contactInquiries: store.contactInquiries,
      emailNotifications: store.emailNotifications,
      adminNotifications,
      unreadNotifications,
      unreadEnquiries,
      monthlyAnalytics,
      recentActivity,
      siteContent: store.siteContent,
      reviews: store.reviews,
      reviewAnalytics: computeReviewAnalytics(store.reviews),
      customers,
      cadFiles,
      brochureDownloads: store.brochureDownloads,
      smtpConfigured: isSmtpConfigured(),
      userCount: store.users.length,
    });
  });

  app.post('/api/admin/notifications/read-all', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const adminEmailLower = getAdminNotificationRecipient().toLowerCase();
    const store = readStore();
    for (const n of store.emailNotifications) {
      if (n.recipient.toLowerCase() === adminEmailLower) n.read = true;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/inquiries/:id/read', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const inq = store.contactInquiries.find((c) => c.id === id);
    if (!inq) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    inq.read = Boolean(req.body?.read ?? true);
    writeStore(store);
    res.json({ inquiry: inq });
  });

  // ---------- Admin Review Moderation ----------
  app.patch('/api/admin/reviews/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const review = store.reviews.find((r) => r.id === id);
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }

    const validStatuses: ReviewStatus[] = ['pending', 'approved', 'rejected'];
    if (req.body?.status && validStatuses.includes(req.body.status)) {
      review.status = req.body.status;
      if (review.status === 'approved') {
        review.approvedAt = review.approvedAt || new Date().toISOString();
      } else {
        review.approvedAt = null;
        review.featured = false;
      }
    }

    if (typeof req.body?.featured === 'boolean') {
      if (req.body.featured && review.status !== 'approved') {
        res.status(400).json({ error: 'Only approved reviews can be featured.' });
        return;
      }
      review.featured = req.body.featured;
    }

    let replySent = false;
    if (typeof req.body?.adminResponse === 'string') {
      const nextReply = cleanStr(req.body.adminResponse, 1200);
      if (nextReply !== (review.adminResponse || '')) {
        review.adminResponse = nextReply;
        replySent = Boolean(nextReply);
      }
    }

    review.updatedAt = new Date().toISOString();
    writeStore(store);

    if (replySent && review.adminResponse) {
      await dispatchEmailNotification({
        recipient: review.email,
        subject: `Response to Your Review — Desai Engineering Works`,
        text: `Dear ${review.customerName},\n\nThank you for your review of ${review.serviceReceived}. Our team has posted a response:\n\n"${review.adminResponse}"\n\nDesai Engineering Works, MIDC Bhosari, Pune`,
        category: 'review_admin',
      });
    }

    res.json({
      review,
      reviewAnalytics: computeReviewAnalytics(store.reviews),
    });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const before = store.reviews.length;
    store.reviews = store.reviews.filter((r) => r.id !== id);
    if (store.reviews.length === before) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    writeStore(store);
    res.json({
      deleted: true,
      reviewAnalytics: computeReviewAnalytics(store.reviews),
    });
  });

  app.post('/api/admin/products', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const name = cleanStr(req.body?.name, 120);
    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    const ts = new Date().toISOString();
    const product: ProductRecord = {
      id: generateId('prod'),
      name,
      category: cleanStr(req.body?.category, 60) as ProductRecord['category'] || 'Turned Assemblies',
      materialSummary: cleanStr(req.body?.materialSummary, 160) || 'Per customer drawing',
      process: cleanStr(req.body?.process, 140) || 'CNC / VMC Machining',
      description: cleanStr(req.body?.description, 500) || '',
      modelKey: (['gear_blank', 'damper_piston', 'hub_sleeve', 'ss_bush', 'flange', 'crank_shaft'].includes(req.body?.modelKey)
        ? req.body.modelKey
        : 'hub_sleeve') as ProductRecord['modelKey'],
      imageKey: (['parts_studio', 'turning', 'vmc', 'bar_feeder', 'quality', 'facility'].includes(req.body?.imageKey)
        ? req.body.imageKey
        : 'parts_studio') as ProductRecord['imageKey'],
      published: Boolean(req.body?.published ?? true),
      technicalNote: cleanStr(req.body?.technicalNote, 300) || 'Confirmed during RFQ drawing review.',
      createdAt: ts,
      updatedAt: ts,
    };
    const store = readStore();
    store.products.unshift(product);
    writeStore(store);
    res.status(201).json({ product });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const current = store.products[idx];
    store.products[idx] = {
      ...current,
      name: cleanStr(req.body?.name, 120) || current.name,
      materialSummary: cleanStr(req.body?.materialSummary, 160) || current.materialSummary,
      process: cleanStr(req.body?.process, 140) || current.process,
      description: typeof req.body?.description === 'string' ? cleanStr(req.body.description, 500) : current.description,
      published: typeof req.body?.published === 'boolean' ? req.body.published : current.published,
      technicalNote: typeof req.body?.technicalNote === 'string' ? cleanStr(req.body.technicalNote, 300) : current.technicalNote,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    res.json({ product: store.products[idx] });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    writeStore(store);
    res.json({ deleted: true });
  });

  app.post('/api/admin/machines', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const name = cleanStr(req.body?.name, 120);
    if (!name) {
      res.status(400).json({ error: 'Machine name is required.' });
      return;
    }
    const ts = new Date().toISOString();
    const machine: MachineRecord = {
      id: generateId('mac'),
      name,
      category: (['CNC Turning', 'VMC Machining', 'Bar & Automats', 'Inspection'].includes(req.body?.category)
        ? req.body.category
        : 'CNC Turning') as MachineRecord['category'],
      axisType: cleanStr(req.body?.axisType, 80) || 'CNC Machining',
      capabilitySummary: cleanStr(req.body?.capabilitySummary, 400) || '',
      materialsSupported: cleanStr(req.body?.materialsSupported, 200) || 'Per drawing',
      published: Boolean(req.body?.published ?? true),
      specificationNote: cleanStr(req.body?.specificationNote, 300) || 'Unverified specs kept unpublished.',
      imageKey: (['turning', 'vmc', 'bar_feeder', 'quality', 'facility'].includes(req.body?.imageKey)
        ? req.body.imageKey
        : 'turning') as MachineRecord['imageKey'],
      createdAt: ts,
      updatedAt: ts,
    };
    const store = readStore();
    store.machines.unshift(machine);
    writeStore(store);
    res.status(201).json({ machine });
  });

  app.patch('/api/admin/machines/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const idx = store.machines.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Machine not found.' });
      return;
    }
    const current = store.machines[idx];
    store.machines[idx] = {
      ...current,
      name: cleanStr(req.body?.name, 120) || current.name,
      axisType: cleanStr(req.body?.axisType, 80) || current.axisType,
      capabilitySummary: typeof req.body?.capabilitySummary === 'string' ? cleanStr(req.body.capabilitySummary, 400) : current.capabilitySummary,
      published: typeof req.body?.published === 'boolean' ? req.body.published : current.published,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    res.json({ machine: store.machines[idx] });
  });

  app.delete('/api/admin/machines/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const store = readStore();
    const before = store.machines.length;
    store.machines = store.machines.filter((m) => m.id !== id);
    if (store.machines.length === before) {
      res.status(404).json({ error: 'Machine not found.' });
      return;
    }
    writeStore(store);
    res.json({ deleted: true });
  });

  app.patch('/api/admin/rfqs/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const validStatuses: RfqStatus[] = [
      'received',
      'under_review',
      'quoted',
      'approved',
      'rejected',
      'in_production',
      'dispatched',
      'closed',
    ];
    const hasStatus = typeof req.body?.status === 'string';
    const hasResponse = typeof req.body?.adminResponse === 'string';

    if (!hasStatus && !hasResponse) {
      res.status(400).json({ error: 'Provide status or adminResponse to update.' });
      return;
    }

    const status = hasStatus ? (req.body.status as RfqStatus) : null;
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid RFQ status.' });
      return;
    }

    const store = readStore();
    const rfq = store.rfqs.find((r) => r.id === id);
    if (!rfq) {
      res.status(404).json({ error: 'RFQ not found.' });
      return;
    }

    const prevStatus = rfq.status;
    if (status) rfq.status = status;
    const responseText = hasResponse ? cleanStr(req.body.adminResponse, 1200) : null;
    if (responseText !== null) {
      rfq.adminResponse = responseText;
    }
    rfq.updatedAt = new Date().toISOString();
    writeStore(store);

    const statusChanged = Boolean(status && status !== prevStatus);
    const subjectParts: string[] = [];
    if (statusChanged) {
      subjectParts.push(`Status: ${status!.replace('_', ' ')}`);
    }
    if (responseText) {
      subjectParts.push('Admin Response Added');
    }

    if (subjectParts.length > 0) {
      await dispatchEmailNotification({
        recipient: rfq.email,
        subject: `RFQ ${rfq.referenceCode} Update — ${subjectParts.join(' · ')}`,
        text: [
          `Dear ${rfq.contactName},`,
          '',
          `Update for quotation request ${rfq.referenceCode} (${rfq.componentName}):`,
          statusChanged ? `New status: ${status!.replace('_', ' ')}` : '',
          responseText ? `Admin response: ${responseText}` : '',
          '',
          'Log in to your Customer Dashboard to view full details and download quotations.',
          'Desai Engineering Works, MIDC Bhosari, Pune',
        ]
          .filter(Boolean)
          .join('\n'),
        category: 'quotation_update',
      });
    }

    res.json({ rfq });
  });

  app.post('/api/admin/quotations', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const rfqId = cleanStr(req.body?.rfqId, 60);
    const amountInr = cleanStr(req.body?.amountInr, 60);
    const leadTimeNote = cleanStr(req.body?.leadTimeNote, 120);
    const validityDate = cleanStr(req.body?.validityDate, 40);
    const remarks = cleanStr(req.body?.remarks, 500);

    const store = readStore();
    const rfq = store.rfqs.find((r) => r.id === rfqId);
    if (!rfq) {
      res.status(404).json({ error: 'Target RFQ not found.' });
      return;
    }
    const seq = String(store.quotations.length + 1).padStart(4, '0');
    const quote: QuotationRecord = {
      id: generateId('qt'),
      quoteNumber: `DEW-QT-${new Date().getFullYear()}-${seq}`,
      rfqId: rfq.id,
      userId: rfq.userId,
      customerEmail: rfq.email,
      componentName: rfq.componentName,
      amountInr: amountInr || 'Confirmed on commercial sheet',
      leadTimeNote: leadTimeNote || 'To be confirmed on PO',
      validityDate: validityDate || '15 days from issue',
      remarks,
      status: 'issued',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.quotations.unshift(quote);
    rfq.status = 'quoted';
    rfq.updatedAt = quote.updatedAt;
    writeStore(store);

    await dispatchEmailNotification({
      recipient: rfq.email,
      subject: `Quotation Issued: ${quote.quoteNumber} (${rfq.componentName})`,
      text: `Dear ${rfq.contactName},\n\nQuotation ${quote.quoteNumber} has been issued for your RFQ ${rfq.referenceCode}.\nAmount: ${quote.amountInr}\nLead Time: ${quote.leadTimeNote}\nValidity: ${quote.validityDate}\nRemarks: ${quote.remarks}\n\nLog in to the Customer Portal to track your quotation.`,
      category: 'quotation_update',
    });

    res.status(201).json({ quotation: quote });
  });

  app.post('/api/admin/orders', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const customerEmail = cleanStr(req.body?.customerEmail, 160).toLowerCase();
    const componentName = cleanStr(req.body?.componentName, 160);
    const quantity = cleanStr(req.body?.quantity, 80);
    const expectedDispatch = cleanStr(req.body?.expectedDispatch, 60);
    const remarks = cleanStr(req.body?.remarks, 500);
    const rfqId = cleanStr(req.body?.rfqId, 60) || null;
    const quotationId = cleanStr(req.body?.quotationId, 60) || null;

    if (!isValidEmail(customerEmail) || !componentName) {
      res.status(400).json({ error: 'Valid customer email and component name are required.' });
      return;
    }

    const store = readStore();
    const matchedUser = store.users.find((u) => u.email.toLowerCase() === customerEmail);
    const seq = String(store.orders.length + 1).padStart(4, '0');
    const order: OrderRecord = {
      id: generateId('ord'),
      orderNumber: `DEW-ORD-${new Date().getFullYear()}-${seq}`,
      quotationId,
      rfqId,
      userId: matchedUser?.id || null,
      customerEmail,
      componentName,
      quantity: quantity || 'Per PO',
      stage: 'order_confirmed',
      expectedDispatch: expectedDispatch || 'Per schedule',
      remarks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.orders.unshift(order);
    writeStore(store);

    await dispatchEmailNotification({
      recipient: customerEmail,
      subject: `Order Confirmed: ${order.orderNumber}`,
      text: `Your manufacturing order ${order.orderNumber} for ${componentName} has been logged and is now confirmed.\nTrack production stages inside the Desai Engineering Works Customer Portal.`,
      category: 'order_update',
    });

    res.status(201).json({ order });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const id = cleanStr(req.params.id, 60);
    const validStages: OrderRecord['stage'][] = [
      'order_confirmed',
      'material_procurement',
      'machining',
      'quality_inspection',
      'ready_for_dispatch',
      'dispatched',
    ];
    const store = readStore();
    const order = store.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (req.body?.stage && validStages.includes(req.body.stage)) {
      order.stage = req.body.stage;
    }
    if (typeof req.body?.expectedDispatch === 'string') {
      order.expectedDispatch = cleanStr(req.body.expectedDispatch, 60);
    }
    if (typeof req.body?.remarks === 'string') {
      order.remarks = cleanStr(req.body.remarks, 500);
    }
    order.updatedAt = new Date().toISOString();
    writeStore(store);

    await dispatchEmailNotification({
      recipient: order.customerEmail,
      subject: `Order Update: ${order.orderNumber} — ${order.stage.replace('_', ' ')}`,
      text: `Order ${order.orderNumber} (${order.componentName}) moved to stage: ${order.stage.replace('_', ' ')}.\nExpected Dispatch: ${order.expectedDispatch}`,
      category: 'order_update',
    });

    res.json({ order });
  });

  app.patch('/api/admin/content', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const prevBanner = store.siteContent.certificationBanner;
    const rawBanner = req.body?.certificationBanner;

    let nextBanner = prevBanner;
    if (rawBanner && typeof rawBanner === 'object') {
      const verifyUrlRaw = cleanStr(rawBanner.verifyUrl, 300);
      const safeVerifyUrl =
        !verifyUrlRaw || /^https?:\/\/[^\s]+$/i.test(verifyUrlRaw) ? verifyUrlRaw : '';
      if (verifyUrlRaw && !safeVerifyUrl) {
        res.status(400).json({ error: 'Verification URL must start with http:// or https://.' });
        return;
      }

      const authorizedByBody = Boolean(rawBanner.authorizedByBody);
      const requestedPublish = Boolean(rawBanner.published);
      const certificateNumber = cleanStr(rawBanner.certificateNumber, 80);
      const bodyName = cleanStr(rawBanner.bodyName, 60) || prevBanner.bodyName;

      if (requestedPublish && (!authorizedByBody || !certificateNumber)) {
        res.status(400).json({
          error:
            'To publish the certification banner, confirm valid certification authorization and enter the verifiable certificate number.',
        });
        return;
      }

      nextBanner = {
        published: requestedPublish,
        authorizedByBody,
        bodyName,
        label: cleanStr(rawBanner.label, 60) || prevBanner.label,
        standard: cleanStr(rawBanner.standard, 60) || prevBanner.standard,
        certificateNumber,
        validUntil: cleanStr(rawBanner.validUntil, 40),
        verifyUrl: safeVerifyUrl,
      };
    }

    store.siteContent = {
      heroHeadline: cleanStr(req.body?.heroHeadline, 180) || store.siteContent.heroHeadline,
      heroSubheadline: cleanStr(req.body?.heroSubheadline, 400) || store.siteContent.heroSubheadline,
      aboutSummary: cleanStr(req.body?.aboutSummary, 700) || store.siteContent.aboutSummary,
      qualityStatement: cleanStr(req.body?.qualityStatement, 500) || store.siteContent.qualityStatement,
      careersNote: cleanStr(req.body?.careersNote, 400) || store.siteContent.careersNote,
      contactNote: cleanStr(req.body?.contactNote, 400) || store.siteContent.contactNote,
      certificationBanner: nextBanner,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    res.json({ siteContent: store.siteContent });
  });

  // ---------- AI Manufacturing Assistant (Server-Side Gemini Interactions API) ----------
  const ai = process.env.GEMINI_API_KEY?.trim()
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  app.post('/api/assistant', async (req: Request, res: Response) => {
    const question = cleanStr(req.body?.message, 1000);
    if (!question) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: 'The AI manufacturing assistant is currently unavailable because GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const systemInstruction = `You are the technical enquiry assistant for Desai Engineering Works, Pune, India.
Strictly answer using ONLY these verified company facts and general non-proprietary machining knowledge:
- Company Name: Desai Engineering Works
- Location: S-Block, Plot No. 218, Near Gulave Vasti, MIDC Bhosari, Pune - 411026, Maharashtra, India
- Year Established: 1997
- Legal Status: Sole Proprietorship (Individual) — Manufacturer, Supplier, and Exporter
- Proprietor / CEO: Mr. Rajesh Desai
- GST Number: 27AANPD2663H1ZO
- Quality Certification: ISO 9001:2015 Certified (do NOT claim IATF 16949, AS9100, or invent any certificate number)
- Team Size Directory Range: 11 to 50 employees
- Contact Phone: +91 9422028029
- Contact Email: desaiengg1@gmail.com
- Verified Products: Automotive Turned Components, CNC Precision Turned Components, Gear Drive, Gear Crank Shaft, Drive Gear Blank, Hub Sleeve, Damper Assembly Piston, Cylinder Damper Assembly, Shift Rail, Speedo Body Adapter, Stainless Steel Bushes, Precision Machined Flanges, Traub Machined Components, CNC Bar Feeder Machined Components.
- Verified Services: CNC Machining & CNC Turning Job Work, 4-Axis and standard VMC Machine Job Works, Precision Machining Components Production.
- Verified Materials: Cast Iron, Copper, Mild Steel (MS), Galvanized Iron (GI), Stainless Steel (SS), and custom grades per customer drawing.

STRICT RULES:
1. NEVER invent certifications, client names, OEM customers, machine counts, machine brand models, spindle RPMs, tolerances, Cpk/PPM statistics, annual turnover, or lead-time guarantees.
2. When asked about confidential clients, reply that client relationships are confidential.
3. When asked for unverified specs or exact tolerances/pricing, advise the visitor to submit an RFQ with their engineering drawing via the RFQ form.
4. NEVER generate G-code, M-code, or CNC controller programs.
5. Keep replies concise, crisp, engineering-focused, and helpful (under 150 words).`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: question,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Received an empty response from the assistant.' });
        return;
      }
      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI manufacturing assistant.';
      res.status(502).json({ error: message });
    }
  });

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve downloaded IndiaMART photographs directly with caching headers
  app.use(
    '/indiamart',
    express.static(path.resolve(process.cwd(), 'public/indiamart'), {
      maxAge: '30d',
      immutable: true,
    })
  );

  // Serve bundled production build when available to avoid unbundled dev module bursts
  // and preview proxy rate limits. Set SERVE_DIST=false to opt into Vite middleware.
  const distDir = path.resolve(process.cwd(), 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const serveDist = isProduction || (process.env.SERVE_DIST !== 'false' && hasDistBuild);

  if (serveDist) {
    const gzipCache = new Map<string, { buf: Buffer; mime: string }>();
    const assetsDir = path.join(distDir, 'assets');

    // Serve hashed JS/CSS bundles gzipped (cached in memory) to keep preview transfers lightweight
    app.get('/assets/:file', (req, res, next) => {
      const accept = String(req.headers['accept-encoding'] || '');
      if (!accept.includes('gzip')) {
        next();
        return;
      }
      const safeName = path.basename(req.params.file || '');
      const ext = path.extname(safeName).toLowerCase();
      if (ext !== '.js' && ext !== '.css') {
        next();
        return;
      }
      const filePath = path.join(assetsDir, safeName);
      if (!filePath.startsWith(assetsDir + path.sep) || !fs.existsSync(filePath)) {
        next();
        return;
      }
      let entry = gzipCache.get(safeName);
      if (!entry) {
        const mime =
          ext === '.js' ? 'application/javascript; charset=utf-8' : 'text/css; charset=utf-8';
        entry = { buf: zlib.gzipSync(fs.readFileSync(filePath), { level: 6 }), mime };
        gzipCache.set(safeName, entry);
      }
      res.setHeader('Content-Type', entry.mime);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(entry.buf);
    });

    app.use(
      '/assets',
      express.static(assetsDir, {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
      })
    );
    app.get('*', (req, res) => {
      // Do not serve SPA HTML for missing static assets
      if (path.extname(req.path)) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Desai Engineering Works server listening on http://localhost:${PORT}`);
    console.log(`  ➜  Local:   http://localhost:${PORT}/`);
    console.log(`  ➜  IPv4:    http://127.0.0.1:${PORT}/`);
    const missingSmtp = getMissingSmtpVars();
    if (missingSmtp.length > 0) {
      console.warn(`[SMTP] Not configured — missing: ${missingSmtp.join(', ')}`);
    } else {
      void verifySmtpConnection();
    }
  });

  const shutdown = () => {
    void closeDbPool().finally(() => {
      server.close(() => process.exit(0));
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
