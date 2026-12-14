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
            chessDesc: 'Uhvati kralja u magli\u00a0rata.',
            blueprintDesc: 'CSS UI kit u stilu tehničkog nacrta, bez\u00a0JavaScripta.',
            inDev: 'U razvoju',
            contact: 'Kontakt',
        },
        en: {
            meta: 'Streamline: building opinionated tools, games and interfaces.',
            language: 'Language',
            theme: 'Toggle theme',
            // the intro line is still a draft; chessDesc is the game's own tagline (fow-chess web/src/i18n)
            slogan: 'Building opinionated tools, games and interfaces',
            intro: 'An overview of Streamline and what we are building.',
            cta: 'Our projects',
            etkLogoAlt: 'Eat the king logo: a king lying on its side',
            piecesAlt: 'King, queen, rook, bishop, knight and pawn, in white and black',
            bpLogoAlt: 'Blueprint CSS logo: a switch drawn on blueprint paper',
            tritonDesc: 'A file manager built with\u00a0Hermes.',
            inDev: 'In development',
            hermesDesc: 'A Rust UI\u00a0library.',
            chessDesc: 'Capture the king in the fog of\u00a0war.',
            blueprintDesc: 'A CSS UI kit drawn like a technical drawing, no JavaScript\u00a0needed.',
            contact: 'Contact',
        },
    };

    const radios = document.querySelectorAll('input[name="lang"]');

    function set(lang) {
        const t = { ...TEXT.en, ...TEXT[lang] };
        document.documentElement.lang = lang;
        // a key this file does not know leaves the text written in index.html as it is
        const each = (attr, put) => document.querySelectorAll(`[${attr}]`).forEach(el => {
            const text = t[el.getAttribute(attr)];
            if (text !== undefined) put(el, text);
        });
        each('data-i18n', (el, text) => { el.textContent = text; });
        each('data-i18n-aria-label', (el, text) => el.setAttribute('aria-label', text));
        each('data-i18n-content', (el, text) => el.setAttribute('content', text));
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
