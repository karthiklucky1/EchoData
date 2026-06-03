import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, hint, error, id, className = '', ...rest },
  ref
) {
  const inputId = id || rest.name;
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink-800 mb-1.5">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-ink-900 placeholder:text-ink-400 shadow-sm transition focus:border-brand-500 focus:ring-1 focus:ring-brand-500 disabled:bg-ink-50 disabled:text-ink-400 ${
          error ? 'border-red-400' : 'border-ink-200'
        }`}
        {...rest}
      />
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-ink-500">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;
