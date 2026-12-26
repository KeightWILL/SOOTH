const $ = i => document.getElementById(i);
let S = { pack: null, done: {}, cur: 0 };
const msg = t => ($("msg").textContent = t);
const save = () => chrome.storage.local.set({ S });

function draw() {
  const p = S.pack, t = p?.steps[S.cur];
  $("title").textContent = p?.title || "Créa Fruits TikTok";
  $("now").hidden = !t; $("load").hidden = !!p; $("reset").hidden = !p;
  if (t) { $("label").textContent = t.label; $("refs").textContent = t.refs.length ? "À joindre : " + t.refs.join(", ") : "Rien à joindre"; }
  $("list").replaceChildren(...(p?.steps || []).map((x, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.textContent = x.label; b.className = S.done[x.id] ? "done" : ""; b.setAttribute("aria-current", i === S.cur);
    b.onclick = () => { S.cur = i; save(); draw(); }; li.append(b); return li;
  }));
}
async function place() {
  const t = S.pack.steps[S.cur];
  let copied = true;
  try { await navigator.clipboard.writeText(t.prompt); } catch { copied = false; }
  const plan = copied ? " Le prompt est copié : colle-le avec Ctrl+V." : "";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: insertPrompt, args: [t.prompt] });
    msg(r.result === "ok" ? "Placé. " + (t.refs.length ? "Joins les références, puis lance." : "Vérifie, puis lance.")
      : r.result === "check" ? "Vérifie le texte dans Flow." + plan : "Zone de texte introuvable." + plan);
  } catch { msg("Affiche l'onglet Google Flow, projet ouvert." + plan); }
}
$("ins").onclick = place;
$("next").onclick = async () => {
  S.done[S.pack.steps[S.cur].id] = 1;
  const i = S.pack.steps.findIndex(x => !S.done[x.id]);
  if (i < 0) { save(); draw(); return msg("Toutes les étapes sont faites."); }
  S.cur = i; save(); draw(); await place();
};
$("pack").oninput = () => {
  const raw = $("pack").value.trim(); if (!raw) return;
  try {
    const p = JSON.parse(raw);
    if (p.app !== "crea-fruits-tiktok" || !p.steps?.length || !p.steps.every(x => typeof x.prompt === "string" && Array.isArray(x.refs))) throw 0;
    S = { pack: p, done: {}, cur: 0 }; $("pack").value = ""; save(); draw(); msg("");
  } catch { msg("Ce n'est pas un pack : utilise « Copier le pack » dans le studio."); }
};
$("reset").onclick = () => { S = { pack: null, done: {}, cur: 0 }; save(); draw(); msg(""); };
chrome.storage.local.get("S").then(r => { if (r.S) S = r.S; draw(); });
