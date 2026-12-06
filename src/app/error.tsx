'use client';

import { ErrorState } from '@/design-system/ui/ErrorState';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto my-16 max-w-xl">
      <ErrorState
        title="Não foi possível carregar esta página"
        description="Ocorreu uma falha temporária ao montar esta edição. Tente recarregar o bloco abaixo."
        retryLabel="Tentar de novo"
        onRetry={reset}
      />
    </div>
  );
}
