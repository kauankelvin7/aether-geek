import Link from 'next/link';
import { EmptyState } from '@/design-system/ui/EmptyState';

export default function NotFound() {
  return (
    <div className="mx-auto my-16 max-w-2xl">
      <EmptyState
        variant="not-found"
        title="404 — Página fora de edição"
        description="O endereço procurado não existe ou foi arquivado. Volte à capa do jornal ou use a busca para localizar a matéria."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-[var(--ink)] px-5 py-2 font-sans text-sm font-semibold text-[var(--on-ink)] hover:bg-[var(--ink-2)]"
            >
              Voltar para a capa
            </Link>
            <Link
              href="/busca"
              className="inline-flex min-h-[44px] items-center border border-[var(--rule)] bg-[var(--paper)] px-5 py-2 font-sans text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            >
              Buscar no arquivo
            </Link>
          </div>
        }
      />
    </div>
  );
}
