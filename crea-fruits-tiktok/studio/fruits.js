// Petits personnages fruits dessinés pour les affiches et les vignettes de scènes.
const Fruits = (() => {
  const K = [
    ["strawberry", /strawberr|frais/i], ["lemon", /lemon|citron|lime/i], ["watermelon", /watermelon|past[èe]que|melon/i], ["banana", /banan/i],
    ["pineapple", /pineapple|ananas/i], ["kiwi", /kiwi/i], ["grape", /grape|raisin|myrtille|blueberr/i], ["avocado", /avoca|poire|pear/i], ["apple", /apple|pomme|cherr|cerise|tomat/i], ["orange", /orange|cl[ée]mentine|mandarin|p[êe]che|peach|abricot|mang/i]];
  const first = t => { let best = null, at = 1e9; for (const [k, r] of K) { const i = String(t || "").search(r); if (i >= 0 && i < at) { at = i; best = k; } } return best; };
  const kind = c => first(c?.name) || first(c?.look) || "orange";
  const leaf = `<path d="M50 24c2-16 16-20 28-15-4 12-15 17-28 15z" fill="#3fae5a"/>`;
  const B = {
    strawberry: `<path d="M50 24c26-8 42 10 38 34-5 23-24 46-38 50-14-4-33-27-38-50-4-24 12-42 38-34z" fill="#ff3d5a"/><path d="M50 24c26-8 42 10 38 34-5 23-24 46-38 50 18-22 22-56 0-84z" fill="#d61f42"/><path d="M50 30L24 26l16-7L32 6l14 7 4-13 4 13 14-7-8 13 16 7z" fill="#3fae5a"/><g fill="#ffe08a"><circle cx="24" cy="46" r="2"/><circle cx="76" cy="46" r="2"/><circle cx="34" cy="86" r="2"/><circle cx="64" cy="88" r="2"/></g>`,
    lemon: `<path d="M50 14c6 0 8 6 12 9 32 14 32 66 0 78-4 3-6 9-12 9s-8-6-12-9C6 89 6 37 38 23c4-3 6-9 12-9z" fill="#ffd92e"/><path d="M62 23c32 14 32 66 0 78 14-22 14-56 0-78z" fill="#f0b400"/>${leaf}`,
    watermelon: `<path d="M2 40h96a48 62 0 0 1-96 0z" fill="#2f9950"/><path d="M9 40h82a41 54 0 0 1-82 0z" fill="#f1f7d8"/><path d="M14 40h72a36 48 0 0 1-72 0z" fill="#ff4664"/><g fill="#3a1420"><ellipse cx="25" cy="50" rx="2" ry="4"/><ellipse cx="75" cy="50" rx="2" ry="4"/></g>`,
    banana: `<path d="M34 8l12-2 4 12c30 18 34 62 4 90-6 4-12 0-10-6 10-26 4-52-8-74z" fill="#ffe04a"/><path d="M50 18c30 18 34 62 4 90 14-28 12-62-4-90z" fill="#eab61a"/><path d="M34 8l12-2 2 8-11 3z" fill="#7a5a1c"/>`,
    pineapple: `<path d="M50 34L22 18l18 2L34 0l16 14L66 0l-6 20 18-2z" fill="#3fae5a"/><ellipse cx="50" cy="70" rx="34" ry="40" fill="#ffb52b"/><path d="M58 31a34 40 0 0 1 0 78c14-20 14-58 0-78z" fill="#e18f0e"/><path d="M22 50l50 52M78 50l-50 52M32 38l50 48M68 38l-50 48" stroke="#c97a08" stroke-width="2" opacity=".5"/>`,
    kiwi: `<ellipse cx="50" cy="66" rx="42" ry="42" fill="#8a5f33"/><circle cx="50" cy="66" r="36" fill="#8fd14a"/><circle cx="50" cy="70" r="15" fill="#eef7cf"/><g fill="#24330f"><circle cx="27" cy="76" r="2"/><circle cx="73" cy="76" r="2"/><circle cx="36" cy="92" r="2"/><circle cx="64" cy="92" r="2"/></g>`,
    grape: `<g fill="#8a4be0"><circle cx="30" cy="42" r="18"/><circle cx="70" cy="42" r="18"/><circle cx="38" cy="92" r="16"/><circle cx="62" cy="92" r="16"/></g><circle cx="50" cy="62" r="32" fill="#a265f2"/>${leaf}`,
    avocado: `<path d="M50 12c18 0 20 22 28 38 12 26 2 60-28 60S10 76 22 50c8-16 10-38 28-38z" fill="#3b7d3c"/><path d="M50 20c13 0 15 20 22 35 9 22 1 47-22 47S19 77 28 55c7-15 9-35 22-35z" fill="#dbeb8a"/><circle cx="50" cy="88" r="11" fill="#8a5a2c"/>`,
    apple: `<path d="M50 30c18-14 44-4 42 28-2 30-22 52-42 48C30 110 10 88 8 58 6 26 32 16 50 30z" fill="#f0303f"/><path d="M64 24c18 0 29 12 28 34-2 30-22 52-42 48 24-14 28-56 14-82z" fill="#c01630"/>${leaf}`,
    orange: `<circle cx="50" cy="66" r="43" fill="#ff962b"/><path d="M58 24a43 43 0 0 1 0 84c18-22 18-62 0-84z" fill="#e87411"/>${leaf}`,
  };
  const MOUTH = ["M42 72q8 9 16 0", "M42 77q8-8 16 0", "M44 72h12", "M50 69a5 6 0 1 0 .1 0z"];
  // Un fruit dans une boîte 100 × 140.
  function one(k, x, y, s, mood = 0, flip = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) translate(-50 -140)"><ellipse cx="50" cy="138" rx="36" ry="5" fill="#000" opacity=".28"/><g stroke="#1b1512" stroke-width="5" stroke-linecap="round" fill="none"><path d="M39 100v36M61 100v36M12 74L-4 ${mood ? 50 : 92}M88 74l18-20"/></g>${B[k] || B.orange}<g fill="#fff"><circle cx="39" cy="56" r="10"/><circle cx="61" cy="56" r="10"/></g><g fill="#1b1512"><circle cx="42" cy="58" r="5"/><circle cx="64" cy="58" r="5"/></g>${mood === 1 ? `<path d="M29 42l18 6M71 42l-18 6" stroke="#1b1512" stroke-width="4" stroke-linecap="round"/>` : ""}<path d="${MOUTH[mood % 4]}" fill="${mood % 4 === 3 ? "#1b1512" : "none"}" stroke="#1b1512" stroke-width="3.5" stroke-linecap="round"/></g>`;
  }
  const SKY = [["#ff5d73", "#ff9a6b", "#8c1f3d"], ["#ffc93c", "#ffe58a", "#b8620e"], ["#2fa866", "#8fdc8a", "#0f4a33"], ["#ff8a3d", "#ffc56b", "#8f3411"], ["#4aa3e0", "#a5dbf5", "#174a78"], ["#c04fb0", "#f59ac4", "#571d5c"]];
  // Affiche verticale 9:16 : décor simple et distribution de la scène.
  function poster(kinds, i = 0, close = false) {
    const [a, b, g] = SKY[i % SKY.length], n = Math.max(1, Math.min(3, kinds.length)), s = close ? 1.55 : [1.3, .92, .7][n - 1];
    const xs = [[90], [52, 128], [36, 92, 146]][n - 1];
    return `<svg viewBox="0 0 180 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="180" height="320" fill="${a}"/><circle cx="${i % 2 ? 126 : 58}" cy="112" r="88" fill="${b}"/><path d="M0 214q60-22 100-8t80-10v124H0z" fill="${g}"/>${kinds.slice(0, 3).map((k, j) => one(k, close && n > 1 ? (j ? 150 : 72) : xs[j], close ? 268 - j * 20 : 246 + (j % 2) * 12, close && j ? s * .5 : s, (i + j) % 4, j % 2 ? -1 : 1)).reverse().join("")}</svg>`;
  }
  return { kind, poster };
})();
