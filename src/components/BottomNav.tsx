'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Navegação inferior mobile (adaptada do BottomNav do KKMovies, sem blur pesado). */
const ITEMS = [
  { href: '/', label: 'Início' },
  { href: '/editoria/games', label: 'Games' },
  { href: '/editoria/cinema', label: 'Cinema' },
  { href: '/editoria/reviews', label: 'Reviews' },
  { href: '/sobre', label: 'Sobre' },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal mobile"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-panel lg:hidden"
    >
      <ul className="mx-auto flex max-w-shell items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center px-3 py-3 text-[13px] font-medium ${
                  active ? 'text-accent' : 'text-secondary'
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
