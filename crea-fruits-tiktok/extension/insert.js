// Exécuté dans l'onglet Flow : écrit le prompt dans la zone de texte visible.
// Ne clique jamais sur « Générer » : c'est toi qui dépenses tes crédits.
function insertPrompt(text) {
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 120 && r.height > 14 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== "hidden"; };
  const all = [...document.querySelectorAll('textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')].filter(e => visible(e) && !e.disabled && !e.readOnly);
  if (!all.length) return "none";
  // La zone de prompt de Flow est en bas de l'écran.
  const el = all.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
  el.focus();
  if (el.tagName === "TEXTAREA") el.select();
  else getSelection().selectAllChildren(el);
  document.execCommand("insertText", false, text);
  const flat = s => s.replace(/\s+/g, "");
  return flat(el.value ?? el.innerText) === flat(text) ? "ok" : "check";
}
