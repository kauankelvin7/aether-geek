import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { __setSupabaseClientForTests } from '@/lib/supabase';
import { POST } from '@/app/api/muse/media/upload/route';

const API_KEY = 'test-muse-key-123';
const PUBLIC_BASE = 'https://project-ref.supabase.co/storage/v1/object/public/covers';

interface StoredObject {
  contentType: string;
  bytes: ArrayBuffer;
}

/**
 * Mock do cliente Supabase com Storage em memória (bucket `covers`).
 * Implementa só a superfície usada pelo helper de upload:
 * storage.from(bucket).upload(path, body, { contentType, upsert }) e
 * .getPublicUrl(path). Falha de upload simulável via `failUpload`.
 */
function makeMockSupabaseClient(
  objects: Map<string, StoredObject>,
  opts: { failUpload?: boolean } = {},
) {
  const client = {
    storage: {
      from: (bucket: string) => ({
        upload: async (
          path: string,
          body: ArrayBuffer | Uint8Array,
          options?: { contentType?: string; upsert?: boolean },
        ) => {
          expect(bucket).toBe('covers');
          if (opts.failUpload) {
            return { data: null, error: { message: 'simulated storage failure' } };
          }
          const view =
            body instanceof ArrayBuffer ? new Uint8Array(body) : body;
          const copy = new Uint8Array(view.byteLength);
          copy.set(view);
          objects.set(path, { contentType: options?.contentType ?? '', bytes: copy.buffer });
          return { data: { path }, error: null };
        },
        getPublicUrl: (path: string) => ({
          data: { publicUrl: `${PUBLIC_BASE}/${path}` },
        }),
      }),
    },
  };
  return client as unknown as SupabaseClient;
}

function webpFile(name = 'capa.webp', size = 1024): File {
  return new File([new Uint8Array(size)], name, { type: 'image/webp' });
}

function req(file: File | null, slug?: string, key: string | null = API_KEY) {
  const form = new FormData();
  if (file) form.append('file', file);
  if (slug !== undefined) form.append('slug', slug);
  const headers: Record<string, string> = {};
  if (key !== null) headers['x-muse-api-key'] = key;
  return new Request('http://localhost/api/muse/media/upload', {
    method: 'POST',
    headers,
    body: form,
  });
}

let objects: Map<string, StoredObject>;
let prevKey: string | undefined;

beforeEach(() => {
  prevKey = process.env.MUSE_API_KEY;
  process.env.MUSE_API_KEY = API_KEY;
  objects = new Map();
  __setSupabaseClientForTests(makeMockSupabaseClient(objects));
});

afterEach(() => {
  if (prevKey === undefined) delete process.env.MUSE_API_KEY;
  else process.env.MUSE_API_KEY = prevKey;
  __setSupabaseClientForTests(null);
  vi.restoreAllMocks();
});

describe('POST /api/muse/media/upload (Supabase Storage)', () => {
  it('upload com slug → 201 com a URL pública do Storage', async () => {
    const res = await POST(req(webpFile(), 'materia-teste'));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.src).toBe(`${PUBLIC_BASE}/materia-teste.webp`);
    const stored = objects.get('materia-teste.webp');
    expect(stored).toBeDefined();
    expect(stored?.contentType).toBe('image/webp');
    expect(stored?.bytes.byteLength).toBe(1024);
  });

  it('reenvio do mesmo slug sobrescreve (upsert) sem duplicar', async () => {
    await POST(req(webpFile('capa.webp', 512), 'materia-teste'));
    const res = await POST(req(webpFile('capa.webp', 2048), 'materia-teste'));
    expect(res.status).toBe(201);
    expect(objects.size).toBe(1);
    expect(objects.get('materia-teste.webp')?.bytes.byteLength).toBe(2048);
  });

  it('upload sem slug → 201 com nome único seguro', async () => {
    const res = await POST(req(webpFile()));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.src).toMatch(new RegExp(`^${PUBLIC_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/upload-[a-z0-9]+-[0-9a-f]+\\.webp$`));
    expect(objects.size).toBe(1);
    const [path] = [...objects.keys()];
    expect(path).toMatch(/^upload-[a-z0-9]+-[0-9a-f]+\.webp$/);
  });

  it('aceita JPEG e PNG com a extensão correspondente', async () => {
    const jpg = new File([new Uint8Array(10)], 'foto.jpg', { type: 'image/jpeg' });
    const resJpg = await POST(req(jpg, 'foto-jpeg'));
    expect(resJpg.status).toBe(201);
    expect((await resJpg.json()).src).toBe(`${PUBLIC_BASE}/foto-jpeg.jpg`);

    const png = new File([new Uint8Array(10)], 'foto.png', { type: 'image/png' });
    const resPng = await POST(req(png, 'foto-png'));
    expect(resPng.status).toBe(201);
    expect((await resPng.json()).src).toBe(`${PUBLIC_BASE}/foto-png.png`);
  });

  it('tipo não aceito → 415', async () => {
    const gif = new File([new Uint8Array(10)], 'anim.gif', { type: 'image/gif' });
    const res = await POST(req(gif, 'anim-gif'));
    expect(res.status).toBe(415);
    expect(objects.size).toBe(0);
  });

  it('acima de 2 MB → 413', async () => {
    const big = webpFile('grande.webp', 2 * 1024 * 1024 + 1);
    const res = await POST(req(big, 'capa-grande'));
    expect(res.status).toBe(413);
    expect(objects.size).toBe(0);
  });

  it('sem file → 400', async () => {
    const res = await POST(req(null, 'sem-arquivo'));
    expect(res.status).toBe(400);
    expect(objects.size).toBe(0);
  });

  it('slug inválido → 400', async () => {
    const res = await POST(req(webpFile(), 'Slug Com Espaço'));
    expect(res.status).toBe(400);
    expect(objects.size).toBe(0);
  });

  it('sem chave → 401; chave errada → 401', async () => {
    const noKey = await POST(req(webpFile(), 'materia-teste', null));
    expect(noKey.status).toBe(401);
    const wrongKey = await POST(req(webpFile(), 'materia-teste', 'chave-errada'));
    expect(wrongKey.status).toBe(401);
    expect(objects.size).toBe(0);
  });

  it('500 quando MUSE_API_KEY não está configurada no servidor', async () => {
    delete process.env.MUSE_API_KEY;
    const res = await POST(req(webpFile(), 'materia-teste'));
    expect(res.status).toBe(500);
    expect(objects.size).toBe(0);
  });

  it('falha do Storage → 500 genérico, sem vazar o detalhe', async () => {
    __setSupabaseClientForTests(
      makeMockSupabaseClient(objects, { failUpload: true }),
    );
    const res = await POST(req(webpFile(), 'materia-teste'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toMatch(/Falha ao gravar a imagem/);
    expect(JSON.stringify(body)).not.toContain('simulated storage failure');
    expect(objects.size).toBe(0);
  });
});
