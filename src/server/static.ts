import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";
import type { Context } from "hono";

/* Serves the built web app (dist/). Anything that isn't a file falls back to index.html so the React router can handle it,
   but a missing file with an extension (e.g. a stale /assets/x.js) is a real 404, never HTML pretending to be JavaScript. */

const ROOT = path.resolve(process.cwd(), "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".mp4": "video/mp4", ".vtt": "text/vtt; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".map": "application/json",
};

async function readIfFile(file: string): Promise<Buffer | null> {
  try {
    const s = await stat(file);
    return s.isFile() ? await readFile(file) : null;
  } catch {
    return null;
  }
}

/** Videos are streamed and answer Range requests (what lets a browser seek, and what Safari insists on); everything else is read whole. */
async function serveVideo(c: Context, file: string, ext: string): Promise<Response | null> {
  let size: number;
  try {
    const s = await stat(file);
    if (!s.isFile()) return null;
    size = s.size;
  } catch {
    return null;
  }
  const headers: Record<string, string> = { "Content-Type": TYPES[ext]!, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=3600" };
  const m = /^bytes=([0-9]*)-([0-9]*)$/.exec(c.req.header("range") ?? "");
  let start = 0, end = size - 1, status: 200 | 206 = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
    else { start = Math.max(0, size - Number(m[2])); } // "bytes=-500" = the last 500 bytes
    if (start > end || start >= size) return c.body(null, 416, { ...headers, "Content-Range": `bytes */${size}` });
    status = 206;
    headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }
  headers["Content-Length"] = String(end - start + 1);
  return c.body(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, status, headers);
}

export async function serveWeb(c: Context) {
  let rel = "";
  try {
    rel = decodeURIComponent(new URL(c.req.url).pathname).replace(/^\/+/, "");
  } catch {
    return c.text("Bad request", 400);
  }
  const file = path.join(ROOT, rel);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return c.text("Not found", 404); // path traversal guard

  const ext = path.extname(file).toLowerCase();
  if (ext === ".mp4" && rel) {
    const v = await serveVideo(c, file, ext);
    if (v) return v;
    return c.text("Not found", 404);
  }
  const direct = rel ? await readIfFile(file) : null;
  if (direct) {
    const headers: Record<string, string> = { "Content-Type": TYPES[ext] ?? "application/octet-stream" };
    // Vite fingerprints everything under /assets, so it can be cached for a year; everything else is revalidated.
    headers["Cache-Control"] = rel.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache";
    return c.body(new Uint8Array(direct), 200, headers);
  }
  if (ext) return c.text("Not found", 404);

  const index = await readIfFile(path.join(ROOT, "index.html"));
  if (!index) return c.text("The web app hasn't been built yet. Run `npm run build`.", 503);
  return c.body(new Uint8Array(index), 200, { "Content-Type": TYPES[".html"], "Cache-Control": "no-cache" });
}
