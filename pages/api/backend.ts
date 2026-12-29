import type { NextApiRequest, NextApiResponse } from 'next';

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const SUPABASE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
const ADMIN_PASS = '20090401';

async function sb(path: string, options: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(await res.text());
  const text = await res.text();
  return text ? JSON.parse(text) : [];
}

function checkAdmin(password: string) {
  if (String(password || '').trim() !== ADMIN_PASS) throw new Error('Wrong admin password.');
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { httpMethod = 'GET', path = '', body = {} } = req.body || {};
  const cleanPath = String(path).split('?').at(0) || '';

  try {
    // 1. Visitor Notes
    if (cleanPath === '/api/notes' && httpMethod === 'POST') {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sb('kv_store', {
        method: 'POST',
        body: JSON.stringify({
          key: `note:${id}`,
          value: {
            id,
            name: String(body.name || 'Anonymous').trim() || 'Anonymous',
            message: String(body.message || '').trim(),
            createdAt: new Date().toISOString(),
          },
        }),
      });
      return res.json({ ok: true });
    }

    if (cleanPath.startsWith('/api/notes/') && httpMethod === 'DELETE') {
      checkAdmin(body.password);
      const id = cleanPath.replace('/api/notes/', '');
      await sb(`kv_store?key=eq.note:${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.json({ ok: true });
    }

    // 2. Spotify Music
    if (cleanPath === '/api/music' && httpMethod === 'GET') {
      const rows = await sb('kv_store?key=like.track:*');
      const items = rows
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
      return res.json({ items, tracks: items });
    }

    if (cleanPath === '/api/music' && httpMethod === 'POST') {
      checkAdmin(body.password);
      const match = String(body.url || '').match(
        /open\.spotify\.com\/(track|album|playlist)\/([a-zA-Z0-9]+)/
      );
      if (!match) throw new Error('Invalid Spotify link.');
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sb('kv_store', {
        method: 'POST',
        body: JSON.stringify({
          key: `track:${id}`,
          value: {
            id,
            title: String(body.title || 'Spotify Track').trim(),
            kind: match.at(1),
            spotifyId: match.at(2),
            spotifyUrl: body.url,
            createdAt: new Date().toISOString(),
          },
        }),
      });
      return res.json({ ok: true });
    }

    if (cleanPath.startsWith('/api/music/') && httpMethod === 'DELETE') {
      checkAdmin(body.password);
      const id = cleanPath.replace('/api/music/', '');
      await sb(`kv_store?key=eq.track:${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.json({ ok: true });
    }

    // 3. YouTube Movies
    if (cleanPath === '/api/movies' && httpMethod === 'GET') {
      const rows = await sb('kv_store?key=like.movie:*');
      const items = rows
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
      return res.json({ items, movies: items });
    }

    if (cleanPath === '/api/movies' && httpMethod === 'POST') {
      checkAdmin(body.password);
      const match = String(body.url || '').match(
        /(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/
      );
      if (!match) throw new Error('Invalid YouTube link.');
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await sb('kv_store', {
        method: 'POST',
        body: JSON.stringify({
          key: `movie:${id}`,
          value: {
            id,
            title: String(body.title || 'YouTube Movie').trim(),
            youtubeId: match.at(1),
            youtubeUrl: body.url,
            createdAt: new Date().toISOString(),
          },
        }),
      });
      return res.json({ ok: true });
    }

    if (cleanPath.startsWith('/api/movies/') && httpMethod === 'DELETE') {
      checkAdmin(body.password);
      const id = cleanPath.replace('/api/movies/', '');
      await sb(`kv_store?key=eq.movie:${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.json({ ok: true });
    }

    // 4. Admin Dashboard
    if (cleanPath === '/api/admin' || cleanPath === '/api/admin-notes') {
      checkAdmin(body.password);
      const rows = await sb('kv_store');
      const notes = rows
        .filter((r: any) => r.key.startsWith('note:'))
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
      const sessions = rows
        .filter((r: any) => r.key.startsWith('chat:'))
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.updatedAt.localeCompare(a.updatedAt));
      const visits = rows
        .filter((r: any) => r.key.startsWith('visit:'))
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.startedAt.localeCompare(a.startedAt));
      const tracks = rows
        .filter((r: any) => r.key.startsWith('track:'))
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
      const movies = rows
        .filter((r: any) => r.key.startsWith('movie:'))
        .map((r: any) => r.value)
        .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
      return res.json({ notes, sessions, visits, tracks, movies });
    }

    return res.status(404).json({ error: `Route ${cleanPath} not found` });
  } catch (err: any) {
    console.error('BACKEND ERROR:', err.message);
    return res.status(400).json({ error: err.message || 'Server error' });
  }
}
