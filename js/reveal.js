// Things marked .reveal drift in the first time they come into view.
// With reduced motion, or no IntersectionObserver, they are simply there.
(() => {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        items.forEach(el => el.classList.add('is-in'));
        return;
    }
    const seen = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add('is-in');
            seen.unobserve(e.target);
        });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach(el => seen.observe(el));
})();
