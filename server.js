// Zero-dependency local & LAN HTTP server for Waiter English Studio
// Supports PC (http://127.0.0.1:8765) and Smartphone on same Wi-Fi (http://<LAN-IP>:8765)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = __dirname;
const START_PORT = Number(process.env.PORT) || 8765;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const VIRTUAL_NAME_RE = /vmware|vmnet|vethernet|wsl|hyper-v|virtual|vbox|docker|tun|tap|clash|nekotun|mihomo|sing-?box|wireguard|tailscale|zerotier|hamachi|loopback/i;
const PREFERRED_NAME_RE = /wi-?fi|wlan|ethernet|以太网|无线|en0|eth0/i;

function getLanCandidates(port) {
  const nets = os.networkInterfaces();
  const list = [];
  for (const [name, addrs] of Object.entries(nets)) {
    for (const info of addrs || []) {
      const fam = typeof info.family === 'string' ? info.family : info.family === 4 ? 'IPv4' : 'IPv6';
      if (fam !== 'IPv4' || info.internal) continue;
      const isVirtual = VIRTUAL_NAME_RE.test(name);
      const isPreferred = PREFERRED_NAME_RE.test(name);
      const isPrivate192 = /^192\.168\./.test(info.address);
      const isPrivate10 = /^10\./.test(info.address);
      let score = 0;
      if (!isVirtual) score += 100;
      if (isPreferred) score += 50;
      if (isPrivate192) score += 20;
      else if (isPrivate10) score += 15;
      list.push({
        name,
        address: info.address,
        url: `http://${info.address}:${port}/`,
        isVirtual,
        score
      });
    }
  }
  list.sort((a, b) => b.score - a.score);
  return list;
}

function createServer(getActivePort) {
  return http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];

    if (cleanUrl === '/api/lan-info') {
      const port = getActivePort();
      const candidates = getLanCandidates(port);
      const physical = candidates.filter((c) => !c.isVirtual);
      const primary = physical[0] || candidates[0] || null;
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(
        JSON.stringify({
          port,
          localUrl: `http://127.0.0.1:${port}/`,
          primaryUrl: primary ? primary.url : null,
          primaryName: primary ? primary.name : null,
          candidates
        })
      );
      return;
    }

    const relPath = cleanUrl === '/' ? '/index.html' : cleanUrl;
    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(ROOT, safePath);

    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
  });
}

function listenOnPort(port) {
  let boundPort = port;
  const server = createServer(() => boundPort);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < START_PORT + 20) {
      listenOnPort(port + 1);
    } else {
      console.error('Server failed to start:', err.message);
      process.exit(1);
    }
  });
  server.listen(port, '0.0.0.0', () => {
    boundPort = port;
    const candidates = getLanCandidates(port);
    const physical = candidates.filter((c) => !c.isVirtual);
    const primary = physical[0] || candidates[0];
    console.log(`Waiter English Studio PC:    http://127.0.0.1:${port}/`);
    if (primary) {
      console.log(`Waiter English Studio Phone: ${primary.url} (${primary.name})`);
    }
  });
}

listenOnPort(START_PORT);
