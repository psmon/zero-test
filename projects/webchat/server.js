import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { RoomManager } from './server/rooms.js';
import { handleWsConnection } from './server/ws.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rooms = new RoomManager();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const publicPath = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : url.pathname);

  try {
    const content = await fs.readFile(publicPath, 'utf-8');
    const ext = path.extname(publicPath);

    if (ext === '.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    } else if (ext === '.css') {
      res.writeHead(200, { 'Content-Type': 'text/css' });
      res.end(content);
    } else if (ext === '.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript' });
      res.end(content);
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404);
      res.end('Not Found');
    } else {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  }
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  handleWsConnection(ws, rooms, wss);
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

export function start({ port: targetPort }) {
  return new Promise((resolve) => {
    server.listen(targetPort, () => {
      resolve({ server, wss, rooms });
    });
  });
}

export function stop({ server, wss }) {
  wss.close();
  server.close();
}
