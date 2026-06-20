export function scrollToCrudForm() {
  requestAnimationFrame(() => {
    document
      .getElementById('crud-form-panel')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
