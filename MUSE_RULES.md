# MUSE_RULES.md — Como o Atlas (Muse) opera o Aether Geek

Este arquivo é o manual operacional do agente Muse (Atlas) neste repositório. Ele descreve como publicar, editar e revisar matérias com autonomia — sempre com aprovação editorial do Kauan antes de qualquer publicação externa, conforme a regra permanente do projeto.

> **Referência técnica detalhada:** [`MUSE_SPEC.md`](MUSE_SPEC.md) — endpoints completos com exemplos curl/JSON e códigos de erro, comandos do CLI, schema campo a campo com exemplos válidos, fluxos operacionais, segurança/limites e troubleshooting. Este arquivo resume as regras; **em caso de divergência técnica, vale a `MUSE_SPEC.md`**.

## 1. Como o Muse se conecta

### Via repositório (caminho principal)
O conteúdo vive em `content/posts/*.json` neste repositório Git. O fluxo semanal é:

1. Criar/editar o JSON do post (ou usar o CLI abaixo).
2. Otimizar a capa para WebP em `public/images/posts/`.
3. Rodar a revisão (`npm run muse -- review`) e o build (`npm run build`).
4. Commit + push para o GitHub (`kauankelvin7/aether-geek`) — o deploy na Vercel parte do repositório, quando configurado.

### Via API (quando o site está no ar)
Rotas protegidas pelo header `x-muse-api-key` com o valor da variável `MUSE_API_KEY`. Sem a chave, a resposta é `401`.

| Rota | Método | O que faz |
| --- | --- | --- |
| `/api/muse/posts` | GET | Lista todos os posts (slug, título, status, nota) |
| `/api/muse/posts` | POST | Cria um post validado pelo schema Zod |
| `/api/muse/posts` | PATCH | Edita campos de um post (`{ slug, ...campos }`) |
| `/api/muse/media/upload` | POST | Upload de imagem para `public/images/posts/` (multipart: `file` + `slug`) |
| `/api/revalidate` | POST | Invalida o cache ISR (`x-muse-api-key` ou `x-revalidate-secret`) |
| `/api/newsletter` | POST | Assinatura da newsletter (pública, com honeypot) |

### Variáveis de ambiente
Ver `.env.example`: `NEXT_PUBLIC_SITE_URL`, `MUSE_API_KEY`, `REVALIDATE_SECRET`. Nunca commitar valores reais.

### Exemplos

```bash
# Listar posts da semana
curl -s https://aether-geek.vercel.app/api/muse/posts \
  -H "x-muse-api-key: $MUSE_API_KEY"

# Criar rascunho
curl -s -X POST https://aether-geek.vercel.app/api/muse/posts \
  -H "x-muse-api-key: $MUSE_API_KEY" -H "Content-Type: application/json" \
  -d @content/posts/meu-novo-post.json

# Publicar (editar status)
curl -s -X PATCH https://aether-geek.vercel.app/api/muse/posts \
  -H "x-muse-api-key: $MUSE_API_KEY" -H "Content-Type: application/json" \
  -d '{"slug":"meu-novo-post","status":"published"}'

# Revalidar o cache depois de publicar
curl -s -X POST https://aether-geek.vercel.app/api/revalidate \
  -H "x-muse-api-key: $MUSE_API_KEY" -H "Content-Type: application/json" \
  -d '{"paths":["/","/materia/meu-novo-post"]}'
```

### CLI local (`scripts/muse-cli.mjs`)
```bash
npm run muse -- list --status published
npm run muse -- create-draft --slug meu-post --title "Título da matéria" --category Games
npm run muse -- optimize-image --input /tmp/capa.jpg --slug meu-post
npm run muse -- edit --slug meu-post --field subtitle --value "Novo subtítulo"
npm run muse -- review            # valida schema, fontes, links e imagens
npm run muse -- publish --slug meu-post
npm run muse -- archive --slug meu-post
```

## 2. Schema obrigatório das matérias

Arquivo `content/posts/<slug>.json`, validado por Zod em `src/lib/content.ts` — o build quebra se estiver inválido.

| Campo | Regra |
| --- | --- |
| `slug` | kebab-case, único, igual ao nome do arquivo |
| `title` / `subtitle` | título ≥ 10 caracteres; subtítulo ≥ 20 |
| `category` | `Games`, `Cinema & Séries`, `Tech` ou `Reviews` (rótulo original) |
| `editorias` | slugs de navegação: `games`, `cinema`, `series`, `tecnologia`, `reviews` |
| `publishedAt` / `updatedAt` | ISO 8601 com fuso (`2026-12-05T09:00:00-03:00`) |
| `cover.src` | `/images/posts/<slug>.webp` — arquivo precisa existir |
| `cover.alt` | obrigatório, ≥ 10 caracteres, descreve a imagem de verdade |
| `cover.caption` / `cover.credit` | legenda editorial e detentor da imagem, sempre |
| `status` | `draft`, `published` ou `archived` — rascunho nasce `draft` |
| `sources` | ≥ 1 fonte primária, sempre `https://` (`type`: `primary` ou `secondary`, padrão `primary`) |
| `kicker` (opcional) | rótulo curto (2–40 caracteres) exibido acima da manchete em fonte pixel |
| `dateRule` (opcional) | `published` (padrão), `updated` ou `revisited` — transparência de datação |
| `corrections` (opcional) | array `{ date, note }` exibido na matéria e em `/correcoes` |
| `review` (opcional) | `score` 0–10, `subject`, `platform`, `verdict`, `pros[]` e `cons[]` — obrigatório em reviews |
| `blocks` (opcional) | blocos estruturados (`video`, `loop`, `gallery`, `embed`, `table`, `spoiler` etc.) |
| `contentHtml` | HTML editorial (sanitizado por allowlist): `<p>`, `<h2>`, `<blockquote>`; ≥ 200 caracteres |

> **Curadoria da capa (`content/home-layout.json`):** permite definir `editionNumber`, `leadSlug`, `columnSlugs`, `secondarySlugs`, `trendingSlugs`, `featuredReviewSlug` e `tickerSlugs`. Slots vazios usam fallback automático e o servidor garante zero duplicação por ID na mesma capa.

Exemplo mínimo de payload (POST `/api/muse/posts`):

```json
{
  "id": "meu-post",
  "slug": "meu-post",
  "title": "Título da matéria com contexto",
  "subtitle": "Subtítulo que resume o que importa, sem clickbait.",
  "category": "Games",
  "editorias": ["games"],
  "tags": ["exemplo"],
  "author": "Atlas",
  "publishedAt": "2026-12-12T09:00:00-03:00",
  "updatedAt": "2026-12-12T09:00:00-03:00",
  "readTimeMinutes": 6,
  "cover": {
    "src": "/images/posts/meu-post.webp",
    "alt": "Descrição fiel da imagem de capa",
    "caption": "Legenda editorial da capa.",
    "credit": "Estúdio / Divulgação"
  },
  "status": "draft",
  "sources": [{ "name": "Página oficial do jogo", "url": "https://example.com/oficial" }],
  "contentHtml": "<p>Texto da matéria...</p><h2>Seção</h2><p>Mais texto.</p>"
}
```

## 3. Regras de imagem (inegociáveis)

- Formato **WebP**, proporção **16:9**, largura máxima 1280px — use `muse-cli optimize-image`.
- `alt` obrigatório e honesto: descreve a imagem, não repete o título.
- **Zero hotlink**: nada de imagem hospedada fora do site, nem no corpo do texto.
- Crédito sempre visível na legenda da matéria.
- Sem imagem oficial verificada, a matéria usa a arte editorial de fallback — nunca banco de imagens genérico nem imagem gerada para enfeitar.

## 4. Guia de estilo editorial (humanizer-br, adaptado do Leve)

Resumo das regras do `.agent/skills/humanizer-br/SKILL.md` aplicadas ao Aether Geek:

- Português brasileiro natural, frases curtas, vocabulário cotidiano. Direto ao ponto.
- Nada de entusiasmo artificial: fora "incrível", "revolucionário", "poderoso", "mágico" e exclamações em penca.
- Ação e fato primeiro: diga o que aconteceu e por que importa, com número, data e fonte.
- Sem jargão de IA nem metalinguagem ("neste artigo, vamos explorar..."). Entre no assunto.
- Erro se assume sem drama e se corrige com registro.
- Título promete só o que o texto entrega. Clickbait é demissão editorial.

## 5. Política de fontes primárias

- Toda matéria nasce de uma fonte primária: página oficial do estúdio/fabricante/distribuidora, comunicado, documentação ou a obra em si.
- As fontes vão no campo `sources` e aparecem no rodapé da matéria (componente `AttributionBadge`).
- Matéria sem fonte primária verificável não sai do rascunho.
- Curadoria humana + IA: o Atlas pesquisa, organiza e rascunha; a publicação depende de aprovação do Kauan.

## 6. Rotina semanal do Atlas

1. Curadoria do Briefing Geek (sábado) vira pauta.
2. `create-draft` + `optimize-image` para cada matéria aprovada na pauta.
3. Texto no guia de estilo acima, fontes primárias no schema.
4. `review` + `npm run build` + `npm run test:e2e` — tudo verde antes de publicar.
5. `publish`, `revalidate` e registro do que foi ao ar.

## 7. Revisão final antes de publicar (obrigatória)

1. Ler a página renderizada antes de publicar — o texto que o leitor vê é a autoridade, não o rascunho.
2. Nada de tom de anotação interna: nenhum trecho pode soar como lembrete, rascunho ou observação de processo.
3. Nada de ênfase em CAIXA ALTA, exceto a grafia oficial de uma marca.
4. Todo item de lista (prós, contras, destaques) é uma frase editorial completa, com sujeito e contexto — nunca fragmento telegráfico.
5. Links de afiliado conferidos um a um, com a URL exata fornecida pelo dono — nunca trocar por link genérico do perfil nem presumir a URL do produto. Se a matéria precisa de link de afiliado de um produto, pedir a URL exata ao dono antes de publicar.
