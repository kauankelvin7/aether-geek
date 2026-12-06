import React from 'react';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/** Campo de texto editorial Aether DS: cantos retos, filete 1px, foco brasa 2px. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={`min-h-[44px] w-full border border-[var(--ink-3)] bg-[var(--paper)] px-3.5 py-2.5 font-sans text-[0.9375rem] text-[var(--ink)] placeholder:text-[var(--ink-3)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink)] ${className}`}
      {...rest}
    />
  );
});
