/* ============================================================
   AETHER GEEK — BANCO DE DADOS DE POSTS
   ------------------------------------------------------------
   Este é o arquivo central de conteúdo do blog. Para publicar
   um novo artigo, basta adicionar um objeto ao array POSTS
   seguindo o schema abaixo. O Hero, o Carrossel "Em Alta",
   o Bento Grid e o Banner de Review são montados
   automaticamente a partir das flags isHero, isCarousel e
   isFeaturedReview — nenhum HTML precisa ser editado.

   SCHEMA DE CADA POST:
   {
     id: "numero-unico",
     slug: "url-amigavel-do-post",
     title: "Título impactante",
     subtitle: "Resumo curto de até 2 linhas",
     category: "Games | Cinema & Séries | Tech | Reviews",
     author: "Nome do Autor",
     date: "DD Mês AAAA",
     readTime: "X min de leitura",
     coverImage: "caminho da imagem de capa",
     coverCaption: "legenda editorial da capa",
     coverCredit: "detentor da imagem (ex.: estúdio/divulgação)",
     isHero: false,
     isCarousel: false,
     isFeaturedReview: false,
     reviewScore: null,           // ex: 9.5 (apenas em Reviews)
     content: "<p>HTML do artigo…</p>"
   }
   ============================================================ */

window.POSTS = [
  {
    id: "1",
    slug: "gta-vi-vice-city-nova-era",
    title: "GTA VI: o retorno a Vice City e a nova era dos mundos abertos",
    subtitle: "Lucia e Jason protagonizam a história mais ambiciosa da Rockstar — e cada frame dos trailers revela um nível de detalhe que redefine o gênero.",
    category: "Games",
    author: "Atlas",
    date: "05 Dezembro 2026",
    readTime: "8 min de leitura",
    coverImage: "assets/gta-vi.jpg",
    coverCaption: "Lucia e Jason em Leonida: a Rockstar troca Los Santos pelo estado fictício que cerca a nova Vice City.",
    coverCredit: "Rockstar Games",
    isHero: true,
    isCarousel: true,
    isFeaturedReview: false,
    reviewScore: null,
    content: "<p>Doze anos separam GTA V de sua sequência, e a Rockstar Games parece determinada a justificar cada dia dessa espera. GTA VI nos leva de volta a Vice City — agora parte do estado fictício de Leonida — com uma dupla de protagonistas inspirada em Bonnie e Clyde: Lucia Caminos e Jason Duval, dois criminosos de pequeno porte presos em uma espiral de golpes que foge do controle.</p><h2>Um mundo que respira</h2><p>O que mais impressiona nos materiais divulgados não é um recurso isolado, mas a densidade. Praias lotadas com centenas de NPCs reagindo ao ambiente, pântanos com vida selvagem própria, cidades do interior com cultura e economia distintas da metrópole neon. Leonida não é um mapa: é um ecossistema. A Rockstar construiu sua reputação justamente nesse nível de obsessão, de Red Dead Redemption 2 aos detalhes microscópicos de GTA V.</p><p>A física de água, a simulação de multidões e o ciclo de clima dinâmico apontam para um salto geracional real — o primeiro título da série pensado desde o início para o hardware atual, sem as amarras da geração passada.</p><h2>Lucia e Jason: o coração da história</h2><p>Pela primeira vez na franquia, teremos uma protagonista feminina em papel central, e a dinâmica do casal promete ser o motor emocional da narrativa. A Rockstar sinaliza uma história mais íntima, sobre confiança e sobrevivência, contrastando com a sátira ampla de GTA V. Se o estúdio acertar esse equilíbrio, GTA VI pode fazer pelo gênero o que Red Dead Redemption 2 fez pela narrativa em mundo aberto.</p><blockquote>O maior risco de GTA VI nunca foi técnico — é corresponder à expectativa mais alta da história dos games.</blockquote><h2>O que esperar</h2><p>Com lançamento cercado de expectativa recorde e trailers que quebraram marcas de visualização em horas, GTA VI já é um fenômeno cultural antes de chegar às prateleiras. A pergunta que fica não é se o jogo será grande, mas se ele conseguirá ser, ao mesmo tempo, o espetáculo técnico que os trailers prometem e a história que a dupla Lucia e Jason merece. Em Leonida, pelo menos, o palco está montado.</p>"
  },
  {
    id: "2",
    slug: "nintendo-switch-2-analise-hardware",
    title: "Nintendo Switch 2: evolução cirúrgica do console que mudou o jogo",
    subtitle: "Tela maior, Joy-Con magnéticos e potência de sobra — a Nintendo refinou a fórmula híbrida sem abandonar o que a tornou gigante.",
    category: "Games",
    author: "Atlas",
    date: "03 Dezembro 2026",
    readTime: "6 min de leitura",
    coverImage: "assets/switch2.jpg",
    coverCaption: "O Switch 2 no dock: Joy-Con 2 magnéticos e saída de vídeo em até 4K na TV.",
    coverCredit: "Nintendo",
    isHero: false,
    isCarousel: true,
    isFeaturedReview: false,
    reviewScore: null,
    content: "<p>A Nintendo nunca disputou a guerra dos teraflops — e o Switch 2 é a prova definitiva de que ela não precisa. O sucessor do console híbrido que ultrapassou 140 milhões de unidades aposta em refinamento: tudo o que funcionava foi mantido, tudo o que incomodava foi corrigido.</p><h2>O que mudou de verdade</h2><p>A tela cresceu para 7,9 polegadas com resolução 1080p e suporte a HDR, enquanto o dock entrega imagem em até 4K na TV. Os Joy-Con 2 agora se conectam magneticamente — adeus, trilhos frágeis — e ganharam um truque inusitado: podem ser usados como mouse, abrindo espaço para estratégias e FPS com precisão inédita em um console da Nintendo.</p><p>Por dentro, o salto de desempenho coloca o Switch 2 em outro patamar: jogos que sofriam no modelo original rodam com folga, e títulos multiplataforma antes impossíveis finalmente entram no catálogo. O armazenamento interno de 256 GB e o suporte a microSD Express completam o pacote.</p><h2>Retrocompatibilidade como estratégia</h2><p>A decisão mais inteligente, porém, é invisível: a biblioteca do primeiro Switch funciona no novo console. Em vez de recomeçar do zero, a Nintendo transforma 140 milhões de donos em público imediato — e cada jogo antigo com patch de melhoria vira argumento de venda.</p><blockquote>O Switch 2 não tenta reinventar a roda. Ele coloca pneus melhores, um motor maior e mantém exatamente o volante que todo mundo já sabe dirigir.</blockquote><p>No fim, o Switch 2 é uma aula de continuidade: a Nintendo entendeu que seu maior ativo não é potência bruta, mas uma ideia — jogar onde quiser, como quiser — executada sem distrações. A concorrência que corra atrás.</p>"
  },
  {
    id: "3",
    slug: "duna-parte-dois-epico-ficcao-cientifica",
    title: "Duna: Parte Dois — o épico que recolocou a ficção científica no topo",
    subtitle: "Denis Villeneuve transforma Arrakis em experiência sensorial total e entrega o raro blockbuster que respeita a inteligência do público.",
    category: "Cinema & Séries",
    author: "Atlas",
    date: "01 Dezembro 2026",
    readTime: "7 min de leitura",
    coverImage: "assets/dune.webp",
    coverCaption: "As dunas de Arrakis: Villeneuve filmou em desertos reais para dar textura física ao planeta de Frank Herbert.",
    coverCredit: "Warner Bros. Pictures",
    isHero: false,
    isCarousel: true,
    isFeaturedReview: false,
    reviewScore: null,
    content: "<p>Existe um momento, logo na primeira hora de Duna: Parte Dois, em que Paul Atreides cavalga um verme de areia gigante — e o cinema inteiro parece prender a respiração junto. É a síntese do que Denis Villeneuve construiu: um espetáculo de escala monumental que nunca perde de vista a tragédia íntima no centro da história de Frank Herbert.</p><h2>Arrakis como personagem</h2><p>Filmado em locações reais no deserto, o filme tem uma textura que CGI sozinho não entrega. A fotografia de Greig Fraser alterna o dourado sufocante do deserto com o preto e branco infravermelho de Giedi Prime, o planeta Harkonnen — uma das sequências visualmente mais ousadas do cinema recente. A trilha de Hans Zimmer, construída sobre gaitas de foles e coros guturais, funciona menos como música e mais como força da natureza.</p><h2>Um herói que não devemos celebrar</h2><p>O maior acerto do roteiro é tratar a jornada de Paul com a ambiguidade que Herbert escreveu: não é a coroação de um salvador, é o nascimento de um fanatismo. Zendaya, como Chani, vira a âncora moral do filme — é pelos olhos dela que medimos o custo de cada vitória de Paul. Austin Butler, irreconhecível como Feyd-Rautha, completa o tabuleiro com um vilão de pura presença física.</p><blockquote>Duna: Parte Dois não é um filme sobre o escolhido. É um alerta sobre por que precisamos de um.</blockquote><p>Com a terceira parte confirmada, a saga de Villeneuve caminha para ser a grande trilogia de ficção científica da década — a prova de que blockbuster autoral, denso e visualmente arrebatador ainda tem lugar no topo das bilheterias.</p>"
  },
  {
    id: "4",
    slug: "review-elden-ring-shadow-of-the-erdtree",
    title: "Review: Elden Ring — Shadow of the Erdtree é uma expansão do tamanho de um jogo inteiro",
    subtitle: "A Terra das Sombras concentra o melhor da FromSoftware: exploração vertical, chefes memoráveis e um mapa que recompensa cada desvio.",
    category: "Reviews",
    author: "Atlas",
    date: "28 Novembro 2026",
    readTime: "10 min de leitura",
    coverImage: "assets/elden-ring.jpg",
    coverCaption: "A Terra das Sombras, região inédita de Shadow of the Erdtree — maior que várias zonas do jogo base somadas.",
    coverCredit: "FromSoftware / Bandai Namco",
    isHero: false,
    isCarousel: true,
    isFeaturedReview: true,
    reviewScore: 9.5,
    content: "<p>Chamar Shadow of the Erdtree de DLC é quase um insulto. A expansão de Elden Ring entrega uma região nova — a Terra das Sombras — com área comparável às maiores zonas do jogo base somadas, mais de dez chefes principais e um sistema de progressão próprio que obriga até veteranos de nível 200 a reaprender a jogar.</p><h2>Progressão que respeita o veterano</h2><p>A sacada central são os Fragmentos de Umbravelha e as Cinzas de Espírito Reverenciado: itens espalhados pelo mapa que fortalecem ataque e defesa apenas dentro da expansão. O resultado é uma curva de dificuldade que se reinicia sem apagar sua build — você volta a ser frágil, e cada fragmento encontrado vira uma pequena vitória de exploração.</p><h2>Design de mundo em outro nível</h2><p>Se o jogo base já era referência em design de mundo aberto, a Terra das Sombras dobra a aposta na verticalidade. Cavernas que despencam por centenas de metros, ruínas suspensas conectadas por pontes improváveis e áreas inteiras escondidas atrás de um gesto em uma estátua — a expansão confia na curiosidade do jogador como nenhum outro lançamento recente.</p><p>Os chefes seguem o padrão de excelência da FromSoftware, com destaque para os confrontos que misturam espetáculo visual e leitura de padrões exigente. Nem tudo é perfeito: algumas arenas recicladas e picos de dificuldade pontuais pesam, mas são tropeços pequenos diante do conjunto.</p><blockquote>Shadow of the Erdtree não é conteúdo extra. É o segundo ato que Elden Ring merecia — e um novo parâmetro para o que uma expansão pode ser.</blockquote><h2>Veredito</h2><p>Para quem já tem Elden Ring, a compra é obrigatória. Para quem nunca entrou nas Terras Intermédias, a edição completa é hoje a forma definitiva de experimentar o RPG mais importante da década. Nota 9.5 — e a meia-unidade que falta é só o espaço que guardamos para o próximo milagre da FromSoftware.</p>"
  },
  {
    id: "5",
    slug: "apple-vision-pro-computacao-espacial",
    title: "Vision Pro e a aposta da Apple na computação espacial",
    subtitle: "Entre o preço salgado e a tecnologia absurda, o headset da Apple é menos um produto e mais um manifesto sobre o futuro das telas.",
    category: "Tech",
    author: "Atlas",
    date: "25 Novembro 2026",
    readTime: "6 min de leitura",
    coverImage: "assets/vision-pro.jpg",
    coverCaption: "O Vision Pro visto de frente: painéis micro-OLED e o EyeSight, a tela externa que mostra os olhos de quem usa o headset.",
    coverCredit: "Apple",
    isHero: false,
    isCarousel: false,
    isFeaturedReview: false,
    reviewScore: null,
    content: "<p>A Apple raramente chega primeiro — chega quando acredita que a tecnologia finalmente aguenta a experiência que ela quer vender. Com o Vision Pro, a empresa tenta fazer pela realidade mista o que o iPhone fez pelos smartphones: não inventar a categoria, mas definir como ela deveria funcionar.</p><h2>Tecnologia de outro planeta</h2><p>Os números impressionam: dois painéis micro-OLED com 23 milhões de pixels combinados, rastreamento ocular preciso o bastante para substituir o cursor e um sistema de câmeras que reconstrói o ambiente em tempo real com latência quase imperceptível. O gesto de pinça para clicar, depois de cinco minutos, parece mais natural do que qualquer controle de VR já lançado.</p><p>O EyeSight — a tela externa que mostra os olhos de quem usa — segue divisivo: genial como conceito social, estranho na prática. Mas é exatamente esse tipo de decisão que revela a ambição do produto: a Apple não quer um headset para se isolar do mundo, e sim um computador que se sobrepõe a ele.</p><h2>O problema é o preço (e o peso)</h2><p>Os obstáculos são conhecidos: o valor de um carro popular, o conforto que cansa após sessões longas e um catálogo de apps nativos ainda em construção. O Vision Pro de hoje é um kit de desenvolvedor glorificado para early adopters — e a Apple sabe disso.</p><blockquote>Toda plataforma revolucionária da Apple começou cara, limitada e subestimada. O Vision Pro segue o roteiro à risca.</blockquote><p>A pergunta relevante não é se este modelo específico vai vender milhões, mas se a computação espacial é o próximo paradigma. Depois de algumas horas com janelas flutuando sobre a sua sala, voltar a olhar para baixo, para uma telinha de 6 polegadas, parece estranhamente antiquado. É esse sentimento que a Apple está vendendo.</p>"
  },
  {
    id: "6",
    slug: "andor-star-wars-para-adultos",
    title: "Andor: como Star Wars cresceu e virou a melhor série da franquia",
    subtitle: "Sem sabres de luz e sem nostalgia fácil, a série de Tony Gilroy usa a galáxia muito distante para falar de fascismo, sacrifício e rebelião.",
    category: "Cinema & Séries",
    author: "Atlas",
    date: "22 Novembro 2026",
    readTime: "7 min de leitura",
    coverImage: "assets/andor.jpg",
    coverCaption: "Cassian Andor antes de Rogue One: a série de Tony Gilroy mostra a rebelião nascendo no chão de fábrica do Império.",
    coverCredit: "Lucasfilm / Disney+",
    isHero: false,
    isCarousel: false,
    isFeaturedReview: false,
    reviewScore: null,
    content: "<p>Andor comete a heresia mais produtiva da história de Star Wars: quase não parece Star Wars. Não há Jedi, não há sabres de luz, não há participação especial calculada para explodir nas redes sociais. Em compensação, há algo que a franquia raramente teve — roteiro de verdade, escrito para adultos, sobre como impérios funcionam e como rebeliões nascem.</p><h2>A rebelião começa no chão de fábrica</h2><p>Criada por Tony Gilroy, a série acompanha Cassian Andor anos antes de Rogue One, mas seu verdadeiro protagonista é o sistema: a burocracia imperial, a prisão industrial que fabrica peças para a máquina de guerra, o senado que aplaude a própria irrelevância. Cada arco de três episódios funciona como um pequeno filme — um assalto, uma fuga, uma radicalização.</p><p>O discurso de Luthen Rael sobre sacrificar tudo por um nascer do sol que nunca verá, e o manifesto póstumo de Nemik sobre a espontaneidade da liberdade, já entraram para o cânone dos grandes textos da franquia — escritos com uma seriedade que os filmes principais raramente ousaram.</p><h2>Produção sem atalhos</h2><p>Filmada em locações reais e cenários físicos sempre que possível, Andor tem um peso visual que a separa do visual plastificado de outras produções da era do streaming. Diego Luna entrega a melhor atuação de sua carreira em silêncios: Cassian é um homem comum sendo moído pela história até virar símbolo.</p><blockquote>Andor prova que o universo de Star Wars é grande o suficiente para um thriller político — e que o público estava esperando por ele.</blockquote><p>Se a franquia tem futuro além da nostalgia, ele passa por aqui: histórias com algo a dizer, contadas por quem entende que a galáxia muito distante sempre foi, no fundo, um espelho da nossa.</p>"
  }
];
