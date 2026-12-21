// Vercel Function: wss://<alan-adı>/api/cemaat?oda=genel
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { attach } from '../lib/relay.js';

const server = http.createServer((req, res) => {
  res.writeHead(426, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ hata: 'Bu adres WebSocket bağlantısı bekler.' }));
});
attach(new WebSocketServer({ server }));

export default server;
