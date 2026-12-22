import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(os.tmpdir(), 'ty-seating-chart-build');

function extractInlineHashes(html, tagName) {
  const regex = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  const hashes = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const content = match[2] || '';
    if (tagName === 'script' && (/\bsrc\s*=/i.test(attrs) || /\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs))) continue;
    if (content.length > 0) {
      const digest = crypto.createHash('sha256').update(content, 'utf8').digest('base64');
      hashes.push(`'sha256-${digest}'`);
    }
  }
  return hashes;
}

function buildSecurityHeaders(scriptHashes, styleHashes) {
  const scriptSrc = ["'self'", ...scriptHashes, 'https://static.cloudflareinsights.com'].join(' ');
  const styleSrc = ["'self'", ...styleHashes].join(' ');

  return {
    'Content-Security-Policy': [
      "default-src 'none'",
      `script-src ${scriptSrc}`,
      `style-src ${styleSrc}`,
      "img-src 'self' data: https://data.jsdelivr.com",
      "font-src 'self' https://gcore.jsdelivr.net https://raw.githack.com https://rawcdn.githack.com",
      "connect-src 'self' https://cloudflareinsights.com https://static.cloudflareinsights.com https://gcore.jsdelivr.net https://raw.githack.com https://rawcdn.githack.com",
      "worker-src 'self'",
      "manifest-src 'self'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      'upgrade-insecure-requests'
    ].join('; '),
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
  };
}

function formatCloudflareHeaders(headers) {
  const lines = ['/*'];
  for (const [key, value] of Object.entries(headers)) {
    lines.push(`  ${key}: ${value}`);
  }
  lines.push('  Cache-Control: public, max-age=86400');
  lines.push('');
  lines.push('/sw.js');
  lines.push('  ! Cache-Control');
  lines.push('  Cache-Control: no-cache');
  lines.push('');
  return lines.join('\n');
}

function collectAllInlineHashes(rootDir) {
  const htmlFiles = ['index.html', 'terms.html', 'privacy.html'];
  const scriptHashes = new Set();
  const styleHashes = new Set();
  for (const file of htmlFiles) {
    const filePath = path.join(rootDir, file);
    if (!fs.existsSync(filePath)) continue;
    const html = fs.readFileSync(filePath, 'utf8');
    for (const h of extractInlineHashes(html, 'script')) scriptHashes.add(h);
    for (const h of extractInlineHashes(html, 'style')) styleHashes.add(h);
  }
  return {
    scriptHashes: [...scriptHashes],
    styleHashes: [...styleHashes]
  };
}

function observatoryHeadersPlugin() {
  const rootStaticFiles = new Map([
    ['/favicon.ico', { file: 'favicon.ico', mime: 'image/x-icon' }],
    ['/seatingchart.png', { file: 'seatingchart.png', mime: 'image/png' }],
    ['/sw.js', { file: 'sw.js', mime: 'application/javascript; charset=utf-8' }],
    ['/terms', { file: 'terms.html', mime: 'text/html; charset=utf-8' }],
    ['/terms.html', { file: 'terms.html', mime: 'text/html; charset=utf-8' }],
    ['/privacy', { file: 'privacy.html', mime: 'text/html; charset=utf-8' }],
    ['/privacy.html', { file: 'privacy.html', mime: 'text/html; charset=utf-8' }],
    ['/robots.txt', { file: 'robots.txt', mime: 'text/plain; charset=utf-8' }],
    ['/sitemap.xml', { file: 'sitemap.xml', mime: 'application/xml; charset=utf-8' }]
  ]);

  function serveRootStaticFile(req, res, next) {
    const urlPath = (req.url || '').split('?')[0];
    const entry = rootStaticFiles.get(urlPath);
    if (!entry) return next();
    const filePath = path.join(__dirname, entry.file);
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', entry.mime);
      fs.createReadStream(filePath).pipe(res);
      return;
    }
    next();
  }

  return {
    name: 'observatory-csp-headers',
    transformIndexHtml(html, ctx) {
      if (ctx.server) {
        return html.replace(
          /\s*<!--\s*Cloudflare Web Analytics\s*-->[\s\S]*?<!--\s*End Cloudflare Web Analytics\s*-->\s*/i,
          '\n'
        );
      }
      return html;
    },
    configureServer(server) {
      server.middlewares.use(serveRootStaticFile);
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const builtHtmlPath = path.join(__dirname, 'index.html');
        if (fs.existsSync(builtHtmlPath)) {
          const { scriptHashes, styleHashes } = collectAllInlineHashes(__dirname);
          const headers = buildSecurityHeaders(scriptHashes, styleHashes);
          for (const [key, value] of Object.entries(headers)) {
            res.setHeader(key, value);
          }
        }
        serveRootStaticFile(req, res, next);
      });
    },
    closeBundle() {
      const builtHtmlPath = path.join(distDir, 'index.html');
      const targetHtmlPath = path.join(__dirname, 'index.html');
      if (!fs.existsSync(builtHtmlPath)) return;
      fs.copyFileSync(builtHtmlPath, targetHtmlPath);
      fs.rmSync(distDir, { recursive: true, force: true });
      const { scriptHashes, styleHashes } = collectAllInlineHashes(__dirname);
      const headers = buildSecurityHeaders(scriptHashes, styleHashes);
      fs.writeFileSync(path.join(__dirname, '_headers'), formatCloudflareHeaders(headers), 'utf8');
    }
  };
}

function getAppVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'));
    if (pkg.version) return String(pkg.version);
  } catch {}
  return '1.0.0';
}

function getLastCommitDate() {
  return new Date().toISOString();
}

export default defineConfig({
  root: 'src',
  publicDir: false,
  define: {
    __APP_VERSION__: JSON.stringify(getAppVersion()),
    __APP_BUILD_DATE__: JSON.stringify(getLastCommitDate())
  },
  plugins: [vue(), viteSingleFile(), observatoryHeadersPlugin()],
  build: {
    outDir: distDir,
    emptyOutDir: true
  }
});
