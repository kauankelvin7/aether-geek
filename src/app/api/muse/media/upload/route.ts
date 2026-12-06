import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { requireMuseKey } from '@/lib/muse-auth';
import { uploadCoverToStorage } from '@/lib/supabase';

const ALLOWED = new Map([
  ['image/webp', '.webp'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
]);

const MAX_BYTES = 2 * 1024 * 1024;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

/**
 * POST /api/muse/media/upload — multipart com campo "file" e "slug"
 * (opcional). Sobe a mídia para o bucket `covers` do Supabase Storage
 * e devolve a URL pública — o filesystem local do Vercel serverless é
 * efêmero, então nada aqui grava em public/images/posts/. A conversão
 * para WebP 16:9 é feita pelo muse-cli (optimize-image) antes do
 * upload, por política. Reenviar o mesmo slug sobrescreve a capa
 * (upsert), como o fs.writeFileSync fazia.
 */
export async function POST(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  const slug = form?.get('slug');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Envie "file" (imagem).' }, { status: 400 });
  }
  // "slug" é opcional: quando não vem (ou vem vazio), o nome é gerado.
  // Quando vem, precisa ser um slug válido — qualquer outro tipo de
  // valor no campo (ex.: arquivo) é 400.
  let slugValue: string | undefined;
  if (typeof slug === 'string') slugValue = slug;
  else if (slug !== undefined && slug !== null) {
    return NextResponse.json({ error: 'Envie "slug" válido.' }, { status: 400 });
  }
  if (slugValue !== undefined && slugValue !== '' && !SLUG_PATTERN.test(slugValue)) {
    return NextResponse.json({ error: 'Envie "slug" válido.' }, { status: 400 });
  }
  const ext = ALLOWED.get(file.type);
  if (!ext) {
    return NextResponse.json({ error: 'Formato não aceito. Use WebP, JPEG ou PNG.' }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Imagem acima de 2 MB. Otimize com o muse-cli antes.' }, { status: 413 });
  }
  const name =
    slugValue !== undefined && slugValue !== ''
      ? slugValue
      : `upload-${Date.now().toString(36)}-${randomBytes(4).toString('hex')}`;
  const filename = `${name}${ext}`;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const src = await uploadCoverToStorage(filename, buffer, file.type);
    return NextResponse.json({ ok: true, src }, { status: 201 });
  } catch (err) {
    console.error(`[api/muse/media/upload] Falha ao subir ${filename}:`, err);
    return NextResponse.json(
      { error: 'Falha ao gravar a imagem no armazenamento.' },
      { status: 500 },
    );
  }
}
