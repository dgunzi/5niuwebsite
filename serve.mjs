#!/usr/bin/env node
// 本地预览：node serve.mjs
//   先生成一次，再在 http://localhost:4173/ 提供预览；改 src/ 下的任何文件都会自动重新生成。
//   想用手机在同一 Wi-Fi 下看：HOST=0.0.0.0 node serve.mjs（终端会打印局域网地址）
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(here, 'dist');
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const stamp = () => new Date().toTimeString().slice(0, 8);

async function serve(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    pathname = '/';
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(DIST, pathname));
  if (!file.startsWith(DIST)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const info = await stat(file).catch(() => null);
    const target = info && info.isDirectory() ? path.join(file, 'index.html') : file;
    const data = await readFile(target);
    res.writeHead(200, {
      'content-type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(data);
  } catch {
    const nf = await readFile(path.join(DIST, '404.html')).catch(() => Buffer.from('404'));
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(nf);
  }
}

await build();
const server = http.createServer(serve);
server.listen(PORT, HOST, () => {
  console.log(`预览地址：http://localhost:${PORT}/   （Ctrl+C 退出）`);
  if (HOST !== '127.0.0.1') {
    for (const nets of Object.values(os.networkInterfaces())) {
      for (const net of nets || []) {
        if (net.family === 'IPv4' && !net.internal) console.log(`局域网：  http://${net.address}:${PORT}/`);
      }
    }
  }
});

let timer;
const rebuild = () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      await build({ quiet: true });
      console.log(`[${stamp()}] 已重新生成，刷新浏览器即可`);
    } catch (err) {
      console.error(`[${stamp()}] 重新生成失败：${err.message}`);
    }
  }, 150);
};
watch(path.join(here, 'src'), { recursive: true }, rebuild);
watch(path.join(here, 'build.mjs'), rebuild);
