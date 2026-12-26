const http = require('http'), fs = require('fs'), path = require('path');
const { Readable } = require('stream');
const UA = { 'User-Agent': 'Mozilla/5.0' };
const API = 'https://www.mediafire.com/api/1.5/';
const TYPES = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', gif:'image/gif', webp:'image/webp',
  mp4:'video/mp4', webm:'video/webm', mp3:'audio/mpeg', wav:'audio/wav', ogg:'audio/ogg', m4a:'audio/mp4',
  pdf:'application/pdf', txt:'text/plain; charset=utf-8', md:'text/plain; charset=utf-8',
  json:'text/plain; charset=utf-8', csv:'text/plain; charset=utf-8' };

async function api(p) {
  const r = await fetch(API + p + '&response_format=json', { headers: UA });
  const d = (await r.json()).response;
  if (d.result !== 'Success') throw new Error(d.message || 'Link tidak ditemukan');
  return d;
}
const info = async key => (await api('file/get_info.php?quick_key=' + key)).file_info;

async function directLink(key) {
  const html = await (await fetch(`https://www.mediafire.com/file/${key}/file`, { headers: UA })).text();
  const scrambled = html.match(/data-scrambled-url="([^"]+)"/);
  const url = scrambled ? Buffer.from(scrambled[1], 'base64').toString()
    : (html.match(/href="(https:\/\/download[^"]+)"/) || [])[1];
  if (!url || !new URL(url).hostname.endsWith('.mediafire.com'))
    throw new Error('Link unduhan tidak ditemukan. Buka lewat MediaFire.');
  return url;
}

const json = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    const key = u.searchParams.get('key') || '';
    if (u.pathname.startsWith('/api/')) {
      if (!/^[a-z0-9]{8,32}$/i.test(key)) return json(res, 400, { error: 'Key tidak valid' });
      if (u.pathname === '/api/info') return json(res, 200, await info(key));
      if (u.pathname === '/api/folder') {
        const d = await api(`folder/get_content.php?content_type=files&folder_key=${key}`);
        return json(res, 200, d.folder_content.files || []);
      }
      if (u.pathname === '/api/stream') {
        const file = await info(key);
        const type = TYPES[file.filename.split('.').pop().toLowerCase()];
        const headers = { ...UA };
        if (req.headers.range) headers.Range = req.headers.range;
        const r = await fetch(await directLink(key), { headers });
        if (!r.ok || (r.headers.get('content-type') || '').includes('text/html') && !/\.html?$/i.test(file.filename))
          throw new Error('MediaFire menolak unduhan. Buka lewat MediaFire.');
        const inline = type && !u.searchParams.has('dl');
        const out = {
          'Content-Type': inline ? type : 'application/octet-stream',
          'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
          'X-Content-Type-Options': 'nosniff'
        };
        for (const h of ['content-length', 'content-range', 'accept-ranges'])
          if (r.headers.get(h)) out[h] = r.headers.get(h);
        res.writeHead(r.status, out);
        const body = Readable.fromWeb(r.body);
        body.on('error', () => res.destroy());
        res.on('close', () => body.destroy());
        return body.pipe(res);
      }
      return json(res, 404, { error: 'Tidak ada' });
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(path.join(__dirname, 'public/index.html')));
  } catch (e) {
    if (!res.headersSent) json(res, 502, { error: e.message });
    else res.destroy();
  }
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
