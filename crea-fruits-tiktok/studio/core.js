// Logique pure : normalise la réponse de Claude et assemble les prompts.
// Le style, les personnages et les décors sont recopiés mot pour mot dans chaque prompt :
// c'est ce qui garde le même contexte d'une scène à l'autre.
const Core = (() => {
  const s = v => (typeof v === "string" ? v.trim() : v == null ? "" : String(v));
  const arr = v => (Array.isArray(v) ? v : []);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const same = (a, b) => s(a).toLowerCase() === s(b).toLowerCase();

  const sheet = x => ({ name: s(x?.name), look: s(x?.look), voice: s(x?.voice) });
  const scene = (x, id) => ({
    id: id || uid(), title: s(x?.title), summary: s(x?.summary), place: s(x?.place),
    characters: arr(x?.characters).map(s).filter(Boolean),
    image: s(x?.image), action: s(x?.action), camera: s(x?.camera), sound: s(x?.sound),
    dialogue: arr(x?.dialogue).map(d => ({ who: s(d?.who), line: s(d?.line) })).filter(d => d.line),
  });

  // Applique la réponse de Claude (création ou modification) et renvoie un nouveau projet.
  function apply(p, r) {
    const n = structuredClone(p);
    n.done = n.done || {};
    if (s(r.title)) n.title = s(r.title);
    for (const k of ["style", "caption"]) if (s(r[k])) n[k] = s(r[k]);
    if (Array.isArray(r.hashtags)) n.hashtags = r.hashtags.map(h => "#" + s(h).replace(/^#+/, "").replace(/\s+/g, "")).filter(h => h.length > 1);
    for (const [k, c] of [["characters", "c"], ["places", "p"]]) if (Array.isArray(r[k]) && r[k].length) {
      const old = n[k] || [];
      n[k] = r[k].map(sheet).filter(x => x.name);
      for (const x of n[k]) if (old.find(o => same(o.name, x.name))?.look !== x.look) delete n.done[c + ":" + x.name];
    }
    if (Array.isArray(r.scenes) && r.scenes.length) {
      n.scenes = r.scenes.map(x => scene(x));
      for (const k of Object.keys(n.done)) if (/^[iv]:/.test(k)) delete n.done[k];
    } else for (const u of arr(r.sceneUpdates)) {
      const i = Number(u?.n) - 1, cur = n.scenes?.[i];
      if (!cur) continue;
      n.scenes[i] = scene({ ...cur, ...u }, cur.id);
      delete n.done["i:" + cur.id]; delete n.done["v:" + cur.id];
    }
    return n;
  }

  const cast = (p, sc) => (p.characters || []).filter(c => sc.characters.some(n => same(n, c.name)));
  const place = (p, sc) => (p.places || []).find(x => same(x.name, sc.place)) || (p.places || [])[0];
  const CLEAN = "No on-screen text, no subtitles, no logo, no watermark.";
  const lines = a => a.filter(Boolean).join("\n");

  const charPrompt = (p, c) => lines([
    `Character reference sheet of ${c.name}: one single character, full body, front view, neutral pose, centered on a plain light background, soft even light. Vertical 9:16.`,
    `Character: ${c.look}`, `Style: ${p.style}`, CLEAN]);
  const placePrompt = (p, x) => lines([
    `Empty location reference: ${x.name}. No characters. Wide establishing view. Vertical 9:16.`,
    `Location: ${x.look}`, `Style: ${p.style}`, CLEAN]);
  const context = (p, sc) => {
    const cs = cast(p, sc), pl = place(p, sc);
    return [`Style: ${p.style}`,
      cs.length && "Characters (keep exactly identical to the reference images):\n" + cs.map(c => `- ${c.name}: ${c.look}`).join("\n"),
      pl && `Location: ${pl.name}. ${pl.look}`];
  };
  const imagePrompt = (p, sc) => lines([`Single vertical 9:16 frame, opening shot of the scene: ${sc.image || sc.action}`, sc.camera && `Framing: ${sc.camera}`, ...context(p, sc), CLEAN]);
  function videoPrompt(p, sc) {
    const mute = p.lang === "Sans paroles", lang = p.lang === "Anglais" ? "English" : "French";
    const talk = mute ? [] : sc.dialogue;
    return lines([
      `Vertical 9:16 video, ${p.dur} seconds, one single continuous shot, no scene cuts. Start from the provided image.`,
      `Action: ${sc.action}`, sc.camera && `Camera: ${sc.camera}`,
      talk.length ? `Spoken dialogue in ${lang}, in this order, natural lip sync:\n` + talk.map(d => {
        const v = (p.characters || []).find(c => same(c.name, d.who))?.voice;
        return `- ${d.who}${v ? ` (${v})` : ""} says: "${d.line}"`;
      }).join("\n") : "No spoken dialogue.",
      sc.sound && `Sound: ${sc.sound}`, ...context(p, sc), CLEAN]);
  }

  function steps(p) {
    return [
      ...(p.characters || []).map(c => ({ id: "c:" + c.name, kind: "image", label: `Fiche personnage : ${c.name}`, refs: [], prompt: charPrompt(p, c) })),
      ...(p.places || []).map(x => ({ id: "p:" + x.name, kind: "image", label: `Fiche décor : ${x.name}`, refs: [], prompt: placePrompt(p, x) })),
      ...(p.scenes || []).map((sc, i) => ({ id: "i:" + sc.id, kind: "image", label: `Image, scène ${i + 1}`, refs: [...cast(p, sc).map(c => "fiche " + c.name), ...(place(p, sc) ? ["décor " + place(p, sc).name] : [])], prompt: imagePrompt(p, sc) })),
      ...(p.scenes || []).map((sc, i) => ({ id: "v:" + sc.id, kind: "video", label: `Vidéo, scène ${i + 1}`, refs: [`image de la scène ${i + 1}`], prompt: videoPrompt(p, sc) })),
    ];
  }
  const pack = p => JSON.stringify({ app: "crea-fruits-tiktok", v: 1, title: p.title, steps: steps(p) });
  const agent = p => `Create all the assets below for one vertical 9:16 TikTok video titled "${p.title}". Work in this order: reference sheets first, then one image per scene using the matching reference sheets, then stop and wait for my approval before generating any video. Keep every character and location identical everywhere.\n\n` +
    steps(p).map((t, i) => `## ${i + 1}. ${t.label} (${t.kind})${t.refs.length ? `\nUse as reference: ${t.refs.join(", ")}` : ""}\n${t.prompt}`).join("\n\n");
  const words = sc => sc.dialogue.map(d => d.line).join(" ").split(/\s+/).filter(Boolean).length;
  const maxWords = d => Math.floor(d * 2.3);

  const SHAPE = `{"reply":"réponse courte en français","title":"","style":"","characters":[{"name":"","look":"","voice":""}],"places":[{"name":"","look":""}],"scenes":[{"title":"","summary":"","place":"","characters":["nom"],"image":"","action":"","camera":"","sound":"","dialogue":[{"who":"nom","line":""}]}],"caption":"","hashtags":[""]}`;
  function rules(p) {
    return `Tu es le réalisateur d'un studio de vidéos TikTok verticales 9:16 dont les personnages sont des fruits animés. Le créateur te colle un prompt de structure ; tu le transformes en storyboard prêt pour Google Flow.

Réponds uniquement par un objet JSON de cette forme :
${SHAPE}

Règles :
- Le prompt du créateur commande : garde son histoire, ses personnages, son style, son décor et son découpage. Complète seulement ce qui manque.
- En français : reply, title, summary, caption, et le title de chaque scène. En anglais : style, look, voice, image, action, camera, sound.
- "style" : rendu, lumière, palette, texture (40 à 70 mots). Aucun nom de studio, d'artiste ou de marque.
- "look" : description physique figée et précise (fruit, forme, couleurs, yeux, bras et jambes, vêtements, accessoire distinctif, taille par rapport aux autres), 40 à 70 mots. Elle sera recopiée mot pour mot dans chaque scène ; ne redécris donc jamais un personnage ou un décor dans image ou action, cite son nom.
- "voice" : âge, timbre, énergie, en quelques mots.
- Le moins de personnages et de décors possible : au plus 4 personnages et 3 décors, sauf si le créateur en demande plus.
- ${p.n ? `Exactement ${p.n} scènes.` : "Entre 5 et 10 scènes, selon l'histoire, sauf si le créateur donne un nombre."} Chaque scène est un seul plan continu de ${p.dur} secondes avec une seule action claire et réalisable.
- La scène 1 accroche en moins de 2 secondes (image surprenante ou conflit immédiat). La tension monte. La dernière scène donne la chute et peut boucler sur la première.
- "image" : l'instant de départ de la scène, immobile. "action" : ce qui bouge ensuite.
- Paroles : ${p.lang === "Sans paroles" ? "aucune, dialogue toujours []" : `en ${p.lang.toLowerCase()}, au plus ${maxWords(p.dur)} mots au total par scène`}.
- "place" et "characters" reprennent exactement les noms définis plus haut. "who" est un personnage présent dans la scène.
- caption : une phrase TikTok courte. hashtags : 4 à 6.`;
  }
  function editRules(p) {
    const cur = { title: p.title, style: p.style, characters: p.characters, places: p.places, scenes: p.scenes.map(({ id, ...x }, i) => ({ n: i + 1, ...x })), caption: p.caption, hashtags: p.hashtags };
    return rules(p) + `

Le storyboard existe déjà. Pour une demande de modification, renvoie "reply" et seulement ce qui change :
- une ou quelques scènes : "sceneUpdates":[{"n":3, ...champs modifiés}] ;
- ajout, suppression, nouvel ordre ou refonte : "scenes" avec la liste complète ;
- personnages ou décors : la liste complète, entrées inchangées à l'identique.
Si c'est une simple question, renvoie seulement "reply". N'annonce dans reply que des changements présents dans le JSON.

Storyboard actuel :
${JSON.stringify(cur)}`;
  }
  return { apply, steps, pack, agent, words, maxWords, rules, editRules, imagePrompt, videoPrompt, uid };
})();
if (typeof module !== "undefined") module.exports = Core;
