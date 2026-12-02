import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5180;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // Parse requested URL pathname
  let reqPath = req.url ? req.url.split('?')[0] : '/';
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  } else if (reqPath === '/soc' || reqPath === '/harness') {
    reqPath = '/test-soc.html';
  }

  // Prevent directory traversal
  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  // If file doesn't exist, check parent C:\SIH-SCO if test-soc.html
  if (!fs.existsSync(filePath)) {
    if (safePath.endsWith('test-soc.html')) {
      const parentCandidate = path.join(__dirname, '..', 'test-soc.html');
      if (fs.existsSync(parentCandidate)) {
        filePath = parentCandidate;
      }
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`
        <!DOCTYPE html>
        <html>
        <head><title>404 Not Found</title></head>
        <body style="background:#0a0f1a;color:#e8eef8;font-family:sans-serif;padding:2rem;">
          <h2>404 - Portal Page Not Found</h2>
          <p>Requested: <code>${reqPath}</code></p>
          <p>Available portals:</p>
          <ul>
            <li><a style="color:#00d4ff" href="/test-soc.html">🧪 FyreWall SOC Test Harness (/test-soc.html)</a></li>
            <li><a style="color:#00d4ff" href="/">⚡ WebPixel Attack Simulator (/)</a></li>
          </ul>
        </body>
        </html>
      `);
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`🛡️  SOC Test Portals running on http://localhost:${PORT}`);
  console.log(`   - FyreWall SOC Test Harness: http://localhost:${PORT}/test-soc.html`);
  console.log(`   - WebPixel Attack Simulator: http://localhost:${PORT}/`);
  console.log(`======================================================\n`);
});
