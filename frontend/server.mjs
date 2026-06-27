import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')
const PORT = Number(process.env.PORT) || 8080

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.otf': 'font/otf',
  '.webp': 'image/webp',
}

function resolveFile(requestPath) {
  const safePath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, '')
  const filePath = path.join(DIST, safePath)

  if (!filePath.startsWith(DIST)) {
    return null
  }

  if (existsSync(filePath) && statSync(filePath).isFile()) {
    return filePath
  }

  return path.join(DIST, 'index.html')
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
    const filePath = resolveFile(url.pathname)

    if (!filePath) {
      res.writeHead(403).end('Forbidden')
      return
    }

    const body = await readFile(filePath)
    const ext = path.extname(filePath)

    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream' })
    res.end(body)
  } catch (error) {
    console.error('Request failed:', error)
    res.writeHead(500).end('Internal Server Error')
  }
}).listen(PORT, '0.0.0.0', () => {
  console.log(`Salinlahi frontend listening on http://0.0.0.0:${PORT}`)
})
