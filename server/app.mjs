import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const MONGODB_URI = (process.env.MONGODB_URI || '').trim();
const MONGODB_DB_NAME = (process.env.MONGODB_DB_NAME || 'christmas_village').trim();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() ||
  crypto.randomBytes(32).toString('hex');

const IS_HTTPS_ENV =
  process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

const ALLOWED_COLORS = new Set(['gold', 'red', 'pine', 'silver', 'ice']);
const ALLOWED_SHAPES = new Set(['bauble', 'star', 'bell', 'heart', 'snowflake']);
const ALLOWED_THEMES = new Set(['starlight', 'crimson', 'pine']);
const ALLOWED_STAMPS = new Set(['tree', 'santa', 'star', 'gift']);

const POST_COOLDOWN_MS = 60 * 1000;
const MAX_WISHES_PER_VISITOR = 10;

const BLOCKED_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'cunt',
  'whore',
  'slut',
  'faggot',
  'nigger',
  'nigga',
  'retard',
  'kike',
  'chink',
  'spic',
  'twat',
  'cock',
  'motherfucker',
  'bullshit',
  'porn',
  'kill yourself',
  'kys',
];

function normalizeForModeration(input) {
  return input
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/[!1|]/g, 'i')
    .replace(/[3]/g, 'e')
    .replace(/[0]/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/[7]/g, 't')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isCleanText(text) {
  if (typeof text !== 'string') return false;
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (!trimmed) return false;
  if (/(https?:\/\/|www\.|\.[a-z]{2,}\/)/i.test(trimmed)) return false;

  const normalized = normalizeForModeration(trimmed);
  const collapsed = normalized.replace(/(.)\1{2,}/g, '$1$1');
  for (const word of BLOCKED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(normalized) || regex.test(collapsed)) {
      return false;
    }
  }
  return true;
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hasValidMongoUri(uri) {
  return (
    Boolean(uri) &&
    (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://')) &&
    !uri.includes('username:password@cluster')
  );
}

// Reuse MongoDB connection across serverless invocations
const globalForMongo = globalThis;

export async function ensureMongo() {
  if (!hasValidMongoUri(MONGODB_URI)) {
    return null;
  }

  if (globalForMongo.__christmasMongoDb) {
    return globalForMongo.__christmasMongoDb;
  }

  if (!globalForMongo.__christmasMongoPromise) {
    globalForMongo.__christmasMongoPromise = (async () => {
      const client = new MongoClient(MONGODB_URI, {
        serverSelectionTimeoutMS: 8000,
      });
      await client.connect();
      const database = client.db(MONGODB_DB_NAME);

      await Promise.all([
        database.collection('wishes').createIndex({ createdAt: -1 }),
        database
          .collection('rate_limits')
          .createIndex({ visitorId: 1 }, { unique: true }),
        database.collection('cards').createIndex({ cardId: 1 }, { unique: true }),
      ]);

      globalForMongo.__christmasMongoDb = database;
      return database;
    })().catch((err) => {
      globalForMongo.__christmasMongoPromise = null;
      console.error('[API] MongoDB connection failed:', err.message);
      return null;
    });
  }

  return globalForMongo.__christmasMongoPromise;
}

const sseClients = new Set();

function broadcastWishEvent(eventPayload) {
  const data = `data: ${JSON.stringify(eventPayload)}\n\n`;
  for (const res of sseClients) {
    res.write(data);
  }
}

function getOrCreateVisitorId(req, res) {
  const parsed = verifyToken(req.cookies?.cv_visitor);
  if (parsed?.visitorId && typeof parsed.visitorId === 'string') {
    return parsed.visitorId;
  }
  const visitorId = crypto.randomUUID();
  const signed = signToken({ visitorId, iat: Date.now() });
  res.cookie('cv_visitor', signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_HTTPS_ENV,
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });
  return visitorId;
}

function getAdminSession(req) {
  const parsed = verifyToken(req.cookies?.cv_admin);
  if (!parsed || parsed.role !== 'admin' || !parsed.email) return null;
  if (parsed.exp && Date.now() > parsed.exp) return null;
  return { email: String(parsed.email) };
}

async function requireMongo(req, res, next) {
  const db = await ensureMongo();
  if (!db) {
    return res.status(503).json({
      error: 'MongoDB is not connected. Configure MONGODB_URI in environment variables.',
    });
  }
  req.mongoDb = db;
  return next();
}

export const app = express();
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  const db = await ensureMongo();
  const configured = Boolean(db);
  res.json({
    configured,
    mode: configured ? 'mongodb' : 'demo',
    serverless: Boolean(process.env.VERCEL),
  });
});

app.get('/api/auth/session', async (req, res) => {
  const db = await ensureMongo();
  const visitorId = getOrCreateVisitorId(req, res);
  const admin = getAdminSession(req);
  res.json({
    visitorId,
    isAdmin: Boolean(admin),
    adminEmail: admin?.email ?? null,
    configured: Boolean(db),
  });
});

app.post('/api/auth/visitor', (req, res) => {
  const visitorId = getOrCreateVisitorId(req, res);
  res.json({ visitorId });
});

app.post('/api/auth/admin/login', (req, res) => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return res.status(503).json({
      error: 'Admin credentials are not configured on the server.',
    });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (
    !safeEqualString(email, ADMIN_EMAIL) ||
    !safeEqualString(password, ADMIN_PASSWORD)
  ) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }

  const token = signToken({
    role: 'admin',
    email: ADMIN_EMAIL,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });

  res.cookie('cv_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_HTTPS_ENV,
    maxAge: 1000 * 60 * 60 * 12,
  });

  return res.json({ isAdmin: true, adminEmail: ADMIN_EMAIL });
});

app.post('/api/auth/admin/logout', (_req, res) => {
  res.clearCookie('cv_admin');
  res.json({ isAdmin: false });
});

app.get('/api/wishes/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (process.env.VERCEL) {
    // Vercel serverless functions are short-lived; close gracefully so client polls cleanly
    res.write(`data: ${JSON.stringify({ type: 'serverless' })}\n\n`);
    res.end();
    return;
  }

  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

app.get('/api/wishes', requireMongo, async (req, res) => {
  try {
    const db = req.mongoDb;
    const limitNum = Math.min(
      100,
      Math.max(1, Number(req.query.limit || 48))
    );
    const beforeMs = req.query.before ? Number(req.query.before) : null;

    const filter =
      beforeMs && Number.isFinite(beforeMs)
        ? { createdAt: { $lt: new Date(beforeMs) } }
        : {};

    const wishesCol = db.collection('wishes');
    const [docs, totalCount] = await Promise.all([
      wishesCol
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(limitNum + 1)
        .toArray(),
      wishesCol.countDocuments({}),
    ]);

    const hasMore = docs.length > limitNum;
    const wishes = docs.slice(0, limitNum).map((d) => ({
      id: d._id.toString(),
      name: d.name,
      wish: d.wish,
      color: d.color,
      shape: d.shape,
      uid: d.visitorId,
      createdAt:
        d.createdAt instanceof Date ? d.createdAt.getTime() : Date.now(),
    }));

    return res.json({ wishes, totalCount, hasMore });
  } catch {
    return res.status(500).json({ error: 'Failed to load wishes from MongoDB.' });
  }
});

app.post('/api/wishes', requireMongo, async (req, res) => {
  try {
    const db = req.mongoDb;
    const visitorId = getOrCreateVisitorId(req, res);

    const name = String(req.body?.name || '').replace(/\s+/g, ' ').trim();
    const wishText = String(req.body?.wish || '').replace(/\s+/g, ' ').trim();
    const color = String(req.body?.color || '');
    const shape = String(req.body?.shape || '');

    if (!name || name.length > 30 || !isCleanText(name)) {
      return res.status(400).json({
        error: 'Name must be 1–30 characters and family-friendly.',
      });
    }
    if (!wishText || wishText.length > 120 || !isCleanText(wishText)) {
      return res.status(400).json({
        error: 'Wish must be 1–120 characters, without links or offensive words.',
      });
    }
    if (!ALLOWED_COLORS.has(color) || !ALLOWED_SHAPES.has(shape)) {
      return res.status(400).json({ error: 'Invalid ornament color or shape.' });
    }

    const rateCol = db.collection('rate_limits');
    const existingLimit = await rateCol.findOne({ visitorId });
    const now = new Date();

    if (existingLimit) {
      if (existingLimit.postCount >= MAX_WISHES_PER_VISITOR) {
        return res.status(429).json({
          error: `You have reached the limit of ${MAX_WISHES_PER_VISITOR} wishes per visitor.`,
        });
      }
      const elapsedMs = now.getTime() - new Date(existingLimit.lastPostedAt).getTime();
      if (elapsedMs < POST_COOLDOWN_MS) {
        const waitSec = Math.ceil((POST_COOLDOWN_MS - elapsedMs) / 1000);
        return res.status(429).json({
          error: `Please wait ${waitSec}s before hanging another wish.`,
        });
      }
    }

    await rateCol.updateOne(
      { visitorId },
      {
        $set: { lastPostedAt: now },
        $inc: { postCount: 1 },
      },
      { upsert: true }
    );

    const doc = {
      name,
      wish: wishText,
      color,
      shape,
      visitorId,
      createdAt: now,
    };

    const insertRes = await db.collection('wishes').insertOne(doc);
    const createdWish = {
      id: insertRes.insertedId.toString(),
      name: doc.name,
      wish: doc.wish,
      color: doc.color,
      shape: doc.shape,
      uid: doc.visitorId,
      createdAt: now.getTime(),
    };

    broadcastWishEvent({ type: 'created', wish: createdWish });
    return res.status(201).json({ wish: createdWish });
  } catch {
    return res.status(500).json({ error: 'Failed to save wish to MongoDB.' });
  }
});

app.delete('/api/wishes/:id', requireMongo, async (req, res) => {
  const admin = getAdminSession(req);
  if (!admin) {
    return res.status(403).json({ error: 'Only an admin can delete wishes.' });
  }

  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid wish ID.' });
  }

  try {
    const db = req.mongoDb;
    const result = await db
      .collection('wishes')
      .deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Wish not found.' });
    }
    broadcastWishEvent({ type: 'deleted', id });
    return res.json({ deleted: true, id });
  } catch {
    return res.status(500).json({ error: 'Failed to delete wish.' });
  }
});

app.post('/api/cards', requireMongo, async (req, res) => {
  try {
    const db = req.mongoDb;
    const visitorId = getOrCreateVisitorId(req, res);
    const to = String(req.body?.to || 'Friend').replace(/\s+/g, ' ').trim();
    const from = String(req.body?.from || 'Warm Wishes')
      .replace(/\s+/g, ' ')
      .trim();
    const message = String(req.body?.message || '').trim();
    const theme = String(req.body?.theme || 'starlight');
    const stamp = String(req.body?.stamp || 'tree');

    if (!to || to.length > 30 || !isCleanText(to)) {
      return res.status(400).json({ error: 'Invalid recipient name.' });
    }
    if (!from || from.length > 30 || !isCleanText(from)) {
      return res.status(400).json({ error: 'Invalid sender name.' });
    }
    if (!message || message.length > 200 || !isCleanText(message)) {
      return res.status(400).json({
        error: 'Card message must be 1–200 characters and family-friendly.',
      });
    }
    if (!ALLOWED_THEMES.has(theme) || !ALLOWED_STAMPS.has(stamp)) {
      return res.status(400).json({ error: 'Invalid card theme or stamp.' });
    }

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const bytes = crypto.randomBytes(8);
    let cardId = '';
    for (let i = 0; i < 8; i++) {
      cardId += chars[bytes[i] % chars.length];
    }

    await db.collection('cards').insertOne({
      cardId,
      to,
      from,
      message,
      theme,
      stamp,
      visitorId,
      createdAt: new Date(),
    });

    return res.status(201).json({ cardId });
  } catch {
    return res.status(500).json({ error: 'Failed to save greeting card.' });
  }
});

app.get('/api/cards/:cardId', requireMongo, async (req, res) => {
  try {
    const db = req.mongoDb;
    const cardId = String(req.params.cardId || '').trim();
    if (!cardId || cardId.length < 6 || cardId.length > 32) {
      return res.status(400).json({ error: 'Invalid card ID.' });
    }

    const doc = await db.collection('cards').findOne({ cardId });
    if (!doc) {
      return res.status(404).json({ error: 'Greeting card not found.' });
    }

    return res.json({
      card: {
        to: doc.to,
        from: doc.from,
        message: doc.message,
        theme: doc.theme,
        stamp: doc.stamp,
      },
    });
  } catch {
    return res.status(500).json({ error: 'Failed to load greeting card.' });
  }
});

// Serve built React app when running standalone Node server (non-Vercel)
if (!process.env.VERCEL && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}
