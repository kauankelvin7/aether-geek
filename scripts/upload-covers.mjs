#!/usr/bin/env node
/**
 * upload-covers.mjs — Éter Geek
 *
 * Sobe as 29 capas de public/images/posts/ para o bucket `covers` do
 * Supabase Storage, mantendo OS MESMOS nomes de arquivo, com
 * Content-Type image/webp e upsert (re-executar não duplica nada).
 * Ao final, lista os objetos do bucket e confere se os 29 nomes estão lá.
 *
 * Uso:
 *   SUPABASE_URL=https://<project-ref>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=<service_role key> \
 *   node scripts/upload-covers.mjs
 *
 * Pré-requisito: bucket `covers` criado (supabase/migrations/0002_storage.sql).
 *
 * O script NÃO roda sem as duas envs: falha com mensagem clara e exit 1.
 * Nenhuma credencial é impressa no log. Sem dependências (fetch puro, Node 18+).
 */

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BUCKET = "covers";
const EXPECTED_COUNT = 29;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COVERS_DIR = path.resolve(__dirname, "..", "public", "images", "posts");

function fail(message) {
  console.error(`ERRO: ${message}`);
  process.exit(1);
}

const SUPABASE_URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

if (!SUPABASE_URL || !SERVICE_KEY) {
  fail(
    "Faltam variáveis de ambiente. Defina SUPABASE_URL e " +
      "SUPABASE_SERVICE_ROLE_KEY antes de rodar.\n" +
      "Exemplo:\n" +
      "  SUPABASE_URL=https://<project-ref>.supabase.co \\\n" +
      "  SUPABASE_SERVICE_ROLE_KEY=<service_role key> \\\n" +
      "  node scripts/upload-covers.mjs\n" +
      "A service key vive só em variável de ambiente — nunca cole a chave no código ou em arquivos."
  );
}
if (!SUPABASE_URL.startsWith("https://")) {
  fail("SUPABASE_URL deve começar com https:// (ex.: https://<project-ref>.supabase.co).");
}

const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
};

async function uploadOne(filename) {
  const filePath = path.join(COVERS_DIR, filename);
  const body = await readFile(filePath);
  const res = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeURIComponent(filename)}`,
    {
      method: "POST",
      headers: { ...headers, "Content-Type": "image/webp", "x-upsert": "true" },
      body,
    }
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`upload de ${filename} falhou (HTTP ${res.status})${detail ? `: ${detail}` : ""}`);
  }
  return res;
}

async function listObjects() {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${BUCKET}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ limit: 100, offset: 0, search: "" }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`listagem do bucket falhou (HTTP ${res.status})${detail ? `: ${detail}` : ""}`);
  }
  const data = await res.json();
  return data.map((obj) => obj.name);
}

async function main() {
  const files = (await readdir(COVERS_DIR))
    .filter((f) => f.toLowerCase().endsWith(".webp"))
    .sort();
  if (files.length !== EXPECTED_COUNT) {
    fail(
      `Esperava ${EXPECTED_COUNT} capas em public/images/posts/, encontrei ${files.length}. ` +
        "Confira se o clone está completo antes de subir."
    );
  }

  console.log(`Bucket: ${BUCKET} — subindo ${files.length} capas (upsert, image/webp)...`);
  let ok = 0;
  for (const file of files) {
    await uploadOne(file);
    ok += 1;
    console.log(`  [${ok}/${files.length}] ${file}`);
  }

  console.log("Upload concluído. Verificando objetos no bucket...");
  const remote = await listObjects();
  const missing = files.filter((f) => !remote.includes(f));
  const extra = remote.filter((f) => !files.includes(f));

  console.log(`  Objetos no bucket: ${remote.length}`);
  if (extra.length > 0) {
    console.log(`  Aviso: objetos no bucket fora do lote local: ${extra.join(", ")}`);
  }
  if (missing.length > 0) {
    fail(`Verificação falhou: faltam ${missing.length} capa(s) no bucket: ${missing.join(", ")}`);
  }
  if (remote.length !== EXPECTED_COUNT) {
    fail(
      `Verificação falhou: bucket tem ${remote.length} objetos, esperado ${EXPECTED_COUNT}. ` +
        "Confira objetos extras listados acima."
    );
  }

  console.log(`OK: ${EXPECTED_COUNT}/${EXPECTED_COUNT} capas no bucket \`${BUCKET}\` com os nomes conferidos.`);
  console.log("Próximo passo: aplicar supabase/migrations/0003_cover_storage_urls.sql");
  console.log("(com <SUPABASE_URL> substituído pelo SUPABASE_URL real).");
}

main().catch((err) => fail(err.message ?? String(err)));
