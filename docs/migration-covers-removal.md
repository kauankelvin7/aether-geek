# Remoção das capas locais após a migração para o Supabase Storage

> NÃO execute nada aqui antes de concluir a migração. Este documento só
> PREPARA a remoção — nenhum arquivo foi apagado.

## Pré-requisitos (todos obrigatórios, nesta ordem)

1. `supabase/migrations/0002_storage.sql` aplicada (bucket `covers` público).
2. `scripts/upload-covers.mjs` executado com sucesso — saída final
   `OK: 29/29 capas no bucket "covers"`.
3. `supabase/migrations/0003_cover_storage_urls.sql` aplicada com
   `<SUPABASE_URL>` substituído pelo SUPABASE_URL real.
4. Verificação de que as 29 URLs públicas respondem 200 com
   `content-type: image/webp` (ex.: `curl -sI <url> | head -5` em algumas
   capas, ou todas via loop no mapa `supabase/covers-url-map.json`).
5. Deploy da versão que lê `cover.src` do Supabase publicado e capas
   renderizando no site (home + uma matéria de cada editoria).

## Arquivos a remover (29)

Os 28 posts migrados usam as capas abaixo via Storage; o
`cover-fallback.webp` também foi enviado ao bucket e sua URL está no mapa
`supabase/covers-url-map.json` (neste commit ele não é referenciado por
nenhum post nem pelo código em `src/`, então só remova o local depois que
quem ligar o fallback confirmar a URL do Storage).

- `public/images/posts/andor-star-wars-para-adultos.webp`
- `public/images/posts/apple-vision-pro-computacao-espacial.webp`
- `public/images/posts/cover-fallback.webp`
- `public/images/posts/duna-parte-dois-epico-ficcao-cientifica.webp`
- `public/images/posts/duna-parte-tres-estreia-dezembro-2026.webp`
- `public/images/posts/free-fire-daybreak-estreia-mundial-ccxp26.webp`
- `public/images/posts/gta-vi-vice-city-nova-era.webp`
- `public/images/posts/harry-potter-hbo-serie-estreia-natal-2026.webp`
- `public/images/posts/headset-gamer-blackshark-v3-pro-2026.webp`
- `public/images/posts/intel-arc-pro-b65-super-gpu-workstation.webp`
- `public/images/posts/minecraft-deep-freeze-update-26-4.webp`
- `public/images/posts/monitor-gamer-oled-240hz-guia.webp`
- `public/images/posts/mouse-gamer-pro-x-superlight-2-guia.webp`
- `public/images/posts/nintendo-switch-2-analise-hardware.webp`
- `public/images/posts/notebook-gamer-rtx-50-brasil-guia.webp`
- `public/images/posts/path-of-exile-2-versao-1-0-lancamento.webp`
- `public/images/posts/pc-gamer-dezembro-2026-builds-1080p-1440p-4k.webp`
- `public/images/posts/ps5-qual-comprar-dezembro-2026-slim-digital-pro.webp`
- `public/images/posts/review-elden-ring-shadow-of-the-erdtree.webp`
- `public/images/posts/review-resident-evil-requiem.webp`
- `public/images/posts/review-zelda-ocarina-of-time-switch-2.webp`
- `public/images/posts/rtx-50-qual-comprar-dezembro-2026.webp`
- `public/images/posts/ryzen-9800x3d-melhor-cpu-jogos.webp`
- `public/images/posts/ssd-nvme-pcie-5-0-vale-a-pena-9100-pro.webp`
- `public/images/posts/steam-deck-oled-2026-vale-a-pena.webp`
- `public/images/posts/the-game-awards-2026-indicados-como-assistir.webp`
- `public/images/posts/tv-4k-120hz-ps5-xbox-lg-c5-oled.webp`
- `public/images/posts/vingadores-doutor-destino-estreia-brasil.webp`
- `public/images/posts/wi-fi-7-roteador-gamer-archer-ge800.webp`

## Comando sugerido (a partir da raiz do repositório)

```bash
git rm public/images/posts/*.webp
git commit -m "Migração: capas servidas pelo Supabase Storage (bucket covers)"
```

O diretório `public/images/posts/` fica vazio e pode ser removido junto se
nenhum outro arquivo existir nele (`git rm` não remove diretórios vazios
automaticamente; `rmdir public/images/posts` após o commit, se desejado).

## Rollback

Se algo falhar após a remoção, as capas continuam no bucket `covers`
(upsert preserva os nomes). Para voltar ao estado local, basta reverter o
commit de remoção (`git revert <commit>`) — os arquivos voltam do git — e,
se necessário, reaplicar os `cover.src` locais a partir de
`content/posts/*.json` no histórico.
