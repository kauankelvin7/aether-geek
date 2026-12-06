import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'ember';
  size?: 'sm' | 'md';
}

/**
 * Botão editorial Aether DS: zero border-radius, zero sombra,
 * filete nítido de 1px, curva orgânica (< 250ms) e feedback tátil active:scale-[0.97].
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  const variantClasses =
    variant === 'primary'
      ? 'border border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)] hover:bg-[var(--ink-2)]'
      : variant === 'ember'
        ? 'border border-[var(--ember)] bg-[var(--ember)] text-[var(--on-ember)] hover:opacity-90'
        : variant === 'ghost'
          ? 'border border-transparent bg-transparent text-[var(--ink-2)] hover:border-[var(--rule)] hover:text-[var(--ink)]'
          : 'border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]';

  const sizeClasses =
    size === 'sm'
      ? 'min-h-[44px] px-3.5 py-2 text-[0.8125rem]'
      : 'min-h-[44px] px-4 py-2 text-[0.875rem]';

  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-sans font-semibold leading-none transition-[background-color,border-color,color,opacity,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${sizeClasses} ${className}`}
      {...rest}
    />
  );
});
