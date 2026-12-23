import { useState } from 'react';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validação no estilo do site, no lugar do balão padrão do navegador */
export function useFieldErrors(messages) {
  const [errors, setErrors] = useState({});

  /** fields: { idDoCampo: [valor, 'text' | 'email'] }. Devolve true se está tudo preenchido */
  const check = (fields) => {
    const found = {};
    Object.entries(fields).forEach(([id, [value, type]]) => {
      if (!value.trim()) found[id] = 'required';
      else if (type === 'email' && !EMAIL.test(value.trim())) found[id] = 'email';
    });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const clear = (id) => setErrors(({ [id]: _, ...rest }) => rest);

  const field = (id) => ({
    'aria-required': true,
    'aria-invalid': errors[id] ? true : undefined,
    'aria-describedby': errors[id] ? `${id}-err` : undefined,
  });

  const hint = (id) =>
    errors[id] ? (
      <p className="field-err" id={`${id}-err`} role="alert">
        {messages[errors[id]]}
      </p>
    ) : null;

  return { check, clear, field, hint, reset: () => setErrors({}) };
}
