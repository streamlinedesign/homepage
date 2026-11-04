// HR / EN switch. Every translated text is here; the page marks them with
// data-i18n (text), data-i18n-aria-label and data-i18n-content (attributes).
// Names that are the same in both languages (Eat the king, Blueprint) are not in here.
// English is the default; the choice is remembered in localStorage.
// \u00a0 is a non-breaking space: it keeps the last two words together (no widows).
(() => {
    const TEXT = {
        hr: {
            meta: 'Streamline: skup digitalnih alata za lokalne biznise i medije.',
            language: 'Jezik',
            zoom: 'Zumiranje',
            zoomOut: 'Umanji',
            zoomIn: 'Uvećaj',
            theme: 'Promijeni temu',
            lock: 'Zaključaj prikaz',
            projects: 'Projekti',
            menuName: 'Izrada cjenika',
            menuDesc: 'Digitalni i fizički paketi brendiranja za kafiće, restorane i\u00a0klubove.',
            pressName: 'Digitalni dnevni tisak',
            pressDesc: 'Dnevni agregat novosti i\u00a0igrice.',
            chessDesc: 'Šah u magli rata. Pobjeđuješ kad pojedeš\u00a0kralja.',
            piecesName: 'Figure za Eat the king',
            piecesAlt: 'Kralj, kraljica, top, lovac, skakač i pješak, bijeli i crni',
            piecesDesc: 'Vlastiti set figura za igru, u boji papira i\u00a0tinte.',
            paperDesc: 'CSS UI kit u stilu tehničkog nacrta, bez\u00a0JavaScripta.',
            boardDesc: 'Beskrajna ploča na kojoj se logički dijelovi spajaju\u00a0žicama.',
            contact: 'Kontakt',
        },
        en: {
            meta: 'Streamline: a suite of digital tools for local businesses and media.',
            language: 'Language',
            zoom: 'Zoom',
            zoomOut: 'Zoom out',
            zoomIn: 'Zoom in',
            theme: 'Toggle theme',
            lock: 'Lock the view',
            projects: 'Projects',
            menuName: 'Menu packages',
            menuDesc: 'Digital and physical branding packages for cafés, restaurants and\u00a0clubs.',
            pressName: 'Digital daily press',
            pressDesc: 'Daily news aggregator and\u00a0games.',
            chessDesc: 'Chess in fog of war. You win by taking the\u00a0king.',
            piecesName: 'Eat the king pieces',
            piecesAlt: 'King, queen, rook, bishop, knight and pawn, in white and black',
            piecesDesc: "The game's own piece set, drawn in paper and\u00a0ink.",
            paperDesc: 'A CSS UI kit drawn like a technical drawing, no JavaScript\u00a0needed.',
            boardDesc: 'An endless board where logic parts are wired\u00a0together.',
            contact: 'Contact',
        },
    };

    const radios = document.querySelectorAll('input[name="lang"]');

    function set(lang) {
        const t = TEXT[lang] || TEXT.en;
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

    let saved = null;
    try { saved = localStorage.lang; } catch { }
    set(TEXT[saved] ? saved : 'en');
})();
