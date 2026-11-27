import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FIREBASE_PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.VITE_FIREBASE_PROJECT_ID ||
  'civicpulse-ai-eddd6';

if (getApps().length === 0) {
  initializeApp({ projectId: FIREBASE_PROJECT_ID });
}

interface AuthenticatedRequest extends Request {
  authUser?: {
    uid: string;
    email: string | null;
    emailVerified: boolean;
  };
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function isValidImageBuffer(buffer: Buffer, mimetype: string): boolean {
  if (!buffer || buffer.length < 8) return false;
  if (mimetype === 'image/png') {
    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimetype === 'image/jpeg' || mimetype === 'image/jpg') {
    // JPEG magic bytes: FF D8 FF
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype.toLowerCase())) {
      cb(new Error('Only JPG, JPEG, and PNG images are allowed.'));
      return;
    }
    cb(null, true);
  },
});

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication token required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ message: 'Invalid authorization header.' });
    return;
  }

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.authUser = {
      uid: decoded.uid,
      email: decoded.email ?? null,
      emailVerified: Boolean(decoded.email_verified),
    };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired Firebase authentication token.' });
  }
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || '';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';
  return {
    cloudName,
    apiKey,
    apiSecret,
    configured: Boolean(cloudName && apiKey && apiSecret),
  };
}

function parseAiServiceUrl(): URL | null {
  const raw = process.env.AI_ML_SERVICE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Enable CORS for /api/* so cross-origin frontends using VITE_API_BASE_URL and Authorization Bearer tokens succeed
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const allowedOriginsRaw = process.env.CORS_ALLOWED_ORIGINS?.trim();
    const requestOrigin = req.headers.origin;
    if (allowedOriginsRaw) {
      const allowedList = allowedOriginsRaw.split(',').map((o) => o.trim()).filter(Boolean);
      if (requestOrigin && allowedList.includes(requestOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Vary', 'Origin');
      }
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const cloudinary = getCloudinaryConfig();
    const aiUrl = parseAiServiceUrl();
    res.json({
      ok: true,
      service: 'civicpulse-api',
      firebaseProjectId: FIREBASE_PROJECT_ID,
      cloudinaryConfigured: cloudinary.configured,
      aiServiceConfigured: Boolean(aiUrl),
    });
  });

  app.get('/api/auth/me', requireFirebaseAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      uid: req.authUser?.uid,
      email: req.authUser?.email,
      emailVerified: req.authUser?.emailVerified,
    });
  });

  app.post('/api/auth/logout', requireFirebaseAuth, (_req: Request, res: Response) => {
    res.json({ ok: true, message: 'Signed out.' });
  });

  app.post(
    '/api/uploads/image',
    requireFirebaseAuth,
    upload.single('image'),
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.file) {
          res.status(400).json({ message: 'Please attach an image file (JPG or PNG).' });
          return;
        }

        const mime = req.file.mimetype.toLowerCase();
        if (!isValidImageBuffer(req.file.buffer, mime)) {
          res.status(400).json({
            message: 'Uploaded file signature does not match a valid JPG or PNG image.',
          });
          return;
        }

        const cloudinary = getCloudinaryConfig();
        if (!cloudinary.configured) {
          res.status(503).json({
            message:
              'Cloudinary image upload is not configured on the server. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to environment variables.',
          });
          return;
        }

        const timestamp = Math.floor(Date.now() / 1000);
        const folder = 'civicpulse-complaints';
        const signatureBase = `folder=${folder}&timestamp=${timestamp}${cloudinary.apiSecret}`;
        const signature = crypto.createHash('sha1').update(signatureBase).digest('hex');

        const form = new FormData();
        const fileBlob = new Blob([new Uint8Array(req.file.buffer)], { type: mime });
        form.append('file', fileBlob, req.file.originalname || 'complaint-evidence.jpg');
        form.append('api_key', cloudinary.apiKey);
        form.append('timestamp', String(timestamp));
        form.append('folder', folder);
        form.append('signature', signature);

        const uploadResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/image/upload`,
          {
            method: 'POST',
            body: form,
          }
        );

        const payload = (await uploadResponse.json()) as {
          secure_url?: string;
          public_id?: string;
          format?: string;
          bytes?: number;
          width?: number;
          height?: number;
          error?: { message?: string };
        };

        if (!uploadResponse.ok || !payload.secure_url || !payload.secure_url.startsWith('https://')) {
          res.status(502).json({
            message: payload.error?.message || 'Cloudinary upload failed.',
          });
          return;
        }

        res.status(201).json({
          imageUrl: payload.secure_url,
          publicId: payload.public_id,
          format: payload.format,
          bytes: payload.bytes,
          width: payload.width,
          height: payload.height,
        });
      } catch (error) {
        next(error);
      }
    }
  );

  app.post(
    '/api/complaints/:id/analyze',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        const complaintId = String(req.params.id || '').trim();
        if (!VALID_ID_REGEX.test(complaintId)) {
          res.status(400).json({ message: 'Invalid complaint ID format.' });
          return;
        }

        const aiBaseUrl = parseAiServiceUrl();
        if (!aiBaseUrl) {
          res.status(202).json({
            complaintId,
            status: 'Pending',
            message:
              'AI/ML inference service is not yet connected. Configure AI_ML_SERVICE_URL to enable automated image classification and duplicate detection.',
          });
          return;
        }

        const targetUrl = new URL(`/api/v1/complaints/${encodeURIComponent(complaintId)}/analyze`, aiBaseUrl);
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (process.env.AI_ML_SERVICE_TOKEN) {
          headers.Authorization = `Bearer ${process.env.AI_ML_SERVICE_TOKEN}`;
        }

        const aiResp = await fetch(targetUrl.toString(), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            complaintId,
            requestedBy: req.authUser?.uid,
            imageUrl: typeof req.body?.imageUrl === 'string' ? req.body.imageUrl : undefined,
            title: typeof req.body?.title === 'string' ? req.body.title : undefined,
            description: typeof req.body?.description === 'string' ? req.body.description : undefined,
            category: typeof req.body?.category === 'string' ? req.body.category : undefined,
            latitude: typeof req.body?.latitude === 'number' ? req.body.latitude : undefined,
            longitude: typeof req.body?.longitude === 'number' ? req.body.longitude : undefined,
          }),
        });

        const data = await aiResp.json().catch(() => ({}));
        if (!aiResp.ok) {
          res.status(502).json({
            complaintId,
            status: 'Pending',
            message:
              (data as { message?: string; detail?: string })?.detail ||
              (data as { message?: string })?.message ||
              'AI/ML service returned an error.',
          });
          return;
        }

        res.json(data);
      } catch (error) {
        next(error);
      }
    }
  );

  app.get(
    '/api/complaints/:id/predictions',
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const complaintId = String(req.params.id || '').trim();
      if (!VALID_ID_REGEX.test(complaintId)) {
        res.status(400).json({ message: 'Invalid complaint ID format.' });
        return;
      }

      const aiBaseUrl = parseAiServiceUrl();
      res.json({
        complaintId,
        status: aiBaseUrl ? 'Ready' : 'Pending',
        message: aiBaseUrl
          ? 'External AI/ML service is configured.'
          : 'AI predictions are pending ML backend integration.',
      });
    }
  );

  // Unknown /api routes return JSON 404 rather than HTML fallback
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  // Express error middleware
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({ message: 'Image file must be 5 MB or smaller.' });
        return;
      }
      res.status(400).json({ message: err.message });
      return;
    }

    if (err instanceof Error) {
      const status = err.message.includes('Only JPG, JPEG, and PNG') ? 400 : 500;
      res.status(status).json({ message: err.message });
      return;
    }

    res.status(500).json({ message: 'Unexpected server error.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CivicPulse AI server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start CivicPulse AI server:', err);
  process.exit(1);
});
