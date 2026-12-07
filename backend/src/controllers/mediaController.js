import { Readable } from 'node:stream';
import { ALLOWED_MEDIA_HOSTS, REQUEST_HEADERS } from '../config/constants.js';

export async function proxyMedia(req, res, next) {
  try {
    const rawUrl = req.query.url;
    if (!rawUrl || typeof rawUrl !== 'string') {
      return res.status(400).json({ success: false, message: 'Missing url parameter' });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid url parameter' });
    }

    if (!ALLOWED_MEDIA_HOSTS.has(parsedUrl.hostname)) {
      return res.status(403).json({ success: false, message: 'Host not allowed' });
    }

    const upstreamHeaders = { ...REQUEST_HEADERS };
    if (req.headers.range) {
      upstreamHeaders.Range = req.headers.range;
    }

    const upstream = await fetch(parsedUrl.toString(), {
      headers: upstreamHeaders,
      signal: AbortSignal.timeout(25000),
    });

    if (!upstream.ok && upstream.status !== 206) {
      return res.status(upstream.status).end();
    }

    res.status(upstream.status);

    const passthroughHeaders = [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
      'etag',
      'last-modified',
    ];
    for (const h of passthroughHeaders) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');

    if (upstream.body) {
      Readable.fromWeb(upstream.body).pipe(res);
    } else {
      res.end();
    }
  } catch (err) {
    next(err);
  }
}
