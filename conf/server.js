#!/usr/bin/env node
// Serves the player and its episodes over HTTP. No dependencies.
// Only player.html and the media in files/ are reachable; nothing else in the repo is.
// files/ is read on every request, so new episodes appear without a restart.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { pipeline } = require('node:stream');

const PORT = Number(process.env.PORT) || 5134;
const ROOT = path.resolve(__dirname, '..');
const FILES = path.join(ROOT, 'files');
const TYPES = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.srt': 'text/plain; charset=utf-8',
  '.vtt': 'text/vtt; charset=utf-8',
};

// What can change: browsers always check, but Cloudflare answers them for 5 minutes, so a new episode takes at most that to appear.
const CACHE_SHORT = 'public, max-age=0, s-maxage=300';
// Audio is large and doesn't change; let the browser and Cloudflare keep it for a day.
const CACHE_AUDIO = 'public, max-age=86400';

const isMedia = (name) => !name.startsWith('.') && path.extname(name).toLowerCase() in TYPES;

function sendText(req, res, status, type, body, cache = 'no-cache') {
  res.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': cache,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

async function sendFile(req, res, file, type, cache) {
  const handle = await fs.promises.open(file);
  const stat = await handle.stat().catch(() => null);
  if (!stat?.isFile()) {
    await handle.close();
    return sendText(req, res, 404, 'text/plain', 'Not found\n');
  }
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': stat.size,
    'Last-Modified': stat.mtime.toUTCString(),
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') {
    await handle.close();
    return res.end();
  }
  pipeline(handle.createReadStream(), res, () => {}); // errors here are clients going away
}

// The player finds episodes by reading the links in this page, as it does with python's http.server.
async function sendListing(req, res) {
  const names = (await fs.promises.readdir(FILES)).filter(isMedia).sort();
  const links = names.map((n) => `<li><a href="${encodeURIComponent(n)}">${n.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</a></li>`);
  sendText(req, res, 200, 'text/html', `<!doctype html><title>files</title><ul>\n${links.join('\n')}\n</ul>\n`, CACHE_SHORT);
}

async function handle(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendText(req, res, 405, 'text/plain', 'Method not allowed\n');
  }
  let url;
  try {
    url = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return sendText(req, res, 400, 'text/plain', 'Bad request\n');
  }
  if (url === '/' || url === '/player.html')
    return sendFile(req, res, path.join(ROOT, 'player.html'), 'text/html; charset=utf-8', CACHE_SHORT);
  if (url === '/files/') return sendListing(req, res);

  // A single plain file name inside files/, so there is no path to traverse.
  const name = url.match(/^\/files\/([^/\\\0]+)$/)?.[1];
  if (name && isMedia(name)) {
    const type = TYPES[path.extname(name).toLowerCase()];
    return sendFile(req, res, path.join(FILES, name), type, /^audio/.test(type) ? CACHE_AUDIO : CACHE_SHORT);
  }
  sendText(req, res, 404, 'text/plain', 'Not found\n');
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    if (res.headersSent) return res.destroy();
    if (err.code === 'ENOENT') return sendText(req, res, 404, 'text/plain', 'Not found\n');
    console.error(`${req.method} ${req.url}: ${err.message}`);
    sendText(req, res, 500, 'text/plain', 'Server error\n');
  });
});

server.listen(PORT, () => console.log(`serving ${ROOT} on port ${PORT}`));

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref(); // don't wait for long downloads
});
