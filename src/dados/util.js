export function gerarSlug(nome, cursos) {
  const base =
    nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'curso';
  let slug = base;
  let contador = 2;
  while (cursos.some((c) => c.slug === slug)) {
    slug = `${base}-${contador}`;
    contador += 1;
  }
  return slug;
}

export function novoId(prefixo) {
  return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
