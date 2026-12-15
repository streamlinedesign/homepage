// The title's one 3D object (three.js, js/vendor): a solid, faceted model with
// drawn edges that turns slowly, leans toward the pointer and can be dragged
// round in any direction. It changes every
// few seconds between the four projects, after their logos: a toppled king
// (Eat the king), a switch that flips when clicked (Blueprint CSS), a winged book (Hermes) and books
// on a shelf (Triton). Pointing at a project shows that project's object.
// Not loaded at all with reduced motion; the page is complete without it.
import * as THREE from './vendor/three.module.min.js';

const hero = document.querySelector('.hero');
const canvas = document.createElement('canvas');
canvas.className = 'hero3d';
canvas.setAttribute('aria-hidden', 'true');
hero.prepend(canvas);

// the square over the object that takes the drag; the canvas itself lets clicks through
const grab = document.createElement('div');
grab.className = 'hero3d-grab';
grab.tabIndex = 0;
grab.setAttribute('role', 'img');
grab.setAttribute('aria-label', '3D model of the projects\' logos. Drag or use the arrow keys to turn it.');
hero.append(grab);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
const scene = new THREE.Scene();
const FOV = 30, DIST = 20;
const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
camera.position.z = DIST;
const WORLD_H = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DIST;  // world units from top to bottom at z = 0

const VIOLET = '#8a6cf0';  // the Daedalus violet, as in the Hermes and Triton logos

// faces are pushed back a hair so the edges drawn on them stay crisp
const face = () => new THREE.MeshStandardMaterial({
    flatShading: true, roughness: .55, metalness: .15,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
});
const body = face(), fill = face(), accent = face(), band = face(), bandOnViolet = face();
accent.color.set(VIOLET);
bandOnViolet.color.set(VIOLET).lerp(new THREE.Color('#0a0a09'), .55);  // the dark bands of the violet book, as in the logo
const edge = new THREE.LineBasicMaterial();

// key light in the text colour from the upper left, a violet light from behind on the right
const key = new THREE.DirectionalLight('#ffffff', 2.6);
key.position.set(-4, 6, 8);
const rim = new THREE.DirectionalLight(VIOLET, 5);
rim.position.set(6, -1, -5);
const ambient = new THREE.AmbientLight('#ffffff', .5);
scene.add(key, rim, ambient);

// a solid part: its faces, and every edge between two facets drawn as a line
function solid(parent, geometry, material = body) {
    const part = new THREE.Group();
    part.add(new THREE.Mesh(geometry, material), new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 1), edge));
    parent.add(part);
    return part;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const at = (part, x, y, z = 0) => { part.position.set(x, y, z); return part; };

// a book as in the Hermes and Triton logos: an upright slab with a band near the top and one near the foot.
// Built round its own middle; the violet one has darker bands.
function book(parent, w, h, d, violet = false) {
    const b = new THREE.Group();
    solid(b, box(w, h, d), violet ? accent : body);
    for (const y of [.316, -.323]) {  // from the logo: bands at 22 and 114 of 144 down the book, 9 thick
        at(solid(b, box(w + .03, h * .0625, d + .03), violet ? bandOnViolet : band), 0, y * h);
    }
    parent.add(b);
    return b;
}

// every object fits a box about 2 units tall and is built round its own middle
function make(name, fit, build) {
    const root = new THREE.Group(), pose = new THREE.Group();
    root.add(pose);
    scene.add(root);
    const o = { name, fit, root, pose, shown: 0, turn: () => {}, click: () => {} };
    build(pose, o);
    return o;
}

const OBJECTS = [
    // Eat the king: the king on its side, crown to the left, rolling slowly
    make('etk', 1, (g, o) => {
        const lying = new THREE.Group(), roll = new THREE.Group();
        lying.rotation.z = Math.PI / 2 - .14;
        lying.add(roll);
        g.add(lying);
        const profile = [[0, -1], [.56, -1], [.56, -.84], [.34, -.72], [.22, .05], [.36, .14], [.36, .26], [.27, .32], [.42, .72], [.16, .78], [0, .78]]
            .map(([r, y]) => new THREE.Vector2(r, y));
        solid(roll, new THREE.LatheGeometry(profile, 12));
        at(solid(roll, box(.12, .46, .12)), 0, 1.01);
        at(solid(roll, box(.4, .12, .12)), 0, 1.06);
        o.turn = t => { roll.rotation.y = t * .45; };
    }),
    // Blueprint CSS: a switch, hollow track and filled thumb
    make('bp', .86, (g, o) => {
        const frame = new THREE.Shape();
        frame.moveTo(-1.05, -.55); frame.lineTo(1.05, -.55); frame.lineTo(1.05, .55); frame.lineTo(-1.05, .55); frame.closePath();
        const hole = new THREE.Path();
        hole.moveTo(-.9, -.4); hole.lineTo(-.9, .4); hole.lineTo(.9, .4); hole.lineTo(.9, -.4); hole.closePath();
        frame.holes.push(hole);
        at(solid(g, new THREE.ExtrudeGeometry(frame, { depth: .42, bevelEnabled: false })), 0, 0, -.21);
        const thumb = solid(g, box(.56, .56, .6), fill);
        // every click or tap on it flips the switch; it starts on, as in the logo
        let on = true, flipped = -1;
        thumb.position.x = .5;
        o.click = t => { on = !on; flipped = t; };
        o.turn = t => {
            const k = Math.min(1, (t - flipped) / .3);
            thumb.position.x = (on ? .5 : -.5) * (2 * (1 - Math.pow(1 - k, 3)) - 1);  // from the other side to this one
        };
    }),
    // Hermes: a book with three violet wing bars on its right that beat a little. The book is the
    // middle of the object, so it turns on its own axis, as if there were wings on the left too
    make('hermes', .85, (g, o) => {
        book(g, .5, 1.9, 1);
        const bars = [[1.25, .5, 14], [1.0, .12, 8], [.72, -.26, 2]].map(([len, y, deg]) => {
            const hinge = new THREE.Group();
            at(solid(hinge, box(len, .24, .24), accent), len / 2, 0);
            hinge.position.set(.32, y, 0);
            hinge.userData.rest = THREE.MathUtils.degToRad(deg);
            g.add(hinge);
            return hinge;
        });
        o.turn = t => bars.forEach((b, i) => { b.rotation.z = b.userData.rest + Math.sin(t * 1.6 - i * .5) * .1; });
    }),
    // Triton: two books upright and a violet one leaning, on a shelf (the same books as Hermes's)
    make('triton', .84, (g, o) => {
        // measured from the logo: the violet book stands right of the other two and
        // leans LEFT, turning on its bottom left corner until its top touches them
        at(book(g, .44, 1.55, .95), -.75, 0);
        at(book(g, .44, 1.55, .95), -.24, 0);
        at(solid(g, box(2.2, .12, 1.05)), 0, -.84);
        const lean = new THREE.Group();
        at(book(lean, .44, 1.55, .95, true), .22, .775);  // built up and to the right of the pivot
        lean.position.set(.51, -.775, 0);
        lean.rotation.z = THREE.MathUtils.degToRad(20);    // anticlockwise from the front: top to the left
        g.add(lean);
    }),
];

// ---------- where it sits: over the right pair of projects on a wide screen, above the slogan otherwise ----------

let unit = 1, size = 1;
const home = new THREE.Vector3();
function layout() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    unit = WORLD_H / h;

    const box = hero.getBoundingClientRect();
    const title = document.querySelector('.hero h1').getBoundingClientRect();
    const text = document.querySelector('.hero-inner').getBoundingClientRect();
    let x, y, half;  // the object's centre and half its height, px from the hero's top left
    if (w >= 1200) {
        // wide screens: the title follows the projects' grid. The slogan fills the left pair of
        // columns (css/home.css); the object is centred over the right pair, Hermes and Triton,
        // level with the middle of the slogan's two rows
        const pair = [...document.querySelectorAll('.projects > .work')].slice(-2).map(el => el.getBoundingClientRect());
        const left = pair[0].left, right = pair[1].right;
        half = Math.min((right - left) * .2, h * .27, 220);  // the longest shape, the king, is about 2.7 halves wide
        x = (left + right) / 2 - box.left;
        y = (title.top + title.bottom) / 2 - box.top;
    } else {
        const head = document.querySelector('.site-header').getBoundingClientRect().bottom - box.top;
        const room = title.top - box.top - head;
        half = Math.min(room * .36, w <= 720 ? 78 : 110);
        x = w / 2;
        y = head + room * .5;
    }
    home.set((x - w / 2) * unit, (h / 2 - y) * unit, 0);
    size = half * unit;

    // the area that takes a drag: a square round the object
    const reach = half * 2.6;
    Object.assign(grab.style, { left: x - reach / 2 + 'px', top: y - reach / 2 + 'px', width: reach + 'px', height: reach + 'px' });
}

// ---------- colours follow the theme ----------

function theme() {
    const css = getComputedStyle(document.documentElement);
    const fg = css.getPropertyValue('--fg').trim(), bg = css.getPropertyValue('--bg').trim();
    const dark = document.documentElement.dataset.theme === 'dark';
    edge.color.set(fg);
    band.color.set(bg).lerp(new THREE.Color(fg), .55);   // the page bands: halfway to the text colour
    fill.color.set(fg);                                  // the switch's thumb: filled is on
    body.color.set(bg).lerp(new THREE.Color(fg), dark ? .16 : .0);
    key.color.set(dark ? fg : '#ffffff');
    key.intensity = dark ? 2.6 : 1.5;
    rim.intensity = dark ? 5 : 1.2;
    ambient.intensity = dark ? .5 : 1.9;
}
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---------- which object shows: each in turn, or the project being pointed at ----------

const HOLD = 4.5;  // seconds each object stays
let current = 0, since = 0, held = null;
OBJECTS.forEach((o, i) => {
    const el = document.querySelector('.work.' + o.name);
    if (!el) return;
    const on = () => { held = i; current = i; };
    const off = () => { if (held === i) { held = null; since = performance.now() / 1000; } };
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', off);
    el.addEventListener('focus', on);
    el.addEventListener('blur', off);
});

const pointer = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
addEventListener('pointermove', e => {
    pointer.x = e.clientX / innerWidth - .5;
    pointer.y = e.clientY / innerHeight - .5;
});

// ---------- dragging turns it, all the way round, about the screen's own axes ----------

// `turned` is what the visitor has added; it stays where they leave it and coasts to a stop.
// A mouse turns it both ways. A finger turns it sideways only, so the page still scrolls up and down.
const turned = new THREE.Quaternion(), spin = { x: 0, y: 0 };
const AXIS_X = new THREE.Vector3(1, 0, 0), AXIS_Y = new THREE.Vector3(0, 1, 0), step = new THREE.Quaternion();
const twist = (ax, ay) => {
    turned.premultiply(step.setFromAxisAngle(AXIS_Y, ay)).premultiply(step.setFromAxisAngle(AXIS_X, ax)).normalize();
};
let drag = null;
grab.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType === 'touch', moved: 0 };
    grab.setPointerCapture(e.pointerId);
    grab.classList.add('is-dragging');
    spin.x = spin.y = 0;
});
grab.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dt = Math.max(now - drag.t, 1) / 1000;
    const ay = (e.clientX - drag.x) * .012, ax = drag.touch ? 0 : (e.clientY - drag.y) * .012;
    drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
    twist(ax, ay);
    spin.x = ax / dt; spin.y = ay / dt;
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
});
const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (performance.now() - drag.t > 80) spin.x = spin.y = 0;  // a pause before letting go means no coasting
    // a press that did not move is a click on the object itself (the switch flips)
    if (e.type === 'pointerup' && drag.moved < 6) { spin.x = spin.y = 0; OBJECTS[current].click(performance.now() / 1000); }
    drag = null;
    since = performance.now() / 1000;                           // the turn at changing shape starts again
    grab.classList.remove('is-dragging');
};
grab.addEventListener('pointerup', drop);
grab.addEventListener('pointercancel', drop);
// with the keyboard: arrows turn it
grab.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        OBJECTS[current].click(performance.now() / 1000);
        since = performance.now() / 1000;
        return;
    }
    const k = { ArrowLeft: [0, -.3], ArrowRight: [0, .3], ArrowUp: [-.3, 0], ArrowDown: [.3, 0] }[e.key];
    if (!k) return;
    e.preventDefault();
    twist(k[0], k[1]);
});

// ---------- the loop: only while the title is on screen and the tab is showing ----------

let visible = true, raf = 0, last = 0;
const sway = new THREE.Euler();
function frame(now) {
    raf = 0;
    const t = now / 1000, dt = Math.min(.05, t - last || 0);
    last = t;
    if (held === null && !drag && t - since > HOLD) { current = (current + 1) % OBJECTS.length; since = t; }

    // coasting after a drag
    if (!drag && (spin.x || spin.y)) {
        twist(spin.x * dt, spin.y * dt);
        const slow = Math.exp(-dt * 3);
        spin.x *= slow; spin.y *= slow;
        if (Math.abs(spin.x) + Math.abs(spin.y) < .02) spin.x = spin.y = 0;
    }

    const ease = 1 - Math.exp(-dt * 4);
    lean.x += (pointer.x - lean.x) * ease;
    lean.y += (pointer.y - lean.y) * ease;

    OBJECTS.forEach((o, i) => {
        // the one leaving shrinks and turns away as the next grows in
        o.shown += ((i === current ? 1 : 0) - o.shown) * (1 - Math.exp(-dt * 7));
        o.root.visible = o.shown > .01;
        if (!o.root.visible) return;
        o.turn(t);
        o.root.position.set(home.x, home.y + Math.sin(t * .8) * unit * 6, 0);
        o.root.scale.setScalar(size * o.fit * o.shown);
        // its own slow sway and lean, then whatever the visitor has turned it by
        sway.set(.3 + lean.y * .5, -.32 + Math.sin(t * .45) * .3 + lean.x * .6 + (1 - o.shown) * 2.2, 0);  // mostly from the front, so each shape reads like its logo
        o.root.quaternion.setFromEuler(sway).premultiply(turned);
    });
    renderer.render(scene, camera);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(hero);
document.addEventListener('visibilitychange', wake);

new ResizeObserver(layout).observe(hero);
addEventListener('resize', layout);
document.fonts?.ready.then(layout);
layout();
theme();
canvas.classList.add('is-in');
wake();
