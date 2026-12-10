/** Generic client-side filter: buttons with data-filter toggle list items by data-category / data-access. */
document.querySelectorAll<HTMLElement>('[data-filter-group]').forEach((group) => {
  const attr = group.dataset.filterAttr || 'category';
  const scope = group.closest('section') ?? document;
  const items = () => Array.from(scope.querySelectorAll<HTMLElement>('[data-filter-list] > *'));
  const empty = scope.querySelector<HTMLElement>('[data-filter-empty]');
  group.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-filter]');
    if (!btn) return;
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const value = btn.dataset.filter!;
    let shown = 0;
    items().forEach((li) => {
      const match = value === '*' || li.dataset[attr] === value;
      li.hidden = !match;
      if (match) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  });
});
export {};
