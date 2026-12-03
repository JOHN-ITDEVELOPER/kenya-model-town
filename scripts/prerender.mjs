import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const SITE_URL = 'https://kenyamodeltown.co.ke';

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function applyHeadMeta(template, meta) {
  const canonicalUrl = meta.path === '/404' ? `${SITE_URL}/` : `${SITE_URL}${meta.path}`;
  const jsonLdScripts = (meta.jsonLd || [])
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');

  const extraHead =
    meta.path === '/404'
      ? '<meta name="robots" content="noindex" />'
      : jsonLdScripts;

  let out = template;
  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType || 'website')}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  out = out.replace('<!--SEO_HEAD_PLACEHOLDER-->', extraHead);
  return out;
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  const ssrEntryFile = path.join(SSR_DIR, 'entry-prerender.js');
  const { renderRoute, PRERENDER_PATHS } = await import(pathToFileURL(ssrEntryFile).href);

  const pathsToRender = [...PRERENDER_PATHS, '/404'];

  for (const routePath of pathsToRender) {
    const { html, meta } = renderRoute(routePath);
    let pageHtml = applyHeadMeta(template, meta);
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${html}</div>`);

    const outFile =
      routePath === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, `${routePath.slice(1)}.html`);

    fs.writeFileSync(outFile, pageHtml, 'utf-8');
    console.log(`Pre-rendered: ${routePath} -> ${path.relative(ROOT_DIR, outFile)}`);
  }

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
