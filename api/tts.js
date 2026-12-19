/**
 * Vercel Serverless Function: /api/tts?lang=ta|en&text=...
 * Streams natural Tamil & English MP3 speech audio for Pavazhamalli
 * story narration in production on Vercel.
 */
export default async function handler(req, res) {
  try {
    const langParam = String(req.query.lang || 'ta').trim();
    const text = String(req.query.text || '').trim().slice(0, 220);

    if (!text) {
      res.status(400).send('Missing text parameter');
      return;
    }

    const safeLang =
      langParam === 'ta' || langParam === 'en' || langParam === 'en-IN' || langParam === 'en-GB'
        ? langParam
        : 'ta';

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
      res.status(upstreamRes.status).send(`TTS upstream error: ${upstreamRes.status}`);
      return;
    }

    const audioBuffer = Buffer.from(await upstreamRes.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.byteLength.toString());
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400, stale-while-revalidate=604800');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(audioBuffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS serverless error';
    res.status(502).send(message);
  }
}
