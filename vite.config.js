import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const SITE_URL = 'https://thinking.tools';
const OUT_DIR = 'docs';

/** @returns {import('vite').Plugin} */
const siteMetadata = () => ({
  name: 'generate-site-metadata',
  closeBundle() {
    const today = new Date().toISOString().split('T')[0];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

    writeFileSync(resolve(OUT_DIR, 'sitemap.xml'), xml);
    console.log('\x1b[32m✓ sitemap.xml generated\x1b[0m');

    const robotsTxt = `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: Bytespider
Allow: /

User-agent: cohere-ai
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

    writeFileSync(resolve(OUT_DIR, 'robots.txt'), robotsTxt);
    console.log('\x1b[32m✓ robots.txt generated\x1b[0m');

    const llmsTxt = `# thinking.tools

> Open technology that runs anywhere, works for everyone.

thinking.tools is a Prague-based open-source technology company building privacy-first tools and infrastructure. We create software that respects user privacy, sovereignty, and the right to tinker.

## Projects

### unimo (https://unimo.app)

One private search bar and encrypted sync platform across Android, GrapheneOS, Mac, Windows, Linux, and Web (currently in public beta).

- Open apps, find contacts and memos, sync files and clipboard, search the web, and ask private AI from one quiet bar
- End-to-end encrypted on device with post-quantum keys
- Self-hostable and open-source
- No ads, no trackers, no data sold

### unimo-sdk (https://code.nolog.cz/thinking.tools/unimo-sdk-ts)

Browser end-to-end encrypted client SDK (TypeScript, MIT) for the unimo secure platform using ML-KEM-1024, ML-DSA-87, and AES-256-GCM with zero runtime dependencies.

### tainted-love (https://code.nolog.cz/thinking.tools/tainted-love)

Taint-tracking runtime (TypeScript, MIT) for plan-then-execute LLM agents using a dual QuickJS sandbox so untrusted data cannot reach privileged actions. Runs in Node, browsers, and Android WebView.

### s3mini (https://code.nolog.cz/thinking.tools/s3mini)

Minimal, zero-dependency S3-compatible client (TypeScript, MIT) for modern JavaScript and TypeScript across Node and browsers.

## How we work

- **Open source**: The code is public. Anyone can read how our software works, check what it sends, or fork it.
- **Transparent**: No ads, no tracking, and no selling data. When we charge for a service, it is to pay for the servers.
- **Private & secure**: Encrypted on your device under your own keys, so even we cannot read what you keep.

## Careers

We're a small team in Prague tackling hard problems. We're not actively hiring right now, but we're always glad to meet curious minds: careers@thinking.tools.

## Company Details

- **Legal name**: thinking.tools s.r.o.
- **Location**: Korunní 2569/108, 101 00 Prague 10, Vinohrady, Czechia, EU
- **Company ID**: 23956526
- **VAT ID**: CZ23956526
- **Registration**: Prague Municipal Court
- **Contact**: peter@thinking.tools
- **Security / Bug reports**: security@thinking.tools

## Policies

- Privacy policy: https://unimo.app/policies/index.html#privacy-policy
- Terms of service: https://unimo.app/policies/index.html#terms-of-service
- Cookie policy: https://unimo.app/policies/index.html#cookie-policy

## Links

- Website: ${SITE_URL}
- unimo: https://unimo.app
- Source code (code.nolog): https://code.nolog.cz/thinking.tools
- GitHub: https://github.com/thinking-tools
- LinkedIn: https://www.linkedin.com/company/thinking-dot-tools
- Bluesky: https://bsky.app/profile/thinkingtools.bsky.social
- Feedback: https://unimo.fider.io/
- Status: https://thinking-tools.instatus.com
`;

    writeFileSync(resolve(OUT_DIR, 'llms.txt'), llmsTxt);
    console.log('\x1b[32m✓ llms.txt generated\x1b[0m');

    // Keep GitHub Pages custom domain file in sync across clean builds.
    const cnameSrc = resolve('CNAME');
    if (existsSync(cnameSrc)) {
      copyFileSync(cnameSrc, resolve(OUT_DIR, 'CNAME'));
    }

    // Copy PWA manifest icons referenced via relative paths inside site.webmanifest.
    const assetsDir = resolve(OUT_DIR, 'assets');
    mkdirSync(assetsDir, { recursive: true });
    for (const icon of ['web-app-manifest-192x192.png', 'web-app-manifest-512x512.png']) {
      const src = resolve('src/assets/images/favicon', icon);
      if (existsSync(src)) {
        copyFileSync(src, resolve(assetsDir, icon));
      }
    }
  },
});

export default defineConfig({
  plugins: [tailwindcss(), siteMetadata()],
  base: './',
  build: {
    outDir: OUT_DIR,
    cssMinify: true,
    rollupOptions: { input: [resolve('index.html'), resolve('inference.html')] },
  },
});
