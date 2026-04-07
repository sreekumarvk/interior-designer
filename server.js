'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Apply a basic rate limit to all routes to protect against abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,                  // max 200 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Serve everything inside the public/ directory as static files
app.use(express.static(path.join(__dirname, 'public')));

// Catch-all: serve index.html for any unmatched route (single-page app support)
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AuraDesign server listening on port ${PORT}`);
});
