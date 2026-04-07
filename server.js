'use strict';

const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Rate limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // max 100 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ── Supabase client (initialised only when env vars are present) ──────────────
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
  supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
  console.log('Supabase client initialised.');
} else {
  console.warn(
    'SUPABASE_URL or SUPABASE_ANON_KEY is not set. ' +
    'Supabase features will be unavailable.'
  );
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());

// Serve static files from the public/ directory
app.use(express.static(path.join(__dirname, 'public')));

// ── Health-check endpoint (used by Railway) ───────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ── Supabase connectivity check (optional diagnostic endpoint) ────────────────
app.get('/api/health/db', async (_req, res) => {
  if (!supabase) {
    return res.status(503).json({ status: 'unavailable', reason: 'Supabase not configured' });
  }
  try {
    // A lightweight query to verify the connection
    const { error } = await supabase.from('_health').select('1').limit(1);
    if (error && error.code !== 'PGRST116') {
      // PGRST116 = table does not exist; that is fine — connection still works
      throw error;
    }
    res.json({ status: 'ok' });
  } catch (err) {
    res.status(503).json({ status: 'error', reason: err.message });
  }
});

// ── Catch-all: serve index.html for client-side routing ──────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
