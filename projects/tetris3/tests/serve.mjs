import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = process.argv[2] ? parseInt(process.argv[2]) : 3000;
const BASE_DIR = process.cwd();

const server = http.createServer((req, res) => {
    let filePath = path.join(BASE_DIR, req.url === '/' ? 'projects/tetris3/index.html' : `projects/tetris3${req.url}`);
    
    if (!filePath.startsWith(path.join(BASE_DIR, 'projects/tetris3'))) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
    }

    const ext = path.extname(filePath);
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css'
    };

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.statusCode = 404;
                res.end('Not Found');
            } else {
                res.statusCode = 500;
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

process.on('SIGTERM', () => {
    server.close();
});