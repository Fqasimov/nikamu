/**
 * Serves dist/ with nothing but Node: npm run build && npm start (PORT, default 3000).
 * Answers byte ranges, without which iPhones will not play the film.
 */
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'
import { pipeline } from 'node:stream'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('dist', import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
}

createServer(async (req, res) => {
  const fail = (code) => res.writeHead(code).end()
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405)
  let path
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    return fail(400)
  }
  if (path.includes('\0')) return fail(400)
  const file = join(ROOT, normalize(path.endsWith('/') ? path + 'index.html' : path))
  if (!file.startsWith(ROOT + sep)) return fail(403)
  const info = await stat(file).catch(() => null)
  if (!info?.isFile()) return fail(404)

  const headers = {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    // Built files carry a hash in their name; the rest is checked again after an hour.
    'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : file.endsWith('.html') ? 'no-cache' : 'public, max-age=3600',
  }
  let start = 0
  let end = info.size - 1
  let code = 200
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1])
      if (range[2]) end = Math.min(end, Number(range[2]))
    } else start = Math.max(0, info.size - Number(range[2]))
    if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end()
    code = 206
    headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`
  }
  headers['Content-Length'] = Math.max(0, end - start + 1)
  res.writeHead(code, headers)
  if (req.method === 'HEAD' || !info.size) return res.end()
  pipeline(createReadStream(file, { start, end }), res, () => {})
}).listen(PORT, () => console.log(`nika mu on http://localhost:${PORT}`))
