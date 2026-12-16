import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { handleEdgeRequest } from './workers/api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(
    '/api/admin/upload',
    express.raw({
      type: ['image/webp', 'application/pdf', 'application/octet-stream'],
      limit: '16mb',
    })
  );
  app.use('/api/admin', express.json({ limit: '3mb' }));
  app.use(express.json({ limit: '256kb' }));

  /**
   * Bridge Express /api/* and /cdn/* requests directly into the exact same
   * Web Standards Request/Response handler used by Cloudflare Workers & Pages Functions.
   * This guarantees 100% parity between AI Studio preview and Cloudflare production!
   */
  const SAFE_HOST_RE = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

  const edgeBridge: express.RequestHandler = async (req, res, next) => {
    try {
      const rawHost = (req.get('host') || '').trim();
      const safeHost = SAFE_HOST_RE.test(rawHost) ? rawHost : `localhost:${PORT}`;
      const origin = `${req.protocol}://${safeHost}`;
      let fullUrl: string;
      try {
        fullUrl = new URL(req.originalUrl, origin).toString();
      } catch {
        res.status(400).json({ error: 'Invalid request URL.' });
        return;
      }

      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      const headers: Record<string, string> = {
        'content-type': req.headers['content-type'] || 'application/json',
      };
      if (typeof req.headers.authorization === 'string') {
        headers.authorization = req.headers.authorization;
      }
      if (typeof req.headers['if-none-match'] === 'string') {
        headers['if-none-match'] = req.headers['if-none-match'].slice(0, 512);
      }
      const peerIp = (req.ip || req.socket.remoteAddress || '127.0.0.1').trim();
      headers['x-forwarded-for'] = peerIp;

      let requestBody: BodyInit | undefined;
      if (hasBody && req.body !== undefined) {
        if (Buffer.isBuffer(req.body)) {
          requestBody = new Uint8Array(req.body);
        } else if (typeof req.body === 'string') {
          requestBody = req.body;
        } else {
          requestBody = JSON.stringify(req.body);
        }
      }

      const webReq = new Request(fullUrl, {
        method: req.method,
        headers,
        body: requestBody,
      });

      const webRes = await handleEdgeRequest(webReq, {
        ADMIN_PIN: process.env.ADMIN_PIN,
        ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
      });

      res.status(webRes.status);
      webRes.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });

      const arrayBuf = await webRes.arrayBuffer();
      res.send(Buffer.from(arrayBuf));
    } catch (err) {
      next(err);
    }
  };

  app.use('/api', edgeBridge);
  app.use('/cdn', edgeBridge);

  if (process.env.NODE_ENV !== 'production') {
    const enableHmr = process.env.ENABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: enableHmr ? { server: httpServer } : false,
        ws: enableHmr ? undefined : false,
      },
      appType: 'spa',
    });

    if (!enableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  if (typeof document === 'undefined') return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export const overlayId = 'vite-error-overlay';
const BaseElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};
export class ErrorOverlay extends BaseElement {}
`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Clorzilla server running on http://localhost:${PORT}`);
  });
}

startServer();
