// HR / EN switch. Every translated text is here; the page marks them with
// data-i18n (text), data-i18n-aria-label and data-i18n-content (attributes).
// Names that are the same in both languages (Eat the king, Hermes, Triton, Blueprint CSS) are not in here.
// The page is English only for now: the switch in index.html is `hidden`, and
// while it is, English is used whatever was chosen before. A text with no
// Croatian version yet falls back to English.
// \u00a0 is a non-breaking space: it keeps the last two words together (no widows).
(() => {
    const TEXT = {
        hr: {
            language: 'Jezik',
            theme: 'Promijeni temu',
            chessDesc: 'Šah u magli rata. Pobijedi tako da pojedeš\u00a0kralja.',
            blueprintDesc: 'CSS UI kit u stilu tehničkog nacrta, bez\u00a0JavaScripta.',
            contact: 'Kontakt',
        },
        en: {
            meta: 'Streamline: building opinionated tools, games and interfaces.',
            language: 'Language',
            theme: 'Toggle theme',
            // drafts: everything from here to `contact`, the slogan aside
            slogan: 'Building opinionated tools, games and interfaces',
            intro: 'An overview of Streamline and what we are building.',
            cta: 'See what we are building',
            etkLogoAlt: 'Eat the king logo: a king lying on its side',
            piecesAlt: 'King, queen, rook, bishop, knight and pawn, in white and black',
            bpLogoAlt: 'Blueprint CSS logo: a switch drawn on blueprint paper',
            tritonDesc: 'A file manager.',
            hermesDesc: 'A Rust UI library for Daedalus\u00a0OS.',
            chessDesc: 'Chess in the fog of war. Win by taking the\u00a0king.',
            blueprintDesc: 'A CSS UI kit drawn like a technical drawing, no JavaScript\u00a0needed.',
            contact: 'Contact',
        },
    };

    const radios = document.querySelectorAll('input[name="lang"]');

    function set(lang) {
        const t = { ...TEXT.en, ...TEXT[lang] };
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
        document.querySelectorAll('[data-i18n-aria-label]').forEach(el => el.setAttribute('aria-label', t[el.dataset.i18nAriaLabel]));
        document.querySelectorAll('[data-i18n-content]').forEach(el => el.setAttribute('content', t[el.dataset.i18nContent]));
        radios.forEach(r => { r.checked = r.value === lang; });
    }

    radios.forEach(r => r.addEventListener('change', () => {
        set(r.value);
        try { localStorage.lang = r.value; } catch { }
    }));

    const hidden = document.querySelector('.lang')?.hidden;
    let saved = null;
    try { saved = localStorage.lang; } catch { }
    set(!hidden && TEXT[saved] ? saved : 'en');
})();
