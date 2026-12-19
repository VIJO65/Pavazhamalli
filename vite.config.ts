import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Local TTS proxy middleware for natural Tamil & English story narration.
 * Streams clean MP3 audio from /api/tts?lang=ta|en&text=... with zero CORS
 * issues and an in-memory cache so replaying lines is instantaneous.
 */
function ttsProxyPlugin(): Plugin {
  const cache = new Map<string, Buffer>();

  const attachMiddleware = (middlewares: {
    use: (path: string, handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
  }) => {
    middlewares.use('/api/tts', async (req, res, next) => {
      try {
        const rawUrl = req.url ?? '/';
        const parsed = new URL(rawUrl, 'http://localhost');
        const langParam = (parsed.searchParams.get('lang') ?? 'ta').trim();
        const text = (parsed.searchParams.get('text') ?? '').trim().slice(0, 220);

        if (!text) {
          res.statusCode = 400;
          res.end('Missing text parameter');
          return;
        }

        const safeLang =
          langParam === 'ta' || langParam === 'en' || langParam === 'en-IN' || langParam === 'en-GB'
            ? langParam
            : 'ta';

        const cacheKey = `${safeLang}:${text}`;
        let audioBuffer = cache.get(cacheKey);

        if (!audioBuffer) {
          const upstreamUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(
            safeLang
          )}&q=${encodeURIComponent(text)}`;

          const upstreamRes = await fetch(upstreamUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              Accept: 'audio/mpeg,*/*',
            },
          });

          if (!upstreamRes.ok) {
            res.statusCode = upstreamRes.status;
            res.end(`TTS upstream error: ${upstreamRes.status}`);
            return;
          }

          const ab = await upstreamRes.arrayBuffer();
          audioBuffer = Buffer.from(ab);
          if (cache.size > 400) {
            const firstKey = cache.keys().next().value;
            if (firstKey) cache.delete(firstKey);
          }
          cache.set(cacheKey, audioBuffer);
        }

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', audioBuffer.byteLength.toString());
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.statusCode = 200;
        res.end(audioBuffer);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'TTS proxy error';
        res.statusCode = 502;
        res.end(message);
      }
    });
  };

  return {
    name: 'pavazhamalli-tts-proxy',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), ttsProxyPlugin()],
  server: {
    port: 5188,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 5188,
    strictPort: true,
    host: true,
  },
});
