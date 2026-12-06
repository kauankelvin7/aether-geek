#!/usr/bin/env node
/**
 * muse-cli — ferramenta de gerenciamento editorial do Éter Geek para o Atlas (Muse).
 *
 * Uso:
 *   node scripts/muse-cli.mjs list [--status published]
 *   node scripts/muse-cli.mjs create-draft --slug meu-post --title "Título" --category Games
 *   node scripts/muse-cli.mjs edit --slug meu-post --field subtitle --value "Novo subtítulo"
 *   node scripts/muse-cli.mjs review [--slug meu-post]
 *   node scripts/muse-cli.mjs publish --slug meu-post
 *   node scripts/muse-cli.mjs archive --slug meu-post
 *   node scripts/muse-cli.mjs optimize-image --input capa.jpg --slug meu-post
 *
 * Regras completas em MUSE_RULES.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const IMAGES_DIR = path.join(ROOT, 'public', 'images', 'posts');

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function postFile(slug) {
  return path.join(POSTS_DIR, `${slug}.json`);
}
function readPost(slug) {
  const f = postFile(slug);
  if (!fs.existsSync(f)) throw new Error(`Post não encontrado: ${slug}`);
  return JSON.parse(fs.readFileSync(f, 'utf-8'));
}
function writePost(post) {
  fs.writeFileSync(postFile(post.slug), JSON.stringify(post, null, 2) + '\n');
}
function allPosts() {
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(POSTS_DIR, f), 'utf-8')));
}

const cmd = process.argv[2];

try {
  if (cmd === 'list') {
    const status = arg('status');
    const posts = allPosts().filter((p) => !status || p.status === status);
    posts.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
    for (const p of posts) {
      console.log(`${p.status.padEnd(9)} ${p.publishedAt.slice(0, 10)} ${p.slug} — ${p.title}`);
    }
    console.log(`\n${posts.length} post(s).`);
  } else if (cmd === 'create-draft') {
    const slug = arg('slug');
    const title = arg('title');
    if (!slug || !title) throw new Error('Obrigatório: --slug e --title.');
    if (fs.existsSync(postFile(slug))) throw new Error(`Já existe um post com o slug ${slug}.`);
    const now = new Date().toISOString();
    writePost({
      id: slug,
      slug,
      title,
      subtitle: 'Subtítulo provisório — edite antes de publicar (mínimo de 20 caracteres).',
      category: arg('category') || 'Games',
      editorias: ['games'],
      tags: [],
      author: 'Atlas',
      publishedAt: now,
      updatedAt: now,
      readTimeMinutes: 5,
      cover: {
        src: `/images/posts/${slug}.webp`,
        alt: 'Descreva a imagem de capa aqui (obrigatório, mínimo de 10 caracteres).',
        caption: 'Legenda editorial da capa (obrigatória).',
        credit: 'Fonte / Divulgação',
      },
      isHero: false,
      isTrending: false,
      isFeaturedReview: false,
      status: 'draft',
      sources: [{ name: 'Fonte primária oficial', url: 'https://example.com' }],
      contentHtml: '<p>Primeiro parágrafo do rascunho. Substitua por o texto completo da matéria, com subtítulos em h2 e pelo menos 200 caracteres de conteúdo real antes de publicar neste portal editorial.</p>',
    });
    console.log(`Rascunho criado: content/posts/${slug}.json`);
  } else if (cmd === 'edit') {
    const slug = arg('slug');
    const field = arg('field');
    const value = arg('value');
    if (!slug || !field || value === undefined) throw new Error('Obrigatório: --slug, --field e --value.');
    const post = readPost(slug);
    let parsed = value;
    try { parsed = JSON.parse(value); } catch { /* mantém string */ }
    post[field] = parsed;
    post.updatedAt = new Date().toISOString();
    writePost(post);
    console.log(`Campo ${field} atualizado em ${slug}. Rode "review" para validar.`);
  } else if (cmd === 'review') {
    const only = arg('slug');
    const posts = only ? [readPost(only)] : allPosts();
    let failures = 0;
    for (const p of posts) {
      const problems = [];
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) problems.push('slug fora do padrão kebab-case');
      if (!p.title || p.title.length < 10) problems.push('título curto demais');
      if (!p.subtitle || p.subtitle.length < 20) problems.push('subtítulo curto demais');
      if (!p.cover?.alt || p.cover.alt.length < 10) problems.push('alt da capa ausente/curto');
      if (!p.cover?.src?.endsWith('.webp')) problems.push('capa deve ser WebP');
      // Capas vivem no Storage do Supabase (migração 06/12/2026): URL remota do
      // host do projeto é válida; caminho local precisa existir em public/.
      const coverSrc = p.cover?.src || '';
      const supabaseHost = (() => {
        try {
          return new URL(process.env.SUPABASE_URL || 'https://udnjgnuwnzvrgwjfsaej.supabase.co').hostname;
        } catch {
          return 'udnjgnuwnzvrgwjfsaej.supabase.co';
        }
      })();
      if (coverSrc.startsWith('https://')) {
        let host = '';
        try {
          host = new URL(coverSrc).hostname;
        } catch {
          host = '';
        }
        if (host !== supabaseHost) problems.push(`capa remota fora do Storage do projeto: ${coverSrc}`);
      } else {
        const coverFile = path.join(ROOT, 'public', coverSrc);
        if (!fs.existsSync(coverFile)) problems.push(`capa não existe em public${coverSrc}`);
      }
      if (!Array.isArray(p.sources) || p.sources.length === 0) problems.push('sem fontes primárias');
      for (const s of p.sources || []) {
        if (!/^https:\/\//.test(s.url)) problems.push(`fonte sem https: ${s.url}`);
      }
      if (!p.contentHtml || p.contentHtml.length < 200) problems.push('conteúdo curto demais');
      if (/<img[^>]+src="http/i.test(p.contentHtml || '')) problems.push('hotlink de imagem no conteúdo (proibido)');
      if (p.review) {
        if (typeof p.review.score !== 'number' || p.review.score < 0 || p.review.score > 10) problems.push('nota da review fora de 0–10');
        if (!p.review.pros?.length || !p.review.cons?.length) problems.push('review sem prós/contras');
      }
      if (problems.length) {
        failures++;
        console.log(`✗ ${p.slug}: ${problems.join('; ')}`);
      } else {
        console.log(`✓ ${p.slug} (${p.status})`);
      }
    }
    if (failures) process.exitCode = 1;
    else console.log('\nRevisão limpa: schema, fontes, links e imagens OK.');
  } else if (cmd === 'publish' || cmd === 'archive') {
    const slug = arg('slug');
    if (!slug) throw new Error('Obrigatório: --slug.');
    const post = readPost(slug);
    post.status = cmd === 'publish' ? 'published' : 'archived';
    post.updatedAt = new Date().toISOString();
    writePost(post);
    console.log(`${slug} agora está ${post.status}.`);
  } else if (cmd === 'optimize-image') {
    const input = arg('input');
    const slug = arg('slug');
    if (!input || !slug) throw new Error('Obrigatório: --input <arquivo> e --slug <slug>.');
    const out = path.join(IMAGES_DIR, `${slug}.webp`);
    const py = [
      'from PIL import Image',
      'import sys',
      'src, dst = sys.argv[1], sys.argv[2]',
      'im = Image.open(src).convert("RGB")',
      '# Recorte central 16:9',
      'target = 16 / 9',
      'w, h = im.size',
      'ratio = w / h',
      'if ratio > target:',
      '    nw = int(h * target); x = (w - nw) // 2; im = im.crop((x, 0, x + nw, h))',
      'else:',
      '    nh = int(w / target); y = (h - nh) // 2; im = im.crop((0, y, w, y + nh))',
      'if im.width > 1280: im = im.resize((1280, 720), Image.LANCZOS)',
      'im.save(dst, "WEBP", quality=82)',
      'print(f"OK {dst} {im.size}")',
    ].join('\n');
    execFileSync('python3', ['-c', py, path.resolve(input), out], { stdio: 'inherit' });
  } else {
    console.log('Comandos: list | create-draft | edit | review | publish | archive | optimize-image');
    process.exitCode = cmd ? 1 : 0;
  }
} catch (err) {
  console.error(`Erro: ${err.message}`);
  process.exit(1);
}
