// Importing necessary modules
const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');

// Port on which the server will create
const PORT = 1800;

// Maps file extension to MIME types
const mimeType = {
  '.ico': 'image/x-icon',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.eot': 'application/vnd.ms-fontobject',
  '.ttf': 'application/font-sfnt',
  '.md': 'text/markdown',
  '.txt': 'text/plain'
};

// File type icons map
const typeIcons = {
  'txt': '📄', 'md': '📝', 'html': '🌐', 'css': '🎨', 'js': '⚙️', 'json': '{}',
  'jpg': '🖼️', 'png': '🖼️', 'gif': '🎬', 'svg': '✨', 'pdf': '📕',
  'mp3': '🎵', 'wav': '🔉', 'zip': '🗜️', 'rar': '🗜️'
};

// Utility: Get file type icon
function getIcon(filename) {
  const ext = path.extname(filename).slice(1).toLowerCase();
  return typeIcons[ext] || '📦';
}

// Utility: Format file size
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function formatDate(value) {
  return value.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Utility: Get safe path (prevent directory traversal)
function getSafePath(requestPath) {
  const sanitized = path.normalize(requestPath).replace(/^(\.\.[\/\\])+/, '');
  let pathname = path.join(__dirname, sanitized);
  
  // Ensure path is within root directory
  const relativePath = path.relative(__dirname, pathname);
  if (relativePath.startsWith('..')) {
    return null;
  }
  return pathname;
}

function buildBreadcrumbs(relPath) {
  if (!relPath || relPath === '.') {
    return `<span>Root</span>`;
  }

  const normalized = relPath.replace(/\\/g, '/');
  const segments = normalized.split('/').filter(Boolean);
  const crumbs = [`<a class="crumb" href="/?dir=.">Root</a>`];

  let accumulated = '';
  for (const segment of segments) {
    accumulated = accumulated ? `${accumulated}/${segment}` : segment;
    crumbs.push(`<span>/</span><a class="crumb" href="/?dir=${encodeURIComponent(accumulated)}">${escapeHtml(segment)}</a>`);
  }

  return crumbs.join(' ');
}

// Utility: Build directory listing HTML
function buildDirectoryListing(dirPath, relPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return b.isDirectory() - a.isDirectory();
    return a.name.localeCompare(b.name);
  });

  let rowsHtml = '';
  let fileCount = 0;
  let folderCount = 0;
  let totalBytes = 0;

  entries.forEach(entry => {
    const relItemPath = relPath ? path.join(relPath, entry.name) : entry.name;
    const fullPath = path.join(dirPath, entry.name);
    const stats = fs.statSync(fullPath);
    const isDir = entry.isDirectory();
    const href = isDir ? `/?dir=${encodeURIComponent(relItemPath)}` : `/view?file=${encodeURIComponent(relItemPath)}`;
    const icon = isDir ? '📁' : getIcon(entry.name);
    const type = isDir ? 'Folder' : path.extname(entry.name).slice(1).toUpperCase() || 'File';
    const size = isDir ? '-' : formatSize(stats.size);
    const modified = formatDate(stats.mtime);

    if (isDir) {
      folderCount += 1;
    } else {
      fileCount += 1;
      totalBytes += stats.size;
    }

    rowsHtml += `
    <tr>
      <td class="name-cell">
        <div class="name-content">
          <span class="file-emoji">${icon}</span>
          <a class="file-link" href="${href}">${escapeHtml(entry.name)}</a>
        </div>
      </td>
      <td>${type}</td>
      <td>${size}</td>
      <td>${modified}</td>
      <td class="actions">
        ${!isDir ? `<a class="icon-btn" href="/download?file=${encodeURIComponent(relItemPath)}" title="Download">⬇</a>` : ''}
        <button class="icon-btn danger" type="button" onclick='deleteItem(${JSON.stringify(relItemPath)}, ${isDir})' title="Delete">✕</button>
      </td>
    </tr>`;
  });

  if (!rowsHtml) {
    rowsHtml = `<tr><td colspan="5" class="empty-state">No files or folders in this directory yet.</td></tr>`;
  }

  return {
    rowsHtml,
    itemCount: entries.length,
    fileCount,
    folderCount,
    totalBytes
  };
}

// Utility: Escape HTML
function escapeHtml(text) {
  return text.replace(/[<>&"']/g, m => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[m]));
}

// Utility: Get file preview
function getPreview(filePath, fileContent) {
  const ext = path.extname(filePath).toLowerCase();
  const size = Buffer.byteLength(fileContent);
  
  if (ext === '.md') {
    return `<div class="preview markdown">${escapeHtml(fileContent.toString()).replace(/\n/g, '<br>')}</div>`;
  }
  if (['.js', '.json', '.css', '.html', '.txt'].includes(ext)) {
    return `<pre><code>${escapeHtml(fileContent.toString())}</code></pre>`;
  }
  if (['.png', '.jpg', '.jpeg', '.gif', '.svg'].includes(ext)) {
    return `<img src="/download?file=${encodeURIComponent(path.relative(__dirname, filePath))}" alt="Image" style="max-width:100%">`;
  }
  return `<p>File cannot be previewed (${formatSize(size)}). <a href="/download?file=${encodeURIComponent(path.relative(__dirname, filePath))}">Download</a></p>`;
}

// Creating server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle home page with directory browsing
  if (pathname === '/' && req.method === 'GET') {
    const dirParam = query.dir || '.';
    const dirPath = getSafePath(dirParam);
    
    if (!dirPath || !fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
      res.statusCode = 404;
      res.end('<h1>404 - Directory not found</h1>');
      return;
    }

    const relativeDir = dirParam === '.' ? '' : dirParam;
    const breadcrumbs = buildBreadcrumbs(relativeDir);
    const listing = buildDirectoryListing(dirPath, relativeDir);
    
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Static File Server</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <main class="panel">
      <section class="hero">
        <p class="eyebrow">Workspace Browser</p>
        <h1 class="hero-title">Project File Manager</h1>
        <p class="hero-subtitle">Upload, inspect, and manage assets in one place with an interface built for speed and clarity.</p>
        <div class="breadcrumb">${breadcrumbs}</div>
      </section>

      <section class="stats-grid">
        <article class="stat">
          <p class="stat-label">Current Folder</p>
          <p class="stat-value">${escapeHtml(relativeDir || 'Root')}</p>
        </article>
        <article class="stat">
          <p class="stat-label">Items</p>
          <p class="stat-value">${listing.itemCount}</p>
        </article>
        <article class="stat">
          <p class="stat-label">Folders</p>
          <p class="stat-value">${listing.folderCount}</p>
        </article>
        <article class="stat">
          <p class="stat-label">Files Size</p>
          <p class="stat-value">${formatSize(listing.totalBytes)}</p>
        </article>
      </section>

      <section class="upload-card">
        <form id="uploadForm" enctype="multipart/form-data">
          <input type="file" id="fileInput" multiple>
          <button type="submit">Upload Files</button>
        </form>
      </section>

      <section class="table-wrap">
        <table class="file-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Size</th>
              <th>Modified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${listing.rowsHtml}
          </tbody>
        </table>
      </section>
    </main>
  </div>

  <script src="/script.js"></script>
</body>
</html>`);
  }

  // Handle file view
  else if (pathname === '/view' && req.method === 'GET') {
    const fileParam = query.file;
    if (!fileParam) {
      res.statusCode = 400;
      res.end('File parameter required');
      return;
    }

    const filePath = getSafePath(fileParam);
    if (!filePath || !fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('<h1>404 - File not found</h1>');
      return;
    }

    const fileName = path.basename(filePath);
    const fileContent = fs.readFileSync(filePath);
    const preview = getPreview(filePath, fileContent);
    const backUrl = `/?dir=${encodeURIComponent(path.dirname(fileParam))}`;
    const stats = fs.statSync(filePath);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fileName}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <main class="panel">
      <section class="hero">
        <p class="eyebrow">File Preview</p>
        <div class="page-header-row">
          <h1 class="hero-title">${escapeHtml(fileName)}</h1>
          <a href="${backUrl}" class="btn alt">Back To Folder</a>
        </div>
        <p class="hero-subtitle">Size: ${formatSize(stats.size)} • Last Modified: ${formatDate(stats.mtime)}</p>
      </section>

      <section class="file-actions">
        <a href="/download?file=${encodeURIComponent(fileParam)}" class="btn">Download</a>
        <button class="btn danger" type="button" onclick='deleteItem(${JSON.stringify(fileParam)}, false)'>Delete</button>
      </section>

      <section class="file-preview">
        ${preview}
      </section>
    </main>
  </div>

  <script src="/script.js"></script>
</body>
</html>`);
  }

  // Handle file download
  else if (pathname === '/download' && req.method === 'GET') {
    const fileParam = query.file;
    if (!fileParam) {
      res.statusCode = 400;
      res.end('File parameter required');
      return;
    }

    const filePath = getSafePath(fileParam);
    if (!filePath || !fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('File not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', mimeType[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
    res.setHeader('Content-Length', fs.statSync(filePath).size);
    
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  }

  // Handle file delete
  else if (pathname === '/delete' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      const params = querystring.parse(body);
      const itemPath = getSafePath(params.path);

      if (!itemPath || !fs.existsSync(itemPath)) {
        res.statusCode = 404;
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
        return;
      }

      try {
        if (fs.statSync(itemPath).isDirectory()) {
          fs.rmSync(itemPath, { recursive: true, force: true });
        } else {
          fs.unlinkSync(itemPath);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.statusCode = 500;
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  // Handle file upload
  else if (pathname === '/upload' && req.method === 'POST') {
    const dirParam = query.dir || '.';
    const dirPath = getSafePath(dirParam);

    if (!dirPath || !fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Directory not found' }));
      return;
    }

    let body = Buffer.alloc(0);
    req.on('data', chunk => body = Buffer.concat([body, chunk]));
    req.on('end', () => {
      try {
        const filename = req.headers['x-filename'] || 'uploaded_file';
        const filePath = path.join(dirPath, path.basename(filename));
        fs.writeFileSync(filePath, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, file: filename }));
      } catch (err) {
        res.statusCode = 500;
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  // Serve static files
  else if (req.method === 'GET') {
    const filePath = getSafePath(pathname);
    if (filePath && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', mimeType[ext] || 'application/octet-stream');
      const stream = fs.createReadStream(filePath);
      stream.pipe(res);
    } else {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain');
      res.end('404 - Not Found');
    }
  } else {
    res.statusCode = 405;
    res.end('Method Not Allowed');
  }
});

server.listen(PORT, () => {
  console.log(`✨ Server running at http://localhost:${PORT}/`);
  console.log(`Press Ctrl+C to stop`);
});
