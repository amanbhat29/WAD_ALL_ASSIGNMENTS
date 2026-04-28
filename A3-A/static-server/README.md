# Static File Web Server

## Project Files

This project demonstrates a simple static file web server built with Node.js core modules.

### Files in this folder:

- **server.js** — The main server code (239 lines)
- **index.html** — Sample HTML file
- **style.css** — CSS styling
- **test.txt** — Plain text file
- **data.json** — Sample JSON data
- **script.js** — Sample JavaScript file
- **icon.svg** — Sample SVG graphic

## Supported File Types

The server correctly serves these MIME types:

| Extension | MIME Type |
|-----------|-----------|
| .html | text/html |
| .css | text/css |
| .js | application/javascript |
| .json | application/json |
| .txt | text/plain |
| .svg | image/svg+xml |
| .png | image/png |
| .jpg | image/jpeg |
| .pdf | application/pdf |
| .mp3 | audio/mpeg |
| .wav | audio/wav |

## How to Run

```bash
node server.js
```

Then open http://localhost:1800/ in your browser.

## Features

✓ Port 1800
✓ Directory listing with file metadata
✓ Clickable file links
✓ Download functionality
✓ Security (no directory traversal)
✓ Proper error handling (404, 500)
✓ File streaming for large files
✓ Full MIME type mapping
