# Aether Geek

Cultura pop em alta definição — games, cinema e séries, tecnologia e reviews, com contexto, fontes primárias e zero clickbait.

Site no ar: https://aether-geek.vercel.app

## Estrutura

- `index.html` — página única do portal (hero, Em Alta, bento grid, review em destaque, busca Ctrl+K, páginas institucionais)
- `assets/posts.js` — base de artigos data-driven (6 matérias: GTA VI, Nintendo Switch 2, Duna: Parte Dois, Elden Ring: Shadow of the Erdtree, Apple Vision Pro e Andor)
- `assets/sitemap.xml`, `assets/rss.xml`, `assets/robots.txt` — SEO e feed

As imagens de capa ficam em `assets/` no deploy de produção (Vercel).

## Rodar localmente

É um site estático, sem build. Basta servir a pasta:

```bash
python3 -m http.server 8000
```

E abrir http://localhost:8000

## Publicação

- Produção: Vercel — https://aether-geek.vercel.app
- Conteúdo novo entra em `assets/posts.js` e é reaproveitado da curadoria semanal do Briefing Geek, sempre com aprovação editorial prévia.
