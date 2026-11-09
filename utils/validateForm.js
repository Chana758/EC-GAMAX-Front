/**
 * Simple field validators shared across Login, Register, and Contact forms.
 */
export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const passwordRules = (p = "") => ({
  length: p.length >= 8,
  letter: /[A-Za-z]/.test(p),
  number: /\d/.test(p),
});

export const isValidPassword = (p) => {
  const r = passwordRules(p);
  return r.length && r.letter && r.number;
};

export const isRequired = (value) => value.trim().length > 0;