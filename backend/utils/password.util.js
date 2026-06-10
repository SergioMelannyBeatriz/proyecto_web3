export const getPasswordStrength = (password) => {
  if (!password || password.length < 6) {
    return 'débil';
  }

  const checks = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;

  if (score <= 1) return 'débil';
  if (score === 2 || score === 3) return 'media';
  return 'fuerte';
};
