// Mock API Server - Simulates FastAPI backend for development
// In production, replace with actual Python FastAPI server

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// In-memory database (simulates PostgreSQL/Supabase)
const submissions = [];
const artisans = [];

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.jsx': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webm': 'audio/webm',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary'
};

// Parse multipart form data (simplified)
function parseMultipart(body, boundary) {
  const parts = {};
  const boundaryBuffer = `--${boundary}`;
  const sections = body.split(boundaryBuffer).filter(s => s.trim() && s.trim() !== '--');
  
  for (const section of sections) {
    const [headerPart, ...contentParts] = section.split('\r\n\r\n');
    const content = contentParts.join('\r\n\r\n').replace(/\r\n--$/, '').replace(/\r\n$/, '');
    
    const nameMatch = headerPart.match(/name="([^"]+)"/);
    const filenameMatch = headerPart.match(/filename="([^"]+)"/);
    
    if (nameMatch) {
      const name = nameMatch[1];
      if (filenameMatch) {
        parts[name] = { filename: filenameMatch[1], data: content };
      } else {
        parts[name] = content.trim();
      }
    }
  }
  
  return parts;
}

// Request handler
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  
  // API Routes
  if (pathname.startsWith('/api/')) {
    const apiPath = pathname.slice(4);
    
    // Health check
    if (apiPath === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', timestamp: Date.now() }));
      return;
    }
    
    // Upload image
    if (apiPath === '/upload-image' && req.method === 'POST') {
      const contentType = req.headers['content-type'] || '';
      const boundary = contentType.split('boundary=')[1];
      
      let body = '';
      req.setEncoding('latin1');
      
      for await (const chunk of req) {
        body += chunk;
      }
      
      try {
        const parts = parseMultipart(body, boundary);
        const submissionId = parts.submission_id;
        const angle = parts.angle;
        const file = parts.file;
        
        if (file && file.data) {
          // Save file
          const filename = `${submissionId}_${angle}.jpg`;
          const filepath = path.join(uploadsDir, filename);
          fs.writeFileSync(filepath, file.data, 'latin1');
          
          console.log(`[API] Image saved: ${filename} (${file.data.length} bytes)`);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            success: true, 
            filename,
            size: file.data.length,
            url: `/uploads/${filename}`
          }));
          return;
        }
        
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'No file provided' }));
      } catch (err) {
        console.error('[API] Upload error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Upload failed' }));
      }
      return;
    }
    
    // Upload voice
    if (apiPath === '/upload-voice' && req.method === 'POST') {
      const contentType = req.headers['content-type'] || '';
      const boundary = contentType.split('boundary=')[1];
      
      let body = '';
      req.setEncoding('latin1');
      
      for await (const chunk of req) {
        body += chunk;
      }
      
      try {
        const parts = parseMultipart(body, boundary);
        const submissionId = parts.submission_id;
        const file = parts.file;
        
        if (file && file.data) {
          const filename = `${submissionId}_voice.webm`;
          const filepath = path.join(uploadsDir, filename);
          fs.writeFileSync(filepath, file.data, 'latin1');
          
          console.log(`[API] Voice saved: ${filename}`);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, filename }));
          return;
        }
        
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'No file provided' }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Upload failed' }));
      }
      return;
    }
    
    // Submit product
    if (apiPath === '/submit' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
      }
      
      try {
        const submission = JSON.parse(body);
        submission.createdAt = new Date().toISOString();
        submission.status = 'pending';
        
        submissions.push(submission);
        
        console.log(`[API] Submission received:`, submission.id);
        console.log(`[API] Total submissions: ${submissions.length}`);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true, 
          id: submission.id,
          message: 'Product submitted successfully'
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
      return;
    }
    
    // List submissions (for testing)
    if (apiPath === '/submissions' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ submissions, count: submissions.length }));
      return;
    }
    
    // 404 for unknown API routes
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }
  
  // Serve static files
  let filePath = pathname === '/' ? '/index.html' : pathname;
  filePath = path.join(__dirname, filePath);
  if (!fs.existsSync(filePath)) {
    const pub = path.join(__dirname, 'public', pathname);
    if (fs.existsSync(pub) && fs.statSync(pub).isFile()) filePath = pub;
  }
  
  // Security: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  
  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404);
      res.end('Not found');
    } else {
      res.writeHead(500);
      res.end('Server error');
    }
  }
});

server.listen(PORT, () => {
  console.log(`\n🌿 Artisan AI Mock Server`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`Server:  http://localhost:${PORT}`);
  console.log(`API:     http://localhost:${PORT}/api/health`);
  console.log(`Uploads: ${uploadsDir}\n`);
  console.log(`This mock server simulates FastAPI endpoints.`);
  console.log(`In production, replace with real Python FastAPI.\n`);
});
