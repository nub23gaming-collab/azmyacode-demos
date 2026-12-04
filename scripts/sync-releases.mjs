import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function getTodayJakarta() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
}

function normalizeTokens(str) {
  return new Set(
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !new Set(['the', 'and', 'for', 'with', 'pure', 'zero', 'css', 'python']).has(w))
  );
}

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchYoutubeVideos(handle = '@azmyacode') {
  try {
    const channelRes = await fetch(`https://www.youtube.com/${handle}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!channelRes.ok) return [];
    const html = await channelRes.text();
    const idMatch =
      /"externalId":"(UC[a-zA-Z0-9_-]{22})"/.exec(html) ||
      /channel_id=(UC[a-zA-Z0-9_-]{22})/.exec(html);
    if (!idMatch) return [];

    const rssRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${idMatch[1]}`);
    if (!rssRes.ok) return [];
    const xml = await rssRes.text();

    const entries = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let m;
    while ((m = entryRegex.exec(xml)) !== null) {
      const block = m[1];
      const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(block);
      const linkMatch = /<link[^>]+href="([^"]+)"/.exec(block);
      const pubMatch = /<published>([^<]+)<\/published>/.exec(block);
      if (titleMatch && linkMatch) {
        entries.push({
          title: decodeXml(titleMatch[1].trim()),
          url: linkMatch[1].trim(),
          published: pubMatch ? pubMatch[1].trim() : '',
        });
      }
    }
    return entries;
  } catch (err) {
    console.warn('[SYNC] Skipping YouTube RSS fetch:', err.message);
    return [];
  }
}

function matchVideoToDemo(demo, videos) {
  if (demo.youtubeUrl) return demo.youtubeUrl;
  const demoTokens = normalizeTokens(`${demo.title} ${demo.demoSlug.replace(/-/g, ' ')}`);
  let bestUrl = null;
  let bestScore = 0;
  for (const v of videos) {
    const vTokens = normalizeTokens(v.title);
    let overlap = 0;
    for (const t of demoTokens) {
      if (vTokens.has(t)) overlap++;
    }
    const ratio = demoTokens.size > 0 ? overlap / demoTokens.size : 0;
    if (overlap >= 3 && ratio >= 0.55 && ratio > bestScore) {
      bestScore = ratio;
      bestUrl = v.url;
    }
  }
  return bestUrl;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderReadme(released, allDemos, github, categories) {
  const upcomingCount = Math.max(0, allDemos.length - released.length);
  const lines = [
    '# AzmyaCode — Creative Coding & Design Engineering Demos',
    '',
    'Clean, standalone source code for YouTube Shorts & Weekly Coding Compilations.',
    '',
    `- **Live Demo Gallery (GitHub Pages):** ${github.pagesUrl}/`,
    '- **YouTube Channel:** [@azmyacode](https://www.youtube.com/@azmyacode?sub_confirmation=1)',
    `- **Released Demos:** ${released.length}${upcomingCount > 0 ? ` (${upcomingCount} scheduled)` : ''}`,
    '',
    '---',
    '',
  ];
  for (const cat of categories) {
    const catItems = released.filter((i) => i.category === cat.id);
    if (catItems.length === 0) continue;
    lines.push(`## ${cat.label}`, '', cat.description, '');
    lines.push('| Demo | Files | Links |', '| :--- | :--- | :--- |');
    for (const item of catItems) {
      const rel = `${item.category}/${item.demoSlug}`;
      const filesStr = item.files.map((f) => `\`${f}\``).join(', ');
      const linkParts = [];
      if (item.hasWebDemo) linkParts.push(`[Live Demo](${github.pagesUrl}/${rel}/)`);
      linkParts.push(`[Code](./${rel})`);
      if (item.youtubeUrl) linkParts.push(`[Watch](${item.youtubeUrl})`);
      lines.push(`| **${item.title}** | ${filesStr} | ${linkParts.join(' · ')} |`);
    }
    lines.push('');
  }
  lines.push('---', '', '## License', '', 'MIT — feel free to use, remix, and learn from these experiments.', '');
  return lines.join('\n');
}

async function main() {
  const manifestPath = path.join(ROOT, 'demos.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const today = getTodayJakarta();
  const videos = await fetchYoutubeVideos('@azmyacode');
  console.log(`[SYNC] Date (WIB): ${today} | YouTube RSS entries: ${videos.length}`);

  for (const demo of manifest.demos) {
    const matched = matchVideoToDemo(demo, videos);
    if (matched) demo.youtubeUrl = matched;
    demo.released = Boolean(demo.youtubeUrl) || !demo.publishDate || demo.publishDate <= today;
  }

  const released = manifest.demos.filter((d) => d.released);
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  await writeFile(
    path.join(ROOT, 'README.md'),
    renderReadme(released, manifest.demos, manifest.github, manifest.categories),
    'utf8'
  );

  // Update embedded DEMOS array inside index.html
  const indexPath = path.join(ROOT, 'index.html');
  const indexHtml = await readFile(indexPath, 'utf8');
  const cardsJson = JSON.stringify(
    released.map((i) => ({
      title: i.title,
      description: i.description,
      category: i.category,
      demoSlug: i.demoSlug,
      files: i.files,
      hasWebDemo: i.hasWebDemo,
      youtubeUrl: i.youtubeUrl || null,
      livePath: i.hasWebDemo ? `./${i.category}/${i.demoSlug}/` : null,
      codeUrl: `${manifest.github.repoUrl}/tree/${manifest.github.branch}/${i.category}/${i.demoSlug}`,
    })),
    null,
    2
  );
  const updatedHtml = indexHtml.replace(
    /const DEMOS = [\s\S]*?\n    const grid =/,
    `const DEMOS = ${cardsJson};\n    const grid =`
  );
  await writeFile(indexPath, updatedHtml, 'utf8');
  console.log(`[SYNC] Released: ${released.length}/${manifest.demos.length} demo(s).`);
}

main().catch((err) => {
  console.error('[SYNC ERROR]', err);
  process.exit(1);
});
