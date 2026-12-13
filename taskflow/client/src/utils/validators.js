const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLogin = ({ email, password }) => {
  const e = {};
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email address';
  if (!password) e.password = 'Password is required';
  return e;
};

export const validateRegister = ({ name, email, password, confirm }) => {
  const e = {};
  if (!name.trim()) e.name = 'Name is required';
  else if (name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email address';
  if (!password) e.password = 'Password is required';
  else if (password.length < 8) e.password = 'Use at least 8 characters';
  else if (!/\d/.test(password) || !/[a-zA-Z]/.test(password)) e.password = 'Include letters and numbers';
  if (confirm !== password) e.confirm = 'Passwords do not match';
  return e;
};

export const validateEmailOnly = ({ email }) => {
  const e = {};
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email address';
  return e;
};
