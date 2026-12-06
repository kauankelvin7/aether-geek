# Guia de Blocos de Conteúdo e Mídia Rica (`CONTENT-BLOCKS.md`)

> Guia editorial para o Aether Geek. Todos os blocos são validados via `BodyBlockSchema` (`zod`) em `src/lib/content.ts`. **O build falha automaticamente se faltar `alt` ou `credit` em qualquer bloco de mídia.**

## 1. Quando usar cada bloco e limites de peso

| Bloco (`type`) | Quando usar | Campos obrigatórios | Limite de peso recomendado |
|---|---|---|---|
| `image` (`Figure`) | Fotografia, captura de tela, gráfico técnico. Suporta quebra de largura (`reading` \| `wide` \| `full`). | `src`, `alt` (≥4 chars), `caption` (≥4), `credit` (≥2) | ≤ 180 kB (WebP/AVIF 16:9 ou 4:3) |
| `gallery` | Sequência de 2 a 8 capturas com comparação visual e lightbox acessível. | `items[]` (cada item com `src`, `alt`, `caption`, `credit`) | ≤ 150 kB por imagem |
| `video` | Clipe próprio MP4/WebM ou trailer YouTube (carrega via facade `youtube-nocookie.com` só no clique). | `src`, `alt`, `caption`, `credit`, `posterUrl` (para arquivo próprio) | MP4 ≤ 8 MB; poster WebP ≤ 90 kB |
| `heroVideo` | Trailer principal em destaque com abertura em modal (`HeroVideoDialog`). | `title`, `videoUrl`, `posterUrl`, `alt`, `credit` | Poster WebP ≤ 120 kB |
| `loop` (`GifLoop`) | Demonstração curta de gameplay/UI. **Nunca subir `.gif` bruto**: converter com `scripts/gif-to-video.sh`. Pausa fora da viewport e em reduced-motion. | `src` (`.mp4`/`.webm`), `posterUrl`, `alt`, `caption`, `credit` | ≤ 1,5 MB (3–8 segundos, mudo) |
| `embed` | Post externo (YouTube/Vimeo/terceiros). Só carrega iframe após consentimento explícito. | `url`, `title`, `credit` | 0 kB inicial (placeholder) |
| `quote` (`PullQuote`) | Declaração literal de entrevista ou comunicado oficial. | `text` (≥4 chars), `attribution` opcional | — |
| `comparator` | Comparação gráfica antes/depois (ex.: ray tracing ligado/desligado, remaster × original). | `before{src,alt,label}`, `after{src,alt,label}`, `caption`, `credit` | ≤ 180 kB cada imagem |
| `spoiler` | Trecho sobre trama/final de obra. Fica borrado até clique/Enter (`aria-expanded`). | `warning`, `content` | — |
| `timeline` | Cronologia de desenvolvimento, adiamentos ou eventos de uma franquia. | `items[]` (≥2 marcos: `date`, `title`, `description`) | — |
| `context` | Caixa expansível "Entenda o contexto" sem CLS para explicar siglas, histórico ou bastidores. | `title`, `content` | — |
| `ficha` | Ficha técnica estruturada (plataforma, desenvolvedora, lançamento, preço, classificação). | `ficha.items[]` (`label`, `value`) | — |
| `review` | Bloco completo de nota (20 segmentos), prós, contras e veredito. | `review` (`score`, `verdict`, `pros[]`, `cons[]`) | — |

## 2. Exemplos de JSON (campo `blocks` em `content/posts/<slug>.json`)

### Figure (imagem com quebra larga)
```json
{
  "type": "image",
  "asset": {
    "type": "image",
    "src": "/images/posts/gta-vi-vice-city-nova-era.webp",
    "alt": "Lucia e Jason sobre um carro em Vice City ao pôr do sol",
    "caption": "Primeiro trailer oficial destaca iluminação global em tempo real.",
    "credit": "Divulgação/Rockstar Games",
    "aspectRatio": "16/9",
    "width": "wide"
  }
}
```

### Contexto ("Entenda o contexto")
```json
{
  "type": "context",
  "title": "O que muda na arquitetura Xe2 da Intel",
  "content": "Os núcleos Xe2 redesenham o pipeline de ray tracing e dobram a largura de banda de matrizes XMX frente à geração Alchemist."
}
```

### Ficha técnica
```json
{
  "type": "ficha",
  "ficha": {
    "title": "Ficha técnica",
    "items": [
      { "label": "Desenvolvedora", "value": "FromSoftware" },
      { "label": "Plataformas", "value": "PC, PS5, Xbox Series X|S" },
      { "label": "Lançamento", "value": "21 de junho de 2024" },
      { "label": "Classificação", "value": "16 anos" }
    ]
  }
}
```

### GifLoop (conversão obrigatória via ffmpeg)
```bash
./scripts/gif-to-video.sh captura.gif public/media/boss-parry
```
```json
{
  "type": "loop",
  "asset": {
    "type": "loop",
    "src": "/media/boss-parry.mp4",
    "posterUrl": "/media/boss-parry-poster.webp",
    "alt": "Sequência de defesa perfeita contra chefe em Elden Ring",
    "caption": "Janela de deflexão testada em 60 fps no PC.",
    "credit": "Captura editorial/Aether Geek"
  }
}
```

### Comparador antes/depois
```json
{
  "type": "comparator",
  "before": { "src": "/images/posts/antes.webp", "alt": "Cena sem ray tracing", "label": "Nativo" },
  "after": { "src": "/images/posts/depois.webp", "alt": "Cena com ray tracing", "label": "Ray Tracing" },
  "caption": "Reflexos em tempo real na cena urbana em 1440p.",
  "credit": "Captura editorial/Aether Geek"
}
```
