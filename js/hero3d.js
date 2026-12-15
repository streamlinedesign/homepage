// The title's one 3D object (three.js, js/vendor): a solid, faceted model with
// drawn edges that turns slowly, leans toward the pointer and can be dragged
// round in any direction. Every few seconds it morphs into the next of the four projects, after their logos: a toppled king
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

// key light in the text colour from the upper left, a paper-coloured light from behind on the right
const key = new THREE.DirectionalLight('#ffffff', 2.6);
key.position.set(-4, 6, 8);
const rim = new THREE.DirectionalLight('#fffabd', 5);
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
    root.add(pose);   // not in the scene: the shapes are only read for the one mesh that morphs (below)
    const o = { name, fit, root, pose, turn: () => {}, click: () => {} };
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

// ---------- one mesh that morphs from shape to shape ----------

// Every shape is cut into the same number of shards: its own triangles, the biggest halved again and
// again (the longest first) until there are N of them, so the shards tile the faces and none lies on another. One mesh
// draws the N shards. Changing shape pairs every shard on screen with a near one of the new shape
// (same colour where it can), then a wave runs across from left to right: the drawn edges let go,
// each shard lifts off in its own outline, shrinks a little, flies a short arc to its new place and
// settles, and the new shape's edges are drawn in behind the wave.
const PALETTE = [body, fill, accent, band, bandOnViolet].map(m => m.color);
const v3 = new THREE.Vector3();

OBJECTS.forEach(o => {
    o.parts = []; o.lines = []; o.tris = []; o.segs = [];
    o.pose.traverse(n => {
        if (n.isMesh) {
            const g = n.geometry, p = o.parts.length, idx = g.index;
            o.parts.push({ node: n, pos: g.attributes.position, mat: PALETTE.indexOf(n.material.color) });
            const count = idx ? idx.count : g.attributes.position.count;
            for (let i = 0; i < count; i += 3) o.tris.push(idx ? [p, idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [p, i, i + 1, i + 2]);
        } else if (n.isLineSegments) {
            const l = o.lines.length;
            o.lines.push({ node: n, pos: n.geometry.attributes.position });
            for (let i = 0; i < n.geometry.attributes.position.count; i += 2) o.segs.push([l, i, i + 1]);
        }
    });
    o.partVerts = o.parts.map(p => new Float32Array(p.pos.count * 3));
    o.lineVerts = o.lines.map(l => new Float32Array(l.pos.count * 3));
});

// the shape as it is at time t: every vertex into the object's space, fit applied
function poseAt(o, t) {
    o.turn(t);
    o.root.updateMatrixWorld(true);
    const put = (list, out) => list.forEach((item, i) => {
        const m = item.node.matrixWorld, a = item.pos, b = out[i];
        for (let j = 0; j < a.count; j++) {
            v3.fromBufferAttribute(a, j).applyMatrix4(m).multiplyScalar(o.fit);
            b[j * 3] = v3.x; b[j * 3 + 1] = v3.y; b[j * 3 + 2] = v3.z;
        }
    });
    put(o.parts, o.partVerts);
    put(o.lines, o.lineVerts);
}

// A shard is a piece of one triangle of a part: `w` holds, for each of its three corners, how much
// of the triangle's corners a, b and c it is made of. The parts move (the king rolls, the wings
// beat), and a shard stays on its triangle as they do.
const corner = (o, s, j, out) => {
    const v = o.partVerts[s.p], w = s.w, r = j * 3;
    for (let x = 0; x < 3; x++) out[x] = w[r] * v[s.a * 3 + x] + w[r + 1] * v[s.b * 3 + x] + w[r + 2] * v[s.c * 3 + x];
    return out;
};
const P = [new Float32Array(3), new Float32Array(3), new Float32Array(3)];
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
function measure(o, s) {
    for (let j = 0; j < 3; j++) corner(o, s, j, P[j]);
    const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2];
    const vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2];
    s.area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    const sides = [dist2(P[0], P[1]), dist2(P[1], P[2]), dist2(P[2], P[0])];
    s.long = sides.indexOf(Math.max(...sides));
    s.reach = sides[s.long];
    s.x = (P[0][0] + P[1][0] + P[2][0]) / 3 + (P[0][1] + P[1][1] + P[2][1]) / 3 * .2 + (P[0][2] + P[1][2] + P[2][2]) / 3 * .05;
    return s;
}
OBJECTS.forEach(o => {
    poseAt(o, 0);
    // the triangles that have a size (a lathe has slivers of none on its axis)
    o.shards = o.tris.map(([p, a, b, c]) => measure(o, { p, a, b, c, w: [1, 0, 0, 0, 1, 0, 0, 0, 1] })).filter(s => s.area > 1e-6);
});
// half as many again as the busiest shape has, so that its long thin triangles are halved too
const N = Math.ceil(Math.max(...OBJECTS.map(o => o.shards.length)) * 1.5), M = Math.max(...OBJECTS.map(o => o.segs.length));
OBJECTS.forEach(o => {
    const list = o.shards;
    while (list.length < N) {
        // halve the one with the longest side across that side: long thin triangles (the king's
        // body, the shelf) would fly as needles, so they are cut down to compact pieces first
        let big = 0;
        for (let i = 1; i < list.length; i++) if (list[i].reach > list[big].reach) big = i;
        const s = list[big], i = s.long, j = (i + 1) % 3, k = (i + 2) % 3, w = s.w;
        const row = n => w.slice(n * 3, n * 3 + 3), mid = row(i).map((x, n) => (x + w[j * 3 + n]) / 2);
        list[big] = measure(o, { ...s, w: [...row(i), ...mid, ...row(k)] });
        list.push(measure(o, { ...s, w: [...mid, ...row(j), ...row(k)] }));
    }
    list.sort((a, b) => a.x - b.x);   // left to right, so shapes start out roughly paired
});

const mesh = new THREE.Group();
const faceGeo = new THREE.BufferGeometry(), edgeGeo = new THREE.BufferGeometry(), oldGeo = new THREE.BufferGeometry(), rimGeo = new THREE.BufferGeometry();
const facePos = new Float32Array(N * 9), faceCol = new Float32Array(N * 9);
faceGeo.setAttribute('position', new THREE.BufferAttribute(facePos, 3));
faceGeo.setAttribute('color', new THREE.BufferAttribute(faceCol, 3));
// lines carry their own opacity, a number per end (the colour itself stays the material's)
const lines = (geo, count) => {
    const pos = new Float32Array(count * 6), col = new Float32Array(count * 8).fill(1);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    return { geo, pos, col, alpha: new Float32Array(count), wait: new Float32Array(count), count: 0 };
};
const fade = (l, k, a) => { l.alpha[k] = l.col[k * 8 + 3] = l.col[k * 8 + 7] = a; };
const drawn = lines(edgeGeo, M);      // the edges of the shape it is turning into (or is)
const leaving = lines(oldGeo, M * 3); // the edges that were showing when it changed, as they stood (room for a change cut short)
const outline = lines(rimGeo, N * 3); // each shard's own outline, only while it is in the air
edge.vertexColors = true;
edge.transparent = true;
edge.depthWrite = false;
const faceMat = face();
faceMat.vertexColors = true;
faceMat.side = THREE.DoubleSide;      // a shard in the air shows whichever side it turns to us
const faces = new THREE.Mesh(faceGeo, faceMat);
const lineObjects = [drawn, leaving, outline].map(l => new THREE.LineSegments(l.geo, edge));
[faces, ...lineObjects].forEach(n => { n.frustumCulled = false; });
mesh.add(faces, ...lineObjects);
scene.add(mesh);

// where the shards and edges of the new shape are now (tgt), and where the ones on screen were when it changed (from)
const tgt = { pos: new Float32Array(N * 9), col: new Float32Array(N * 9), edge: new Float32Array(M * 6) };
const from = { pos: new Float32Array(N * 9), col: new Float32Array(N * 9) };
function read(o, t) {
    poseAt(o, t);
    for (let k = 0; k < N; k++) {
        const s = o.shards[k], col = PALETTE[o.parts[s.p].mat];
        for (let j = 0; j < 3; j++) {
            const at = k * 9 + j * 3;
            corner(o, s, j, P[0]);
            tgt.pos[at] = P[0][0]; tgt.pos[at + 1] = P[0][1]; tgt.pos[at + 2] = P[0][2];
            tgt.col[at] = col.r; tgt.col[at + 1] = col.g; tgt.col[at + 2] = col.b;
        }
    }
    for (let k = 0; k < o.segs.length; k++) {
        const [l, a, b] = o.segs[k], v = o.lineVerts[l];
        tgt.edge.set([v[a * 3], v[a * 3 + 1], v[a * 3 + 2], v[b * 3], v[b * 3 + 1], v[b * 3 + 2]], k * 6);
    }
}

const MORPH = 1.7;      // seconds a change of shape takes
const SWEEP = .5;       // how much of that the wave takes to cross; the rest is one shard's flight
const SHRINK = .3;      // how much smaller a shard is at the top of its arc
// where along the wave a point is, 0 on the left to 1 on the right (a little slanted)
const along = (x, y) => Math.min(1, Math.max(0, (x + y * .3) / 3.2 + .5));
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// a shard's flight: gathers speed gently and sinks into place
const flight = p => p < .5 ? 16 * p ** 5 : 1 - (-2 * p + 2) ** 5 / 2;

// per shard, fixed when a change starts
const wait = new Float32Array(N), lift = new Float32Array(N * 3), mid = new Float32Array(N * 6);
const shine = new Float32Array(N), shone = new Float32Array(N);   // how bright each outline is now, and was when the change started
const pair = new Int32Array(N), scratchPos = new Float32Array(N * 9), scratchCol = new Float32Array(N * 9);
const ORDERS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
const middle = (buf, k, out, at) => {
    for (let x = 0; x < 3; x++) out[at + x] = (buf[k * 9 + x] + buf[k * 9 + 3 + x] + buf[k * 9 + 6 + x]) / 3;
};

// A change starts: pair what is on screen with the new shape, and set every shard's flight
function depart() {
    from.pos.set(facePos); from.col.set(faceCol);
    for (let k = 0; k < N; k++) { middle(from.pos, k, mid, k * 6); middle(tgt.pos, k, mid, k * 6 + 3); pair[k] = k; }
    // how far shard a on screen is from place b in the new shape; a different colour counts as further
    const cost = (a, b) => {
        const f = a * 6, t = b * 6 + 3;
        return (mid[f] - mid[t]) ** 2 + (mid[f + 1] - mid[t + 1]) ** 2 + (mid[f + 2] - mid[t + 2]) ** 2
            + ((from.col[a * 9] - tgt.col[b * 9]) ** 2 + (from.col[a * 9 + 1] - tgt.col[b * 9 + 1]) ** 2 + (from.col[a * 9 + 2] - tgt.col[b * 9 + 2]) ** 2) * .6;
    };
    // swap partners wherever two shards would both travel less; a few rounds settle it
    for (let round = 0, swapped = true; round < 4 && swapped; round++) {
        swapped = false;
        for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
            if (cost(pair[a], a) + cost(pair[b], b) > cost(pair[a], b) + cost(pair[b], a) + 1e-9) {
                const x = pair[a]; pair[a] = pair[b]; pair[b] = x; swapped = true;
            }
        }
    }
    scratchPos.set(from.pos); scratchCol.set(from.col);
    for (let k = 0; k < N; k++) shone[k] = shine[pair[k]];
    for (let k = 0; k < N; k++) {
        const src = pair[k] * 9, at = k * 9;
        const fx = (scratchPos[src] + scratchPos[src + 3] + scratchPos[src + 6]) / 3;
        const fy = (scratchPos[src + 1] + scratchPos[src + 4] + scratchPos[src + 7]) / 3;
        const fz = (scratchPos[src + 2] + scratchPos[src + 5] + scratchPos[src + 8]) / 3;
        const tx = mid[k * 6 + 3], ty = mid[k * 6 + 4], tz = mid[k * 6 + 5];
        // which corner goes to which: the way that turns the shard least
        let best = 0, least = Infinity;
        ORDERS.forEach((order, n) => {
            let d = 0;
            for (let j = 0; j < 3; j++) {
                const f = src + order[j] * 3, t = at + j * 3;
                d += (scratchPos[f] - fx - tgt.pos[t] + tx) ** 2 + (scratchPos[f + 1] - fy - tgt.pos[t + 1] + ty) ** 2 + (scratchPos[f + 2] - fz - tgt.pos[t + 2] + tz) ** 2;
            }
            if (d < least) { least = d; best = n; }
        });
        for (let j = 0; j < 3; j++) for (let x = 0; x < 3; x++) {
            from.pos[at + j * 3 + x] = scratchPos[src + ORDERS[best][j] * 3 + x];
            from.col[at + j * 3 + x] = scratchCol[src + ORDERS[best][j] * 3 + x];
        }
        // it leaves when the wave reaches the middle of its way, give or take a little of its own
        const far = Math.hypot(tx - fx, ty - fy, tz - fz), own = (Math.sin(k * 12.9898) * 43758.5453) % 1;
        wait[k] = Math.min(1, Math.max(0, along((fx + tx) / 2, (fy + ty) / 2) * .9 + .05 + own * .05));
        // and flies an arc that bows away from the middle of the object, higher the further it goes
        const ox = (fx + tx) / 2, oy = (fy + ty) / 2, oz = (fz + tz) / 2, out = Math.hypot(ox, oy, oz) || 1;
        const high = Math.min(.5, .06 + far * .3);
        lift[k * 3] = ox / out * high; lift[k * 3 + 1] = oy / out * high + high * .25; lift[k * 3 + 2] = oz / out * high;
    }
    // the edges: every one that still shows leaves from here, as faint as it is now. That is what
    // is left of the shape before (if this change cuts another short) and what was drawn of this one
    let n = 0;
    const keep = (l, k) => {
        const a = l.col[k * 8 + 3];
        if (a < .01 || n >= leaving.alpha.length) return;
        if (l === leaving) leaving.pos.copyWithin(n * 6, k * 6, k * 6 + 6);
        else leaving.pos.set(l.pos.subarray(k * 6, k * 6 + 6), n * 6);
        leaving.alpha[n++] = a;
    };
    for (let k = 0; k < leaving.count; k++) keep(leaving, k);
    for (let k = 0; k < drawn.count; k++) keep(drawn, k);
    leaving.count = n;
    for (let k = 0; k < leaving.count; k++) {
        const p = leaving.pos, at = k * 6;
        leaving.wait[k] = along((p[at] + p[at + 3]) / 2, (p[at + 1] + p[at + 4]) / 2);
    }
    leaving.geo.attributes.position.needsUpdate = true;
}

let shape = -1, progress = 1;
function showShape(i, t, dt) {
    const o = OBJECTS[i], changed = i !== shape, first = shape < 0;
    read(o, t);
    if (changed) {
        shape = i;
        if (!first) depart();   // from whatever is on screen now (also half way through an earlier change)
        for (let k = o.segs.length; k < drawn.count; k++) fade(drawn, k, 0);   // no edge of the last shape is left in the buffer
        drawn.count = o.segs.length;
        if (first) { for (let k = 0; k < drawn.count; k++) fade(drawn, k, 1); }
        else {
            progress = 0;
            for (let k = 0; k < drawn.count; k++) {
                const at = k * 6;
                drawn.wait[k] = along((tgt.edge[at] + tgt.edge[at + 3]) / 2, (tgt.edge[at + 1] + tgt.edge[at + 4]) / 2);
            }
        }
    }
    const moving = progress < 1;
    progress = Math.min(1, progress + dt / MORPH);
    drawn.pos.set(tgt.edge);
    if (!moving) {
        facePos.set(tgt.pos); faceCol.set(tgt.col);
        if (changed || lineObjects[1].visible) {
            for (let k = 0; k < drawn.count; k++) fade(drawn, k, 1);
            drawn.geo.attributes.color.needsUpdate = true;
        }
    } else {
        const local = w => Math.min(1, Math.max(0, (progress - w * SWEEP) / (1 - SWEEP)));
        for (let k = 0; k < N; k++) {
            const e = flight(local(wait[k])), air = 4 * e * (1 - e), size = 1 - SHRINK * air, at = k * 9, m = k * 6;
            middle(tgt.pos, k, P[1], 0);
            // fainter than the drawn edges; a shard caught in the air by a new change keeps its outline a moment
            const glow = shine[k] = Math.max(Math.min(1, air * 3) * .6, shone[k] * (1 - smooth(0, .25, progress)));
            for (let j = 0; j < 3; j++) for (let x = 0; x < 3; x++) {
                const n = at + j * 3 + x, f0 = mid[m + x], t0 = P[1][x];
                facePos[n] = f0 + (t0 - f0) * e + lift[k * 3 + x] * air + ((from.pos[n] - f0) * (1 - e) + (tgt.pos[n] - t0) * e) * size;
                faceCol[n] = from.col[n] + (tgt.col[n] - from.col[n]) * e;
            }
            // its outline: corner to corner, three sides
            for (let j = 0; j < 3; j++) {
                const a = at + j * 3, b = at + ((j + 1) % 3) * 3, s = (k * 3 + j) * 6;
                outline.pos[s] = facePos[a]; outline.pos[s + 1] = facePos[a + 1]; outline.pos[s + 2] = facePos[a + 2];
                outline.pos[s + 3] = facePos[b]; outline.pos[s + 4] = facePos[b + 1]; outline.pos[s + 5] = facePos[b + 2];
                fade(outline, k * 3 + j, glow);
            }
        }
        // the old edges let go just ahead of the shards, the new ones are drawn as the shards land
        for (let k = 0; k < leaving.count; k++) {
            const a = leaving.alpha[k] * (1 - smooth(0, .3, local(leaving.wait[k])));
            leaving.col[k * 8 + 3] = leaving.col[k * 8 + 7] = a;
        }
        for (let k = 0; k < drawn.count; k++) fade(drawn, k, smooth(.62, 1, local(drawn.wait[k])));
        outline.geo.attributes.position.needsUpdate = outline.geo.attributes.color.needsUpdate = true;
        leaving.geo.attributes.color.needsUpdate = drawn.geo.attributes.color.needsUpdate = true;
        if (progress === 1) { leaving.count = 0; shine.fill(0); }
    }
    drawn.geo.setDrawRange(0, drawn.count * 2);
    leaving.geo.setDrawRange(0, leaving.count * 2);
    lineObjects[1].visible = lineObjects[2].visible = progress < 1;
    faceGeo.attributes.position.needsUpdate = faceGeo.attributes.color.needsUpdate = drawn.geo.attributes.position.needsUpdate = true;
}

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
        y = (title.top + title.bottom) / 2 - box.top + half * .4;   // a little below the middle of the slogan
    } else {
        const head = document.querySelector('.site-header').getBoundingClientRect().bottom - box.top;
        const room = title.top - box.top - head;
        half = Math.min(room * (w <= 720 ? .4 : .36), w <= 720 ? 96 : 110);
        x = w / 2;
        y = head + room * .5;
    }
    home.set((x - w / 2) * unit, (h / 2 - y) * unit, 0);
    size = half * unit;

    // the area that takes a drag: a square round the object
    const reach = half * 3;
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
// (the mesh morphs from one to the next, see above)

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
// Mouse or finger, it turns both ways, like any 3D viewer.
const turned = new THREE.Quaternion(), spin = { x: 0, y: 0 };
const AXIS_X = new THREE.Vector3(1, 0, 0), AXIS_Y = new THREE.Vector3(0, 1, 0), step = new THREE.Quaternion();
const twist = (ax, ay) => {
    turned.premultiply(step.setFromAxisAngle(AXIS_Y, ay)).premultiply(step.setFromAxisAngle(AXIS_X, ax)).normalize();
};
let drag = null;
grab.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    grab.setPointerCapture(e.pointerId);
    grab.classList.add('is-dragging');
    spin.x = spin.y = 0;
});
grab.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dt = Math.max(now - drag.t, 1) / 1000;
    const ay = (e.clientX - drag.x) * .016, ax = (e.clientY - drag.y) * .016;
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
    since = performance.now() / 1000 + HOLD;                    // it stays a while longer before changing shape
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

    showShape(current, t, dt);
    mesh.position.set(home.x, home.y + Math.sin(t * .8) * unit * 6, 0);
    mesh.scale.setScalar(size);
    // its own slow sway and lean, then whatever the visitor has turned it by
    sway.set(.3 + lean.y * .5, -.32 + Math.sin(t * .45) * .3 + lean.x * .6, 0);  // mostly from the front, so each shape reads like its logo
    mesh.quaternion.setFromEuler(sway).premultiply(turned);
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
