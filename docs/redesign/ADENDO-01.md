# ADENDO 01 — Decisões resolvidas e correções ao PROMPT MESTRE

> Cole esta mensagem inteira no Antigravity (ou salve em `docs/redesign/ADENDO-01.md` e peça para ele ler).
> **Este adendo complementa o `PROMPT.md` já enviado. Em caso de conflito, o adendo vence.**

---

## 0. O que fazer agora (leia primeiro)

1. Incorpore tudo abaixo ao seu entendimento do projeto.
2. **Se ainda não terminou a Fase 0:** termine-a já considerando este adendo.
3. **Se já entregou a Fase 0:** atualize `docs/redesign/AUDIT.md` com as seções "Impacto das decisões" e "Reclassificação de matérias" (itens 2 e 3 abaixo) e **pare no gate G0 de novo**.
4. **Não avance para a Fase 1** até eu escrever exatamente: `G0 aprovado`.
5. As regras de ouro do `PROMPT.md` continuam valendo (branch `redesign/edicao-diaria`, repo como fonte de verdade, nada de mudança silenciosa de token, rota, copy ou texto legal).

---

## 1. Decisões resolvidas

| # | Decisão | Resultado | Por quê |
|---|---|---|---|
| **D1** | Nome da marca | **Aether Geek** em toda a interface, metadados e código. Centralize em **uma constante** (`brand.name`, `brand.tagline`, `brand.domain`) para que um eventual rename seja uma troca de uma linha. | O domínio, o e-mail (`@aethergeek.com.br`), o Open Graph e o RSS já usam esse nome; trocar agora quebra SEO e consistência. |
| **D2** | Identidade | **DNA do site atual:** jornal puro + pixel/ASCII só nos acentos. A "botânica" do protótipo antigo está **descartada** por completo (nenhum canvas de jardim, faíscas, spotlight azul, pílulas). | É a direção já escolhida, e a botânica não tem relação com o conteúdo. |
| **D5** | Taxonomia | Cinco editorias, **cada matéria pertence a exatamente uma**: `games`, `cinema`, `series`, `tecnologia`, `reviews`. O kicker é sempre o **nome completo da editoria em caixa-alta**: `[ GAMES ]`, `[ CINEMA ]`, `[ SÉRIES ]`, `[ TECNOLOGIA ]`, `[ REVIEWS ]`. O rótulo composto `CINEMA & SÉRIES` e o abreviado `TECH` **deixam de existir** na UI. | Um mapa único `slug → label` elimina a inconsistência entre kicker, navegação e rota. |
| **D12** | Posição do "Em Alta" | **Fundido em "Na edição"**: 3 itens com numerais pixel 01–03, sem bloco "Em Alta" separado. O numeral indica ordem de prioridade editorial, não visualizações. | Só existem 9 matérias; com o dedup global (cada matéria uma vez na home), um bloco extra ficaria vazio ou repetiria manchetes. |

**Demais decisões do `PROMPT.md` (seção 12) — siga a recomendação já escrita lá:**

| # | Resultado |
|---|---|
| D3 acento | Manter o do repo se existir; senão, o fallback do prompt |
| D4 fontes | Manter as do repo; fallback só onde faltar |
| D6 dedup | **Sim**: cada matéria aparece uma única vez nos blocos da home (o teletipo é a exceção) |
| D7 "Edição nº" | **Não**: só a data por extenso |
| D8 easter egg 8-bit | **Por último**, só se sobrar orçamento (P3) |
| D9 "Salvar matéria" | **Fica para depois** (P3) |
| D10 View Transitions entre rotas | **Não agora**; reavaliar na Fase 6 |
| D11 ranking | **Curadoria manual** (campo editorial), sem visualizações |
| D13 efeitos | Só sobrevivem os que passarem no teste da Fase 1 em `/design-system`, dentro do orçamento de performance |

---

## 2. Impacto das decisões (inclua no AUDIT.md)

- Liste **todo lugar** onde aparece `CINEMA & SÉRIES`, `TECH`, `Éter Geek` e `Em Alta` (componentes, dados, testes, metadados).
- Mostre como o mapa `slug → label` único substitui os rótulos soltos e onde o campo de editoria está armazenado.
- Diga se o `brand.*` centralizado exige mudar metadados do `layout.tsx`, `rss.xml`, sitemap ou JSON-LD (sem alterá-los ainda).

## 3. Reclassificação de matérias (inclua no AUDIT.md; **não altere o conteúdo ainda**)

Para eliminar o rótulo composto, proponha esta reclassificação e mostre o diff **antes** de aplicar. Aplicar só após meu `G0 aprovado`.

| Matéria | Editoria proposta |
|---|---|
| Free Fire: Daybreak (anime da Garena e KADOKAWA) | `series` |
| Duna: Parte Dois | `cinema` |
| Andor: como Star Wars cresceu… | `series` |
| Qualquer outra com rótulo composto | proponha e justifique |

Se o campo de editoria for derivado de outro dado (tags, categoria livre), diga como o mapeamento será feito sem editar o texto das matérias.

---

## 4. Protótipo visual v2 — correções de alinhamento

Há um protótipo novo ("Aether Geek — Edição Diária", home desktop). Se eu tiver colocado screenshots em `docs/redesign/prototype-v2/`, use-os. **Se não houver imagens, siga esta descrição.**

### 4.1 Estrutura da home no protótipo (de cima para baixo)
1. Faixa **EM PAUTA**: rótulo, botão ❚❚ e teletipo com itens `[ EDITORIA ] manchete ▪`.
2. Dateline: data por extenso à esquerda, "Cultura pop em alta definição" à direita.
3. **Nameplate** centralizado em serifa display grande, caixa-alta, espaçamento aberto, com **régua dupla** logo abaixo.
4. Navegação em texto mono (Games ativo com sublinhado de acento) + `Buscar Ctrl+K`, alternador de tema e botão `Assinar` em bloco sólido. **Sem pílulas.**
5. **Capa 8/4:** à esquerda imagem 16:9, kicker `[ GAMES ] CAPA DA EDIÇÃO`, H1 display, dek, byline e uma linha **Fontes ▸ `[ PRIMÁRIA ]` … `[ SECUNDÁRIA ]` …**; à direita a coluna "▸ Na edição" com 3 itens e numerais pixel 01–03, separados por réguas finas (a coluna absorve o antigo "Em Alta", conforme D12).
6. **▸ Destaques:** 3 colunas separadas por régua vertical (thumb 4:3, kicker, manchete, meta).
7. **Review da semana:** painel em fundo `--sunk` com régua superior grossa; imagem à esquerda; à direita nota enorme em fonte pixel (`9,5 /10`), medidor de 20 blocos (19 cheios) com `role="meter"`, Prós/Contras e CTA sublinhado.
8. **▸ Últimas matérias:** abas de texto com contagem; contador "9 matérias · 8 já exibidas acima" (demonstra o dedup); 1 card real + 2 **skeletons** em dither.
9. **Newsletter** em bloco escuro de largura total (campo de borda reta, botão, checkbox LGPD).
10. **Rodapé:** wordmark ASCII em `<pre aria-hidden>`, 4 colunas (Editorias, Institucional, Feed, Movimento Normal/Reduzido) e linha de copyright.

### 4.2 Onde o protótipo v2 diverge do `PROMPT.md` (resolvido)
| Ponto | Resolução |
|---|---|
| "Em Alta" fundido em "Na edição" | **Vale o protótipo (D12).** Ignore o bloco C08 separado e o "EM ALTA" do wireframe 8.1 |
| Kicker `[ TECH ]` visto no protótipo | **Superado por D5:** usar `[ TECNOLOGIA ]` |
| Kicker `[ SÉRIES ]` do Free Fire | **Confirmado por D5** |
| Movimento | O protótipo só **simula** 3 animações em CSS. **Nada de Lenis, SplitText, velocidade do ticker, contagem da nota ou barra de leitura foi testado.** Valide cada um em `/design-system` (Fase 1) antes de usar nas páginas |
| Imagens | Placeholders com meio-tom no protótipo; use as imagens reais do site |
| Cores e fontes | Fallback do prompt; tokens do repo vencem |
| Escopo | O protótipo cobre só a home desktop. **Mobile, tema escuro e página de artigo não têm referência visual**: proponha e mostre no gate correspondente |

**Precedência em caso de conflito:** tokens reais do repo > `PROMPT.md` + este adendo > protótipo v2 > protótipo antigo.

---

## 5. Acréscimos ao critério de aceite (valem a partir do G1)

1. **Teste de efeitos em `/design-system`:** para cada efeito (Lenis, nameplate composto, velocidade do ticker, contagem da nota, barra de leitura em blocos, resolução de pixels na capa) mostre uma demo isolada, o peso em kB gz que ele adiciona e o impacto em LCP/INP. Corte o que passar do orçamento ou prejudicar a leitura e justifique.
2. **Teste de componentes de biblioteca:** antes de instalar qualquer componente do React Bits ou Magic UI, confirme que ele existe no registry, leia o código gerado e liste dependências extras (`motion`, `ogl`, `three`…). Componente que arrastar dependência pesada só entra com justificativa.
3. **Configuração de marca centralizada** (`brand.*`) e **mapa de editorias único** (`slug → label`) entram na Fase 1, antes de qualquer componente.
4. **Referência ao protótipo:** em cada gate, inclua uma comparação lado a lado "protótipo v2 × implementação" da seção correspondente e liste os desvios.

---

## 6. Resposta esperada agora

Responda **só com**:
1. Confirmação de que leu e entendeu este adendo (3 linhas).
2. Situação da Fase 0 (em andamento / entregue / atualizada).
3. Perguntas pendentes, numeradas, **apenas** se algo neste adendo contradisser o que você encontrou no repositório.

Depois, **pare** e aguarde `G0 aprovado`.
