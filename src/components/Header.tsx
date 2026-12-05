import Link from 'next/link';
import { EDITORIAS, accentVar, getSearchIndex } from '@/lib/content';
import Logo from './Logo';
import SearchModal from './SearchModal';
import ThemeToggle from './ThemeToggle';

/**
 * Header Neo-Retrô Editorial: barra fixa com moldura de 1px.
 * É um dos 3 únicos usos de backdrop-filter do site (regra de performance).
 */
export default function Header() {
  const index = getSearchIndex();
  return (
    <header className="glass sticky top-0 z-[60]">
      <div className="wrap flex min-h-[64px] flex-wrap items-center gap-x-3 gap-y-1 py-2">
        <Link href="/" aria-label="Aether Geek — página inicial" className="shrink-0">
          <Logo />
        </Link>
        <nav
          aria-label="Editorias"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto lg:order-none lg:ml-4 lg:w-auto lg:flex-1"
        >
          {EDITORIAS.map((e) => (
            <Link
              key={e.slug}
              href={`/editoria/${e.slug}`}
              style={{ '--c': accentVar(e.accent) } as React.CSSProperties}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[0.92rem] font-semibold text-secondary transition-colors hover:text-primary lg:min-h-[40px]"
            >
              {e.name}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SearchModal index={index} />
          <ThemeToggle />
          <a
            href="#newsletter"
            className="btn-pixel pri hidden min-h-[44px] sm:inline-flex"
          >
            Newsletter
          </a>
        </div>
      </div>
    </header>
  );
}
