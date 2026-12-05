import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireMuseKey } from '@/lib/muse-auth';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'images', 'posts');
const ALLOWED = new Map([
  ['image/webp', '.webp'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
]);

/**
 * POST /api/muse/media/upload — multipart com campo "file" e "slug".
 * Salva a mídia local em public/images/posts/. A conversão para WebP 16:9
 * é feita pelo muse-cli (optimize-image) antes do upload, por política.
 */
export async function POST(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  const slug = form?.get('slug');
  if (!(file instanceof File) || typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Envie "file" (imagem) e "slug" válido.' }, { status: 400 });
  }
  const ext = ALLOWED.get(file.type);
  if (!ext) {
    return NextResponse.json({ error: 'Formato não aceito. Use WebP, JPEG ou PNG.' }, { status: 415 });
  }
  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: 'Imagem acima de 2 MB. Otimize com o muse-cli antes.' }, { status: 413 });
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const filename = `${slug}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
  return NextResponse.json({ ok: true, src: `/images/posts/${filename}` }, { status: 201 });
}
