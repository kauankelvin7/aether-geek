import type { Locale } from './config';

export interface Dictionary {
  siteTagline: string;
  skipToContent: string;
  editionLabel: string;
  utility: {
    search: string;
    searchAria: string;
    themeAria: string;
    preferences: string;
    preferencesAria: string;
    newsletter: string;
    language: string;
    menu: string;
    closeMenu: string;
  };
  nav: {
    home: string;
    games: string;
    cinema: string;
    series: string;
    tecnologia: string;
    reviews: string;
    more: string;
    about: string;
    team: string;
    corrections: string;
    accessibility: string;
    searchPage: string;
    contact: string;
    rss: string;
  };
  ticker: {
    label: string;
    ariaLabel: string;
    pause: string;
    resume: string;
  };
  home: {
    leadLabel: string;
    columnHeading: string;
    secondaryHeading: string;
    trendingHeading: string;
    reviewHeading: string;
    latestHeading: string;
    serviceHeading: string;
    allSections: string;
    readFullReview: string;
    noStoriesInSection: string;
    minRead: string;
    byAuthor: string;
    updatedLabel: string;
    revisitedLabel: string;
    editionCountSuffix: string;
    densityLabel: Record<'rich' | 'medium' | 'lean', string>;
    briefingTitle: string;
    briefingDesc: string;
    calendarTitle: string;
    calendarDesc: string;
    transparencyTitle: string;
    transparencyDesc: string;
  };
  article: {
    primarySources: string;
    primaryBadge: string;
    secondaryBadge: string;
    sourcesNote: string;
    howWeWork: string;
    coverPhoto: string;
    correctionsTitle: string;
    verdictTitle: string;
    pros: string;
    cons: string;
    related: string;
    share: string;
    linkCopied: string;
    scoreOutOfTen: string;
    saveStory: string;
    removeSaved: string;
    savedToast: string;
    removedToast: string;
    publishedOn: string;
    updatedOn: string;
    revisitedOn: string;
    editorialNote: string;
  };
  search: {
    dialogLabel: string;
    placeholder: string;
    resultsSingular: string;
    resultsPlural: string;
    emptyTitle: string;
    emptyDesc: string;
    viewAllPage: string;
    keyboardHint: string;
  };
  newsletter: {
    title: string;
    description: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    sending: string;
    consentPrefix: string;
    privacyLink: string;
    confirmedSuffix: string;
    errorFallback: string;
    doubleOptInNote: string;
  };
  footer: {
    sectionsTitle: string;
    aboutTitle: string;
    legalTitle: string;
    followTitle: string;
    aboutPolicy: string;
    teamLink: string;
    correctionsLink: string;
    contactLink: string;
    privacyLink: string;
    termsLink: string;
    cookiePreferences: string;
    accessibilityLink: string;
    sitemapLink: string;
    rssLink: string;
    newsletterLink: string;
    copyright: string;
    scheduleNote: string;
  };
  preferences: {
    title: string;
    subtitle: string;
    languageSection: string;
    languageAuto: string;
    detectedSystem: string;
    themeSection: string;
    themeAuto: string;
    themeLight: string;
    themeDark: string;
    motionSection: string;
    tickerPauseLabel: string;
    tickerPauseDesc: string;
    reducedMotionActive: string;
    privacySection: string;
    essentialCookiesTitle: string;
    essentialCookiesDesc: string;
    alwaysOn: string;
    embedsConsentTitle: string;
    embedsConsentDesc: string;
    trackingStatus: string;
    saveClose: string;
    savedNotice: string;
  };
  media: {
    playVideo: string;
    pauseVideo: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    captions: string;
    speed: string;
    loopBadge: string;
    playClip: string;
    pauseClip: string;
    embedLoadTitle: string;
    embedPrivacyNote: string;
    embedLoadButton: string;
    galleryPrev: string;
    galleryNext: string;
  };
  states: {
    notFoundTitle: string;
    notFoundDesc: string;
    backHome: string;
    errorTitle: string;
    errorDesc: string;
    retry: string;
  };
}

const ptBR: Dictionary = {
  siteTagline: 'Contexto, fontes primárias e zero clickbait.',
  skipToContent: 'Ir para o conteúdo',
  editionLabel: 'Edição nº',
  utility: {
    search: 'Buscar',
    searchAria: 'Buscar matérias (Ctrl+K)',
    themeAria: 'Alternar tema claro/escuro',
    preferences: 'Preferências',
    preferencesAria: 'Abrir preferências de idioma, tema e privacidade',
    newsletter: 'Newsletter',
    language: 'Idioma',
    menu: 'Abrir menu',
    closeMenu: 'Fechar menu',
  },
  nav: {
    home: 'Capa',
    games: 'Games',
    cinema: 'Cinema',
    series: 'Séries',
    tecnologia: 'Tecnologia',
    reviews: 'Reviews',
    more: 'Mais',
    about: 'Sobre e política editorial',
    team: 'Equipe e transparência',
    corrections: 'Correções',
    accessibility: 'Acessibilidade',
    searchPage: 'Busca completa',
    contact: 'Contato',
    rss: 'Feed RSS',
  },
  ticker: {
    label: 'EM PAUTA',
    ariaLabel: 'Em pauta agora',
    pause: 'Pausar ticker',
    resume: 'Retomar ticker',
  },
  home: {
    leadLabel: 'Manchete principal',
    columnHeading: 'Na edição',
    secondaryHeading: 'Em destaque',
    trendingHeading: 'Em alta',
    reviewHeading: 'Review da semana',
    latestHeading: 'Últimas matérias',
    serviceHeading: 'Serviço editorial',
    allSections: 'Todas',
    readFullReview: 'Ler a review completa',
    noStoriesInSection: 'Ainda não há matérias nesta editoria. As próximas entram na curadoria da semana.',
    minRead: 'min de leitura',
    byAuthor: 'Por',
    updatedLabel: 'Atualizado',
    revisitedLabel: 'Revisitado',
    editionCountSuffix: 'matérias nesta edição',
    densityLabel: {
      rich: 'Edição completa',
      medium: 'Edição semanal',
      lean: 'Edição enxuta',
    },
    briefingTitle: 'Briefing de Sábado',
    briefingDesc: 'Curadoria semanal com as fontes oficiais que orientam a pauta do Aether Geek.',
    calendarTitle: 'Política de datas',
    calendarDesc: 'Diferenciamos publicado, atualizado e revisitado. Nada volta para a capa disfarçado de novo.',
    transparencyTitle: 'Compromisso de fontes',
    transparencyDesc: 'Toda matéria nasce de fonte primária verificável, listada ao final do texto.',
  },
  article: {
    primarySources: 'Fontes primárias',
    primaryBadge: 'PRIMÁRIA',
    secondaryBadge: 'COMPLEMENTAR',
    sourcesNote: 'Curadoria humana com apoio de IA (Atlas/Muse), sempre a partir das fontes verificáveis abaixo.',
    howWeWork: 'Como trabalhamos',
    coverPhoto: 'Crédito',
    correctionsTitle: 'Registro de correções',
    verdictTitle: 'Veredito',
    pros: 'Prós',
    cons: 'Contras',
    related: 'Leia também',
    share: 'Compartilhar',
    linkCopied: 'Link copiado para a área de transferência.',
    scoreOutOfTen: 'de 10',
    saveStory: 'Salvar matéria',
    removeSaved: 'Remover dos salvos',
    savedToast: 'Matéria salva para ler depois.',
    removedToast: 'Matéria removida dos salvos.',
    publishedOn: 'Publicado em',
    updatedOn: 'Atualizado em',
    revisitedOn: 'Revisitado em',
    editorialNote: 'Nota editorial',
  },
  search: {
    dialogLabel: 'Buscar matérias',
    placeholder: 'Buscar por jogo, filme, série, hardware...',
    resultsSingular: 'resultado',
    resultsPlural: 'resultados',
    emptyTitle: 'Nada encontrado para este termo',
    emptyDesc: 'Tente o nome de um jogo, estúdio, filme, série ou editoria.',
    viewAllPage: 'Abrir página completa de busca',
    keyboardHint: '↑↓ navegar · Enter abrir · Esc fechar',
  },
  newsletter: {
    title: 'O Briefing de Sábado, direto na sua caixa',
    description:
      'Toda semana, o que realmente importa em games, cinema, séries e tecnologia — com contexto, links de fontes primárias e zero clickbait.',
    emailLabel: 'Seu e-mail',
    emailPlaceholder: 'seu@email.com',
    submit: 'Assinar grátis',
    sending: 'Enviando...',
    consentPrefix:
      'Aceito receber a newsletter do Aether Geek (double opt-in, cancelamento em 1 clique), conforme a',
    privacyLink: 'Política de Privacidade (LGPD)',
    confirmedSuffix: 'Verifique sua caixa de entrada para confirmar a assinatura (double opt-in).',
    errorFallback: 'Não foi possível concluir agora.',
    doubleOptInNote: 'Base legal: consentimento explícito (LGPD, Art. 7º, I). Zero spam.',
  },
  footer: {
    sectionsTitle: 'Editorias',
    aboutTitle: 'O Aether Geek',
    legalTitle: 'Legal e conformidade',
    followTitle: 'Seguir',
    aboutPolicy: 'Sobre e política editorial',
    teamLink: 'Equipe e autoria',
    correctionsLink: 'Correções',
    contactLink: 'Contato',
    privacyLink: 'Privacidade (LGPD)',
    termsLink: 'Termos de Uso',
    cookiePreferences: 'Preferências de cookies',
    accessibilityLink: 'Acessibilidade (WCAG 2.2 AA)',
    sitemapLink: 'Mapa do site',
    rssLink: 'Feed RSS',
    newsletterLink: 'Newsletter',
    copyright: '© 2026 Aether Geek — Jornalismo de cultura pop e tecnologia.',
    scheduleNote: 'Edições semanais com fontes primárias e política de correções aberta.',
  },
  preferences: {
    title: 'Preferências do site',
    subtitle: 'Ajuste idioma, aparência, movimento e privacidade. Salvo apenas no seu navegador.',
    languageSection: 'Idioma da interface',
    languageAuto: 'Automático (idioma do sistema)',
    detectedSystem: 'Detectado no sistema',
    themeSection: 'Aparência',
    themeAuto: 'Automático (sistema)',
    themeLight: 'Papel (Claro)',
    themeDark: 'CRT (Noite)',
    motionSection: 'Movimento e leitura',
    tickerPauseLabel: 'Manter ticker "Em pauta" pausado',
    tickerPauseDesc: 'Exibe a faixa editorial parada por padrão em todas as páginas.',
    reducedMotionActive: 'Preferência do sistema para movimento reduzido está ativa.',
    privacySection: 'Privacidade e Cookies (LGPD)',
    essentialCookiesTitle: 'Preferências essenciais (local)',
    essentialCookiesDesc: 'Armazena idioma, tema, matérias salvas e pausa do ticker. Sem rastreamento.',
    alwaysOn: 'Sempre ativo',
    embedsConsentTitle: 'Embeds externos sob demanda (YouTube / Vimeo)',
    embedsConsentDesc: 'Por padrão, iframes de terceiros só carregam quando você clicar. Ative para lembrar.',
    trackingStatus: 'Cookies de rastreamento / anúncios: desativados (0 rastreadores de terceiros).',
    saveClose: 'Concluir',
    savedNotice: 'Preferências atualizadas.',
  },
  media: {
    playVideo: 'Reproduzir vídeo',
    pauseVideo: 'Pausar vídeo',
    mute: 'Silenciar',
    unmute: 'Ativar som',
    fullscreen: 'Tela cheia',
    captions: 'Legendas',
    speed: 'Velocidade',
    loopBadge: 'CLIPE EM LOOP',
    playClip: 'Reproduzir clipe',
    pauseClip: 'Pausar clipe',
    embedLoadTitle: 'Conteúdo externo incorporado',
    embedPrivacyNote:
      'Para proteger sua privacidade (LGPD), este player externo só é carregado após o seu clique.',
    embedLoadButton: 'Carregar vídeo externo',
    galleryPrev: 'Imagem anterior',
    galleryNext: 'Próxima imagem',
  },
  states: {
    notFoundTitle: 'Página fora de edição',
    notFoundDesc: 'O endereço procurado não existe ou foi arquivado. Volte à capa ou use a busca.',
    backHome: 'Voltar para a capa',
    errorTitle: 'Não foi possível carregar este bloco',
    errorDesc: 'Tente novamente em instantes. O restante da edição segue disponível.',
    retry: 'Tentar de novo',
  },
};

const en: Dictionary = {
  siteTagline: 'Context, primary sources, and zero clickbait.',
  skipToContent: 'Skip to content',
  editionLabel: 'Edition #',
  utility: {
    search: 'Search',
    searchAria: 'Search stories (Ctrl+K)',
    themeAria: 'Toggle light/dark theme',
    preferences: 'Preferences',
    preferencesAria: 'Open language, theme, and privacy preferences',
    newsletter: 'Newsletter',
    language: 'Language',
    menu: 'Open menu',
    closeMenu: 'Close menu',
  },
  nav: {
    home: 'Front Page',
    games: 'Games',
    cinema: 'Cinema',
    series: 'Series',
    tecnologia: 'Tech',
    reviews: 'Reviews',
    more: 'More',
    about: 'About & editorial policy',
    team: 'Team & transparency',
    corrections: 'Corrections',
    accessibility: 'Accessibility',
    searchPage: 'Full search',
    contact: 'Contact',
    rss: 'RSS Feed',
  },
  ticker: {
    label: 'ON THE WIRE',
    ariaLabel: 'Featured stories ticker',
    pause: 'Pause ticker',
    resume: 'Resume ticker',
  },
  home: {
    leadLabel: 'Lead story',
    columnHeading: 'In this edition',
    secondaryHeading: 'Featured',
    trendingHeading: 'Trending',
    reviewHeading: 'Review of the week',
    latestHeading: 'Latest stories',
    serviceHeading: 'Editorial desk',
    allSections: 'All',
    readFullReview: 'Read full review',
    noStoriesInSection: 'No stories in this section yet. New coverage joins with the weekly briefing.',
    minRead: 'min read',
    byAuthor: 'By',
    updatedLabel: 'Updated',
    revisitedLabel: 'Revisited',
    editionCountSuffix: 'stories in this edition',
    densityLabel: {
      rich: 'Full edition',
      medium: 'Weekly edition',
      lean: 'Compact edition',
    },
    briefingTitle: 'Saturday Briefing',
    briefingDesc: 'Weekly curation grounded in official primary sources that guide Aether Geek coverage.',
    calendarTitle: 'Dating policy',
    calendarDesc: 'We distinguish published, updated, and revisited dates. No old piece returns disguised as new.',
    transparencyTitle: 'Primary sources pledge',
    transparencyDesc: 'Every story cites verifiable primary sources listed directly below the article.',
  },
  article: {
    primarySources: 'Primary sources',
    primaryBadge: 'PRIMARY',
    secondaryBadge: 'SECONDARY',
    sourcesNote: 'Human editorial curation supported by AI (Atlas/Muse), grounded in the verifiable sources below.',
    howWeWork: 'How we work',
    coverPhoto: 'Credit',
    correctionsTitle: 'Corrections log',
    verdictTitle: 'Verdict',
    pros: 'Pros',
    cons: 'Cons',
    related: 'Related stories',
    share: 'Share',
    linkCopied: 'Link copied to clipboard.',
    scoreOutOfTen: 'out of 10',
    saveStory: 'Save story',
    removeSaved: 'Remove from saved',
    savedToast: 'Story saved for later.',
    removedToast: 'Story removed from saved.',
    publishedOn: 'Published',
    updatedOn: 'Updated',
    revisitedOn: 'Revisited',
    editorialNote: 'Editorial note',
  },
  search: {
    dialogLabel: 'Search stories',
    placeholder: 'Search by game, film, series, hardware...',
    resultsSingular: 'result',
    resultsPlural: 'results',
    emptyTitle: 'Nothing matched that query',
    emptyDesc: 'Try a game, studio, film, series, or section name.',
    viewAllPage: 'Open full search page',
    keyboardHint: '↑↓ navigate · Enter open · Esc close',
  },
  newsletter: {
    title: 'The Saturday Briefing, straight to your inbox',
    description:
      'Every week, what actually matters in games, cinema, series, and tech — with context, primary sources, and zero clickbait.',
    emailLabel: 'Your email',
    emailPlaceholder: 'you@email.com',
    submit: 'Subscribe free',
    sending: 'Sending...',
    consentPrefix:
      'I agree to receive the Aether Geek newsletter (double opt-in, 1-click unsubscribe), under the',
    privacyLink: 'Privacy Policy (LGPD)',
    confirmedSuffix: 'Check your inbox to confirm your subscription (double opt-in).',
    errorFallback: 'Could not complete your request right now.',
    doubleOptInNote: 'Legal basis: explicit consent (Brazilian LGPD Art. 7, I). Zero spam.',
  },
  footer: {
    sectionsTitle: 'Sections',
    aboutTitle: 'Aether Geek',
    legalTitle: 'Legal & compliance',
    followTitle: 'Follow',
    aboutPolicy: 'About & editorial policy',
    teamLink: 'Team & authorship',
    correctionsLink: 'Corrections',
    contactLink: 'Contact',
    privacyLink: 'Privacy (LGPD)',
    termsLink: 'Terms of Use',
    cookiePreferences: 'Cookie preferences',
    accessibilityLink: 'Accessibility (WCAG 2.2 AA)',
    sitemapLink: 'Sitemap',
    rssLink: 'RSS Feed',
    newsletterLink: 'Newsletter',
    copyright: '© 2026 Aether Geek — Pop culture and technology journalism.',
    scheduleNote: 'Weekly editions backed by primary sources and an open corrections policy.',
  },
  preferences: {
    title: 'Site preferences',
    subtitle: 'Adjust language, appearance, motion, and privacy. Stored locally in your browser only.',
    languageSection: 'Interface language',
    languageAuto: 'Automatic (system language)',
    detectedSystem: 'Detected from system',
    themeSection: 'Appearance',
    themeAuto: 'Automatic (system)',
    themeLight: 'Paper (Light)',
    themeDark: 'CRT (Dark)',
    motionSection: 'Motion & reading',
    tickerPauseLabel: 'Keep "On the wire" ticker paused',
    tickerPauseDesc: 'Displays the headline ticker paused by default across pages.',
    reducedMotionActive: 'System reduced-motion preference is currently active.',
    privacySection: 'Privacy & Cookies (LGPD)',
    essentialCookiesTitle: 'Essential local preferences',
    essentialCookiesDesc: 'Stores language, theme, saved stories, and ticker pause. Zero tracking.',
    alwaysOn: 'Always on',
    embedsConsentTitle: 'External embeds on demand (YouTube / Vimeo)',
    embedsConsentDesc: 'By default, third-party iframes load only when clicked. Enable to remember.',
    trackingStatus: 'Tracking / ad cookies: disabled (0 third-party trackers).',
    saveClose: 'Done',
    savedNotice: 'Preferences updated.',
  },
  media: {
    playVideo: 'Play video',
    pauseVideo: 'Pause video',
    mute: 'Mute',
    unmute: 'Unmute',
    fullscreen: 'Fullscreen',
    captions: 'Captions',
    speed: 'Speed',
    loopBadge: 'LOOP CLIP',
    playClip: 'Play clip',
    pauseClip: 'Pause clip',
    embedLoadTitle: 'Embedded external media',
    embedPrivacyNote:
      'To protect your privacy (LGPD), this third-party player loads only after you click.',
    embedLoadButton: 'Load external video',
    galleryPrev: 'Previous image',
    galleryNext: 'Next image',
  },
  states: {
    notFoundTitle: 'Page out of print',
    notFoundDesc: 'The requested page does not exist or has been archived. Return to the front page or search.',
    backHome: 'Back to front page',
    errorTitle: 'Unable to load this section',
    errorDesc: 'Please try again shortly. The rest of the edition remains available.',
    retry: 'Try again',
  },
};

const es: Dictionary = {
  siteTagline: 'Contexto, fuentes primarias y cero clickbait.',
  skipToContent: 'Ir al contenido',
  editionLabel: 'Edición n.º',
  utility: {
    search: 'Buscar',
    searchAria: 'Buscar artículos (Ctrl+K)',
    themeAria: 'Cambiar tema claro/oscuro',
    preferences: 'Preferencias',
    preferencesAria: 'Abrir preferencias de idioma, tema y privacidad',
    newsletter: 'Boletín',
    language: 'Idioma',
    menu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
  },
  nav: {
    home: 'Portada',
    games: 'Videojuegos',
    cinema: 'Cine',
    series: 'Series',
    tecnologia: 'Tecnología',
    reviews: 'Reseñas',
    more: 'Más',
    about: 'Sobre y política editorial',
    team: 'Equipo y transparencia',
    corrections: 'Correcciones',
    accessibility: 'Accesibilidad',
    searchPage: 'Búsqueda completa',
    contact: 'Contacto',
    rss: 'Feed RSS',
  },
  ticker: {
    label: 'EN PAUTA',
    ariaLabel: 'Titulares destacados',
    pause: 'Pausar ticker',
    resume: 'Reanudar ticker',
  },
  home: {
    leadLabel: 'Noticia principal',
    columnHeading: 'En esta edición',
    secondaryHeading: 'Destacados',
    trendingHeading: 'En tendencia',
    reviewHeading: 'Reseña de la semana',
    latestHeading: 'Últimos artículos',
    serviceHeading: 'Servicio editorial',
    allSections: 'Todas',
    readFullReview: 'Leer la reseña completa',
    noStoriesInSection: 'Aún no hay artículos en esta sección. Los próximos llegan con el resumen semanal.',
    minRead: 'min de lectura',
    byAuthor: 'Por',
    updatedLabel: 'Actualizado',
    revisitedLabel: 'Revisado',
    editionCountSuffix: 'artículos en esta edición',
    densityLabel: {
      rich: 'Edición completa',
      medium: 'Edición semanal',
      lean: 'Edición concisa',
    },
    briefingTitle: 'Briefing del Sábado',
    briefingDesc: 'Curaduría semanal con fuentes oficiales que guían la agenda de Aether Geek.',
    calendarTitle: 'Política de fechas',
    calendarDesc: 'Distinguimos publicado, actualizado y revisado. Ningún texto antiguo vuelve disfrazado de nuevo.',
    transparencyTitle: 'Compromiso de fuentes',
    transparencyDesc: 'Cada artículo cita fuentes primarias verificables al final del texto.',
  },
  article: {
    primarySources: 'Fuentes primarias',
    primaryBadge: 'PRIMARIA',
    secondaryBadge: 'SECUNDARIA',
    sourcesNote: 'Curaduría humana con apoyo de IA (Atlas/Muse), siempre a partir de las fuentes verificables abajo.',
    howWeWork: 'Cómo trabajamos',
    coverPhoto: 'Crédito',
    correctionsTitle: 'Registro de correcciones',
    verdictTitle: 'Veredicto',
    pros: 'A favor',
    cons: 'En contra',
    related: 'También te puede interesar',
    share: 'Compartir',
    linkCopied: 'Enlace copiado al portapapeles.',
    scoreOutOfTen: 'de 10',
    saveStory: 'Guardar artículo',
    removeSaved: 'Quitar de guardados',
    savedToast: 'Artículo guardado para leer después.',
    removedToast: 'Artículo quitado de guardados.',
    publishedOn: 'Publicado el',
    updatedOn: 'Actualizado el',
    revisitedOn: 'Revisado el',
    editorialNote: 'Nota editorial',
  },
  search: {
    dialogLabel: 'Buscar artículos',
    placeholder: 'Buscar por juego, película, serie, hardware...',
    resultsSingular: 'resultado',
    resultsPlural: 'resultados',
    emptyTitle: 'Sin resultados para este término',
    emptyDesc: 'Prueba con el nombre de un juego, estudio, película, serie o sección.',
    viewAllPage: 'Abrir búsqueda completa',
    keyboardHint: '↑↓ navegar · Enter abrir · Esc cerrar',
  },
  newsletter: {
    title: 'El Briefing del Sábado, directo en tu correo',
    description:
      'Cada semana, lo que importa en videojuegos, cine, series y tecnología — con contexto, fuentes primarias y cero clickbait.',
    emailLabel: 'Tu correo',
    emailPlaceholder: 'tu@correo.com',
    submit: 'Suscribirse gratis',
    sending: 'Enviando...',
    consentPrefix:
      'Acepto recibir el boletín de Aether Geek (doble confirmación, baja en 1 clic), según la',
    privacyLink: 'Política de Privacidad (LGPD)',
    confirmedSuffix: 'Revisa tu bandeja de entrada para confirmar tu suscripción (double opt-in).',
    errorFallback: 'No se pudo completar ahora.',
    doubleOptInNote: 'Base legal: consentimiento explícito (LGPD Art. 7, I). Cero spam.',
  },
  footer: {
    sectionsTitle: 'Secciones',
    aboutTitle: 'Aether Geek',
    legalTitle: 'Legal y cumplimiento',
    followTitle: 'Seguir',
    aboutPolicy: 'Sobre y política editorial',
    teamLink: 'Equipo y autoría',
    correctionsLink: 'Correcciones',
    contactLink: 'Contacto',
    privacyLink: 'Privacidad (LGPD)',
    termsLink: 'Términos de Uso',
    cookiePreferences: 'Preferencias de cookies',
    accessibilityLink: 'Accesibilidad (WCAG 2.2 AA)',
    sitemapLink: 'Mapa del sitio',
    rssLink: 'Feed RSS',
    newsletterLink: 'Boletín',
    copyright: '© 2026 Aether Geek — Periodismo de cultura pop y tecnología.',
    scheduleNote: 'Ediciones semanales con fuentes primarias y registro abierto de correcciones.',
  },
  preferences: {
    title: 'Preferencias del sitio',
    subtitle: 'Ajusta idioma, apariencia, movimiento y privacidad. Guardado solo en tu navegador.',
    languageSection: 'Idioma de la interfaz',
    languageAuto: 'Automático (idioma del sistema)',
    detectedSystem: 'Detectado en el sistema',
    themeSection: 'Apariencia',
    themeAuto: 'Automático (sistema)',
    themeLight: 'Papel (Claro)',
    themeDark: 'CRT (Oscuro)',
    motionSection: 'Movimiento y lectura',
    tickerPauseLabel: 'Mantener el ticker "En pauta" pausado',
    tickerPauseDesc: 'Muestra la barra de titulares detenida por defecto en todas las páginas.',
    reducedMotionActive: 'La preferencia del sistema para movimiento reducido está activa.',
    privacySection: 'Privacidad y Cookies (LGPD)',
    essentialCookiesTitle: 'Preferencias esenciales (local)',
    essentialCookiesDesc: 'Guarda idioma, tema, guardados y pausa del ticker. Sin rastreo.',
    alwaysOn: 'Siempre activo',
    embedsConsentTitle: 'Incrustaciones externas bajo demanda (YouTube / Vimeo)',
    embedsConsentDesc: 'Por defecto, los iframes de terceros solo cargan al hacer clic.',
    trackingStatus: 'Cookies de rastreo / publicidad: desactivadas (0 rastreadores de terceros).',
    saveClose: 'Listo',
    savedNotice: 'Preferencias actualizadas.',
  },
  media: {
    playVideo: 'Reproducir video',
    pauseVideo: 'Pausar video',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    fullscreen: 'Pantalla completa',
    captions: 'Subtítulos',
    speed: 'Velocidad',
    loopBadge: 'CLIP EN BUCLE',
    playClip: 'Reproducir clip',
    pauseClip: 'Pausar clip',
    embedLoadTitle: 'Contenido externo incrustado',
    embedPrivacyNote:
      'Para proteger tu privacidad (LGPD), este reproductor externo solo se carga tras tu clic.',
    embedLoadButton: 'Cargar video externo',
    galleryPrev: 'Imagen anterior',
    galleryNext: 'Imagen siguiente',
  },
  states: {
    notFoundTitle: 'Página fuera de edición',
    notFoundDesc: 'La dirección solicitada no existe o fue archivada. Vuelve a la portada o usa la búsqueda.',
    backHome: 'Volver a la portada',
    errorTitle: 'No se pudo cargar este bloque',
    errorDesc: 'Inténtalo de nuevo en unos instantes. El resto de la edición sigue disponible.',
    retry: 'Intentar de nuevo',
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = {
  'pt-BR': ptBR,
  en,
  es,
};
