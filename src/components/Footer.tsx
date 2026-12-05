import Link from 'next/link';
import { EDITORIAS, accentVar } from '@/lib/content';
import Logo from './Logo';

const ASCII_SIG = String.raw`
   ▄▀█ █▀▀ ▀█▀ █ █ █▀▀ █▀█   █▀▀ █▀▀ █▀▀ █▄▀
   █▀█ ██▄  █  █▀█ ██▄ █▀▄   █▄█ ██▄ ██▄ █ █`.trim();

/** Rodapé editorial: Editorias dinâmicas, institucionais e assinatura ASCII discreta. */
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-panel pb-24 lg:pb-0">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-secondary">
            Cultura pop em alta definição. Games, cinema, séries e tecnologia com contexto, fontes
            primárias e zero clickbait.
          </p>
          <a href="/rss.xml" className="mt-4 inline-block font-mono text-sm text-accent hover:underline">
            Feed RSS
          </a>
        </div>
        <nav aria-label="Editorias do rodapé">
          <h2 className="font-mono text-[0.8rem] font-bold uppercase tracking-[0.08em] text-primary">
            Editorias
          </h2>
          <ul className="mt-4 space-y-2.5">
            {EDITORIAS.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/editoria/${e.slug}`}
                  className="font-mono text-sm text-secondary hover:text-primary"
                  style={{ '--c': accentVar(e.accent) } as React.CSSProperties}
                >
                  <span aria-hidden="true" style={{ color: accentVar(e.accent) }}>▸ </span>
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Institucional">
          <h2 className="font-mono text-[0.8rem] font-bold uppercase tracking-[0.08em] text-primary">
            O Aether Geek
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/sobre" className="text-secondary hover:text-primary">Sobre e Política Editorial</Link></li>
            <li><Link href="/contato" className="text-secondary hover:text-primary">Contato</Link></li>
            <li><Link href="/privacidade" className="text-secondary hover:text-primary">Privacidade (LGPD)</Link></li>
            <li><Link href="/termos" className="text-secondary hover:text-primary">Termos de Uso</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-mono text-[0.8rem] font-bold uppercase tracking-[0.08em] text-primary">
            No ar
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-secondary">
            Matérias novas toda semana, a partir da
            curadoria do Briefing Geek de sábado.
          </p>
          <p className="mt-3 text-sm text-secondary">
            Redação:{' '}
            <a href="mailto:redacao@aethergeek.com.br" className="text-accent hover:underline">
              redacao@aethergeek.com.br
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-line py-5">
        <div className="wrap flex flex-col items-center gap-3 text-center">
          <pre aria-hidden="true" className="ascii-sig">{ASCII_SIG}</pre>
          <p className="font-mono text-xs text-secondary">
            © 2026 Aether Geek — Cultura pop em alta definição.
          </p>
        </div>
      </div>
    </footer>
  );
}
