/** Ambil satu halaman tanpa clone, wrap-around, atau pencerminan. */
export function getHeroPage(students, page, count) {
  const size = Math.max(1, Math.floor(count));
  const pages = Math.max(1, Math.ceil(students.length / size));
  const index = Math.max(0, Math.min(Math.floor(page), pages - 1));
  return { items: students.slice(index * size, (index + 1) * size), page: index, pages };
}
