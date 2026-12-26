{
const $ = i => document.getElementById(i);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const blank = () => ({ id: Core.uid(), title: "", n: "", dur: 8, lang: "Français", style: "", characters: [], places: [], scenes: [], caption: "", hashtags: [], done: {}, chat: [], at: 0 });
let P = blank(), undo = [], busy = null, live = "", copied = "", vids = [], col = null, seen = false;

const ART = `<svg viewBox="0 0 680 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Une fraise, une orange et une pastèque sur un plateau de tournage"><rect width="680" height="300" fill="#ffd83d"/><circle cx="350" cy="150" r="128" fill="#ffeb94"/><path d="M0 236q170-26 340-10t340-6v80H0z" fill="#45ad62"/><g fill="#2f8f4e"><ellipse cx="170" cy="262" rx="70" ry="9"/><ellipse cx="345" cy="268" rx="78" ry="9"/><ellipse cx="535" cy="264" rx="92" ry="9"/></g>
<g stroke="#12402e" stroke-width="7" stroke-linecap="round" fill="none"><path d="M150 215v44M190 215v44M106 150l-34-36M232 150l28 20M322 225v40M368 225v40M272 170l-24 26M418 168l34-34M505 215v46M565 215v46M440 170l-20 24M630 170l24-32"/></g>
<path d="M170 72c52-12 82 22 72 68-9 44-44 88-72 92-28-4-63-48-72-92-10-46 20-80 72-68z" fill="#ee3350"/><path d="M170 72c52-12 82 22 72 68-9 44-44 88-72 92 30-40 46-110 0-160z" fill="#c91c3b"/><path d="M170 82l-46-8 28-12-12-24 28 14 8-30 10 30 28-12-12 24 26 12z" fill="#2f8f4e"/><g fill="#ffe08a"><ellipse cx="122" cy="122" rx="3" ry="5"/><ellipse cx="170" cy="104" rx="3" ry="5"/><ellipse cx="216" cy="124" rx="3" ry="5"/><ellipse cx="140" cy="192" rx="3" ry="5"/><ellipse cx="198" cy="194" rx="3" ry="5"/></g>
<circle cx="345" cy="160" r="76" fill="#ff9124"/><path d="M345 84a76 76 0 0 1 0 152c44-34 52-108 0-152z" fill="#ea7410"/><path d="M345 88c4-32 32-42 56-34-8 24-30 36-56 34z" fill="#2f8f4e"/>
<path d="M432 118h206a103 103 0 0 1-206 0z" fill="#2f8f4e"/><path d="M445 118h180a90 90 0 0 1-180 0z" fill="#f4f8dc"/><path d="M454 118h162a81 81 0 0 1-162 0z" fill="#f0405a"/><g fill="#3a1420"><ellipse cx="478" cy="134" rx="3" ry="6"/><ellipse cx="592" cy="134" rx="3" ry="6"/><ellipse cx="535" cy="190" rx="3" ry="6"/></g>
<g fill="#fff"><circle cx="150" cy="140" r="15"/><circle cx="190" cy="140" r="15"/><circle cx="322" cy="148" r="17"/><circle cx="368" cy="148" r="17"/><circle cx="514" cy="140" r="14"/><circle cx="556" cy="140" r="14"/></g><g fill="#14291f"><circle cx="154" cy="142" r="7"/><circle cx="194" cy="142" r="7"/><circle cx="318" cy="150" r="8"/><circle cx="364" cy="150" r="8"/><circle cx="510" cy="142" r="7"/><circle cx="552" cy="142" r="7"/></g><g fill="none" stroke="#14291f" stroke-width="5" stroke-linecap="round"><path d="M154 168q16 16 32 0M328 184q17-12 34 0M520 164q15 14 30 0"/></g></svg>`;

const IDEAS = [
 ["Drame au marché", "Une fraise découvre que son meilleur ami le citron l'a dénoncée au primeur. Dispute, révélation, puis chute drôle au moment de la pesée. 3 personnages, un seul décor : l'étal du marché."],
 ["Télé-réalité fruitée", "Quatre fruits enfermés dans un frigo de luxe s'affrontent pour ne pas finir en smoothie. Style confessionnal de télé-réalité, trahison à la fin."],
 ["Voir un exemple tout prêt", null]];
const EX = { title: "La pesée", style: "Polished 3D animated look, soft rounded shapes, glossy fruit skin with fine pores and tiny water drops, warm early morning sunlight from the left, gentle shadows, saturated red, yellow and leaf green palette, shallow depth of field.",
 characters: [{ name: "Fraisette", look: "A small bright red strawberry with golden seeds, a green leaf crown like messy hair, big round brown eyes, thin red arms and legs, tiny white sneakers and a yellow crossbody bag. Half the height of Citron.", voice: "young woman, quick, dramatic" }, { name: "Citron", look: "A tall oval yellow lemon with thick textured peel, a single green leaf on top, narrow green eyes, thin yellow arms and legs, a navy striped scarf and small round glasses.", voice: "man in his thirties, dry, calm" }],
 places: [{ name: "Étal du marché", look: "Wooden market stall with slanted crates, green and white striped awning, a large old brass scale at the center, cobblestone street blurred behind." }],
 scenes: [
 { title: "La trahison", summary: "Fraisette apprend que Citron l'a dénoncée.", place: "Étal du marché", characters: ["Fraisette", "Citron"], image: "Fraisette stands frozen on the edge of a crate, mouth open, Citron behind her avoiding her gaze.", action: "Fraisette spins around and points at Citron, who slowly adjusts his glasses.", camera: "Medium shot, quick push-in on Fraisette", sound: "market murmur, one sharp string hit", dialogue: [{ who: "Fraisette", line: "C'est toi qui as tout dit au primeur ?" }] },
 { title: "L'aveu", summary: "Citron avoue sans trembler.", place: "Étal du marché", characters: ["Citron", "Fraisette"], image: "Citron faces the camera, arms crossed, Fraisette out of focus behind him.", action: "Citron shrugs and lowers his glasses. Fraisette gasps behind him.", camera: "Close-up on Citron, slow drift right", sound: "low suspense drone", dialogue: [{ who: "Citron", line: "Tu étais trop mûre. Il fallait que quelqu'un parle." }] },
 { title: "La pesée", summary: "Citron monte sur la balance et tout bascule.", place: "Étal du marché", characters: ["Fraisette", "Citron"], image: "Citron stands proudly on the brass scale, Fraisette grinning beside the lever.", action: "Fraisette taps the lever, the plate drops and Citron bounces into a paper bag.", camera: "Wide low angle, static", sound: "metal clang, paper rustle, playful sting", dialogue: [{ who: "Fraisette", line: "Un kilo de menteur, s'il vous plaît !" }] }],
 caption: "Ne fais jamais confiance à un citron", hashtags: ["fruits", "drame", "animation", "pourtoi"] };

let tt; const toast = m => { $("toast").textContent = m; $("toast").hidden = false; clearTimeout(tt); tt = setTimeout(() => $("toast").hidden = true, 2600); };
async function copy(t, m) {
  try { await navigator.clipboard.writeText(t); }
  catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) { toast("Copie bloquée : ouvre « Voir les prompts » et copie à la main"); return false; } }
  toast(m); return true;
}

// Sauvegarde : une écriture à la fois, seulement après un vrai changement.
let timer, writing = Promise.resolve();
function touch() { P.at = Date.now(); clearTimeout(timer); timer = setTimeout(flush, 500); }
function flush() {
  clearTimeout(timer); timer = 0;
  const d = structuredClone(P);
  if (!d.at) return;
  if (!col) { try { localStorage.setItem("cft", JSON.stringify(d)); } catch {} return; }
  writing = writing.then(() => col.doc(d.id).set(d)).catch(() => toast("Sauvegarde impossible pour le moment"));
}
const keep = () => { undo.push(JSON.stringify(P)); if (undo.length > 30) undo.shift(); };

function drawChat() {
  const L = $("log");
  L.innerHTML = P.chat.length || busy || P.scenes.length
    ? P.chat.map(m => `<div class="msg ${m.role === "user" ? "user" : ""}">${esc(m.text)}</div>`).join("") + (busy ? `<div class="msg" id="live">${esc(live)}</div>` : "")
    : `<div class="hello">${ART}<h2>On tourne quoi aujourd'hui ?</h2><p>Colle ton prompt de structure. Tu récupères toutes les scènes, avec les mêmes personnages du début à la fin.</p><div class="ideas">${IDEAS.map((x, i) => `<button data-idea="${i}">${esc(x[0])}</button>`).join("")}</div></div>`;
  L.scrollTop = P.chat.length || busy ? L.scrollHeight : 0;
  $("go").textContent = busy ? "Arrêter" : "Envoyer";
  $("bNew").disabled = $("bList").disabled = !!busy;
  $("q").placeholder = P.scenes.length ? "Ex. : rends la scène 3 plus drôle" : "Colle ton prompt de structure ici";
}
const nextStep = () => Core.steps(P).find(x => !P.done[x.id]);
function nextHTML() {
  const st = Core.steps(P), k = st.filter(x => P.done[x.id]).length, t = nextStep();
  return `<p>${k} sur ${st.length} étapes faites</p><div class="bar"><i style="width:${100 * k / st.length}%"></i></div>` + (t
    ? `<h2>${esc(t.label)}</h2><p>${t.refs.length ? "À joindre dans Flow : " + esc(t.refs.join(", ")) : "Rien à joindre : cette image servira de référence"}</p><div class="row" style="margin-top:10px"><button class="main" id="bNext">${copied === t.id ? "Fait, copier la suivante" : "Copier le prompt"}</button>${copied === t.id ? `<button id="bAgain">Recopier</button>` : ""}<a href="https://labs.google/fx/tools/flow" target="_blank" rel="noopener">Ouvrir Google Flow</a></div>`
    : `<h2>Tout est généré</h2><p>Assemble les clips dans l'ordre, puis copie la légende en bas de page.</p>`);
}
function drawBoard() {
  document.body.classList.toggle("has", P.scenes.length > 0);
  if (!P.scenes.length) { document.body.classList.remove("v"); return; }
  const field = (path, label, v) => `<label>${label}<textarea id="e-${path.replace(/\W/g, "-")}" data-path="${path}" rows="2">${esc(v)}</textarea></label>`;
  const chk = (id, t) => `<button data-done="${esc(id)}" class="${P.done[id] ? "ok" : ""}" aria-pressed="${!!P.done[id]}">${P.done[id] ? "✓ " : ""}${t}</button>`;
  const top = $("board").scrollTop;
  $("board").innerHTML = `<div class="next" id="next">${nextHTML()}</div><div class="pad"><h2>${esc(P.title)}</h2>
  <div class="row" style="margin-top:12px"><button id="bPack">Copier le pack</button><button id="bAgent">Copier pour l'agent Flow</button><button class="txt" id="bUndo" ${undo.length ? "" : "disabled"}>Annuler</button></div>
  <section><h3>Les scènes</h3><p>${P.scenes.length} scènes de ${P.dur} s, soit ${P.scenes.length * P.dur} s de vidéo</p>${P.scenes.map((s, i) => {
    const w = Core.words(s), m = Core.maxWords(P.dur), mute = P.lang === "Sans paroles";
    return `<article class="card"><div class="num">${i + 1}</div><div><h3>${esc(s.title)}</h3><p>${esc(s.summary)}</p>${!mute && s.dialogue.length ? `<div class="say">${s.dialogue.map(d => `<b>${esc(d.who)}</b> : ${esc(d.line)}`).join("<br>")}</div>` : ""}${!mute && w > m ? `<p class="warn">${w} mots pour ${P.dur} s : à raccourcir (maximum conseillé ${m})</p>` : ""}
    <div class="row" style="margin-top:8px"><button data-copy="i:${s.id}">Copier image</button><button data-copy="v:${s.id}">Copier vidéo</button>${chk("i:" + s.id, "Image faite")}${chk("v:" + s.id, "Vidéo faite")}</div>
    <details data-k="${s.id}"><summary>Modifier et voir les prompts</summary>${field(`scenes.${i}.image`, "Image de départ (anglais)", s.image)}${field(`scenes.${i}.action`, "Action (anglais)", s.action)}${field(`scenes.${i}.camera`, "Caméra (anglais)", s.camera)}${mute ? "" : s.dialogue.map((d, j) => field(`scenes.${i}.dialogue.${j}.line`, `Réplique de ${esc(d.who)}`, d.line)).join("")}<label>Prompt image</label><pre data-pre="i:${s.id}">${esc(Core.imagePrompt(P, s))}</pre><label>Prompt vidéo</label><pre data-pre="v:${s.id}">${esc(Core.videoPrompt(P, s))}</pre></details></div></article>`; }).join("")}</section>
  <section><h3>Le contexte commun</h3><p>Recopié mot pour mot dans chaque scène. Une correction ici met à jour tous les prompts.</p>${field("style", "Style", P.style)}${P.characters.map((c, i) => field(`characters.${i}.look`, "Personnage : " + esc(c.name), c.look)).join("")}${P.places.map((c, i) => field(`places.${i}.look`, "Décor : " + esc(c.name), c.look)).join("")}</section>
  <section><h3>La publication TikTok</h3><p id="cap">${esc(P.caption)} ${esc(P.hashtags.join(" "))}</p><button id="bCap">Copier la légende</button></section></div>`;
  for (const d of $("board").querySelectorAll("details")) if (openD.has(d.dataset.k)) d.open = true;
  $("board").scrollTop = top;
}
const openD = new Set();
$("board").addEventListener("toggle", e => { const k = e.target.dataset?.k; if (k) e.target.open ? openD.add(k) : openD.delete(k); }, true);
function draw() { drawChat(); drawBoard(); }
function view(v) { document.body.classList.toggle("v", v); $("tC").setAttribute("aria-selected", !v); $("tS").setAttribute("aria-selected", v); }
function load(p) { P = { ...blank(), ...structuredClone(p) }; undo = []; copied = ""; $("oN").value = P.n; $("oD").value = P.dur; $("oL").value = P.lang; draw(); $("board").scrollTop = 0; view(P.scenes.length > 0); }

const ERR = { not_granted: "Tu dois autoriser Claude dans cette page pour écrire les scènes. Recharge la page et accepte la demande.", sampling_disabled: "Claude n'est pas disponible sur ce compte.", session_expired: "Ta session a expiré : reconnecte-toi, puis renvoie.", refused: "Claude a refusé ce prompt. Reformule la partie sensible, puis renvoie.", invalid_json: "La réponse est arrivée incomplète. Renvoie, ou demande moins de scènes." };
async function send(text) {
  if (busy || !text.trim()) return;
  const me = busy = new AbortController(), edit = P.scenes.length > 0;
  P.n = $("oN").value; P.dur = +$("oD").value; P.lang = $("oL").value;
  live = "Je réfléchis à ton histoire…"; drawChat();
  try {
    const sample = await (window.claude?.use?.("sample") ?? null);
    if (!sample) throw { code: "absent" };
    const past = P.chat.slice(-8).map(m => ({ role: m.role, content: m.text.slice(0, 6000) }));
    const r = await sample.json([{ role: "user", content: edit ? Core.editRules(P) : Core.rules(P) }, ...past, { role: "user", content: text }], {
      modelTier: "complex", cache: false, signal: me.signal,
      onText: ({ text: t }) => { const n = (t.match(/"action"\s*:/g) || []).length; live = n ? `J'écris les scènes : ${n}` : "Je pose le style et les personnages…"; if ($("live")) $("live").textContent = live; } });
    if (!r || typeof r !== "object" || Array.isArray(r)) throw { code: "invalid_json" };
    const next = Core.apply(P, r);
    if (!edit && !next.scenes.length && !r.reply) throw { code: "invalid_json" };
    if (edit) keep();
    P = next; copied = "";
    P.chat.push({ role: "user", text }, { role: "assistant", text: String(r.reply || "C'est prêt.") });
    if ($("q").value.trim() === text.trim()) $("q").value = "";
    if (!edit && P.scenes.length) view(true);
    touch();
  } catch (e) {
    if (e?.code !== "cancelled") toast(e?.code === "absent" ? "Claude n'est pas joignable ici : ouvre la page depuis claude.ai" : e?.code === "rate_limited" ? "Limite d'utilisation Claude atteinte : réessaie plus tard" : ERR[e?.code] || "La connexion a coupé. Ton texte est gardé, renvoie-le.");
    if (e instanceof Error) console.error(e);
  }
  busy = null; draw(); grow();
}

const grow = () => { const q = $("q"); q.style.height = "auto"; q.style.height = q.scrollHeight + "px"; };
$("q").addEventListener("input", grow);
$("q").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); if (!busy) send($("q").value); } });
$("f").addEventListener("submit", e => { e.preventDefault(); busy ? busy.abort() : send($("q").value); });
for (const [id, k] of [["oD", "dur"], ["oL", "lang"]]) $(id).addEventListener("change", () => { if (busy || !P.scenes.length) return; keep(); P[k] = k === "dur" ? +$(id).value : $(id).value; touch(); drawBoard(); });
$("log").addEventListener("click", e => { const b = e.target.closest("[data-idea]"); if (!b) return; const t = IDEAS[b.dataset.idea][1]; if (t) { $("q").value = t; grow(); $("q").focus(); } else { const p = Core.apply(blank(), EX); p.chat = [{ role: "assistant", text: "Voici un exemple de 3 scènes. Modifie-le ou clique « Nouvelle » pour coller ton propre prompt." }]; load(p); } });

const stepOf = id => Core.steps(P).find(x => x.id === id);
$("board").addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.copy) { const t = stepOf(b.dataset.copy); return copy(t.prompt, t.label + " : prompt copié"); }
  if (b.dataset.done) { const id = b.dataset.done; P.done[id] ? delete P.done[id] : P.done[id] = 1; touch(); return drawBoard(); }
  if (b.id === "bNext" || b.id === "bAgain") {
    let t = nextStep();
    if (b.id === "bNext" && copied === t.id) { P.done[t.id] = 1; touch(); t = nextStep(); drawBoard(); }
    if (t && await copy(t.prompt, t.label + " : prompt copié")) copied = t.id;
    $("next").innerHTML = nextHTML(); $("bNext")?.focus(); return;
  }
  if (b.id === "bPack") return copy(Core.pack(P), "Pack copié : colle-le dans l'extension");
  if (b.id === "bAgent") return copy(Core.agent(P), "Tout est copié : colle-le dans l'agent Flow");
  if (b.id === "bCap") return copy(P.caption + " " + P.hashtags.join(" "), "Légende copiée");
  if (b.id === "bUndo" && undo.length) { P = JSON.parse(undo.pop()); $("oD").value = P.dur; $("oL").value = P.lang; touch(); draw(); }
});
let editing = "";
$("board").addEventListener("focusin", () => editing = "");
$("board").addEventListener("input", e => {
  const path = e.target.dataset.path; if (!path) return;
  if (editing !== path) { keep(); editing = path; $("bUndo").disabled = false; }
  const ks = path.split("."), last = ks.pop(); ks.reduce((o, k) => o[k], P)[last] = e.target.value;
  touch();
  for (const x of $("board").querySelectorAll("[data-pre]")) x.textContent = stepOf(x.dataset.pre).prompt;
});
$("tC").onclick = () => view(false); $("tS").onclick = () => view(true);
$("bNew").onclick = () => { if (timer) flush(); load(blank()); $("q").value = ""; $("q").focus(); };
$("bHelp").onclick = () => $("dHelp").showModal();
$("bList").onclick = () => { if (timer) flush(); drawVids(); $("dList").showModal(); };
document.addEventListener("click", e => e.target.closest("[data-close]")?.closest("dialog").close());
function drawVids() { $("vids").innerHTML = vids.length ? vids.map(v => `<div class="vid"><button data-open="${esc(v.id)}">${esc(v.title || "Sans titre")}</button><button class="txt" data-del="${esc(v.id)}">Supprimer</button></div>`).join("") : `<p>${col ? "Tes vidéos s'enregistrent ici toutes seules." : "Sauvegarde sur ce navigateur seulement : ta dernière vidéo est gardée."}</p>`; }
$("vids").addEventListener("click", async e => {
  const o = e.target.dataset.open, d = e.target.dataset.del;
  if (o) { load(vids.find(v => v.id === o)); $("dList").close(); }
  if (d) { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Confirmer"; return; }
    if (P.id === d) load(blank());
    try { await col.doc(d).delete(); } catch { toast("Suppression impossible pour le moment"); } }
});

function start(h) {
  if (h?.P) { load(h.P); undo = h.undo || []; $("q").value = h.q || ""; grow(); seen = true; if (P.at) touch(); drawBoard(); }
  else { draw(); }
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ P, undo, q: $("q").value }));
hot?.ready ? hot.ready(start) : start(hot?.data);
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
    const id = db && user ? await user.id() : null;
    if (id) {
      col = db.collection("data/users/" + id);
      if (P.at) touch();
      col.onSnapshot(s => {
        vids = s.docs.map(x => x.data()).filter(x => x?.id && Array.isArray(x.scenes)).sort((a, b) => b.at - a.at);
        if ($("dList").open) drawVids();
        if (!seen && vids.length && !P.at && !P.scenes.length && !busy && !$("q").value) load(vids[0]);
        seen = true;
      }, () => toast("Tes vidéos enregistrées ne se chargent pas pour le moment"));
      return;
    }
  } catch (e) { console.error(e); }
  try { const l = JSON.parse(localStorage.getItem("cft")); if (l?.scenes?.length && !P.scenes.length && !busy) load(l); } catch {}
})();
}
