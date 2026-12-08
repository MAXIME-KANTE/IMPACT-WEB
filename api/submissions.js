import { drizzle } from 'drizzle-orm/node-postgres';
import { pgTable, text } from 'drizzle-orm/pg-core';
import pg from 'pg';

const subscriptions = pgTable('campaign_subscriptions', { contact: text('contact').notNull() });
const ideas = pgTable('campaign_ideas', {
  name: text('name').notNull(),
  promotion: text('promotion').notNull(),
  idea: text('idea').notNull(),
});

let database;
function getDatabase() {
  if (!process.env.DATABASE_URL) throw new Error('Database not configured');
  if (!database) database = drizzle(new pg.Pool({ connectionString: process.env.DATABASE_URL }));
  return database;
}

function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body !== undefined) {
    if (JSON.stringify(req.body).length > 8192) throw new Error('Body too large');
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 8192) throw new Error('Body too large');
  }
  return JSON.parse(body);
}

function clean(value, max) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'Méthode non autorisée.' });
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    return reply(res, 415, { error: 'Format non accepté.' });
  }
  let data;
  try {
    data = await readBody(req);
  } catch {
    return reply(res, 400, { error: 'Données invalides.' });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(res, 400, { error: 'Données invalides.' });

  try {
    if (data.type === 'subscription' && Object.keys(data).every((key) => ['type', 'contact'].includes(key))) {
      const contact = clean(data.contact, 254);
      const email = contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
      const phone = contact && /^\+?[\d\s().-]+$/.test(contact) && contact.replace(/\D/g, '').length >= 8 && contact.replace(/\D/g, '').length <= 15;
      if (!email && !phone) return reply(res, 400, { error: 'Saisissez une adresse e-mail ou un numéro WhatsApp valide.' });
      await getDatabase().insert(subscriptions).values({ contact: email ? contact.toLowerCase() : contact }).onConflictDoNothing();
    } else if (data.type === 'idea' && Object.keys(data).every((key) => ['type', 'name', 'promotion', 'idea'].includes(key))) {
      const name = clean(data.name, 100);
      const promotion = clean(data.promotion, 150);
      const idea = clean(data.idea, 5000);
      if (!name || !promotion || !idea) return reply(res, 400, { error: 'Veuillez remplir tous les champs.' });
      await getDatabase().insert(ideas).values({ name, promotion, idea });
    } else {
      return reply(res, 400, { error: 'Données invalides.' });
    }
    return reply(res, 200, { ok: true });
  } catch {
    return reply(res, 503, { error: 'L’envoi est momentanément indisponible. Veuillez réessayer.' });
  }
}
