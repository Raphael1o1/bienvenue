// Dérive le livret « HomeExchange » du livret principal : même page, sans Airbnb, autres couleurs.
//
//   node outils/variante-homeexchange.mjs          → écrit homeexchange/index.html et homeexchange/sw.js,
//                                                    et prive/homeexchange/contenu.json (depuis prive/contenu.json)
//   LIVRET_VARIANTE=homeexchange node outils/construire.mjs   → chiffre le contenu (clé et QR propres)
//
// La page est reconstruite à partir de index.html à chaque lancement : une amélioration du livret principal
// se retrouve donc ici en relançant ce script. Chaque remplacement est vérifié : si la page principale change
// au point qu'un remplacement ne trouve plus sa cible, le script s'arrête au lieu de publier un texte Airbnb.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = path.join(RACINE, 'homeexchange');
const PRIVE = path.join(RACINE, 'prive');

// ───────── Page ─────────
let html = await readFile(path.join(RACINE, 'index.html'), 'utf8');
const erreurs = [];
/** Remplace une chaîne (ou toutes les occurrences d'une expression) et signale l'absence de cible. */
function remplacer(cible, par, { tout = false } = {}) {
  const trouve = typeof cible === 'string' ? html.includes(cible) : cible.test(html);
  if (!trouve) { erreurs.push(String(cible).slice(0, 90)); return; }
  html = typeof cible === 'string' ? (tout ? html.split(cible).join(par) : html.replace(cible, () => par)) : html.replace(cible, par);
}

// Mémoire de l'appareil : même adresse de site (netlify.app) que le livret principal, donc noms distincts
remplacer(/livret-(cle|acces|depart|favoris-v|filtres|langue|photos-envoyees|photos|ping|sans-suivi)/g, 'livret-he-$1');

// Les fichiers communs restent à la racine du dépôt (schéma et notice du four) : voir plus bas pour le contenu

// Redirection depuis l'ancienne adresse GitHub Pages : inutile ici (aucun ancien QR), on la neutralise
remplacer('if (!/\\.github\\.io$/.test(location.hostname)) return false;', 'return false;');

// Titre et barre d'état du navigateur
remplacer('<title>Bienvenue</title>', '<title>Bienvenue chez moi</title>');
remplacer('<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">', '<meta name="theme-color" content="#FFFBF0" media="(prefers-color-scheme: light)">');
remplacer('<meta name="theme-color" content="#141414" media="(prefers-color-scheme: dark)">', '<meta name="theme-color" content="#1B1610" media="(prefers-color-scheme: dark)">');

// Palette : jaune solaire et orange, fonds crème ; texte sombre sur le jaune (contraste AA)
remplacer(
  '--bg:#FFFFFF; --alt:#F7F7F7; --ph:#EFEFEF; --ink:#222222; --ink2:#484848; --muted:#6A6A6A;\n  --line:#DDDDDD; --line-soft:#EBEBEB; --line-strong:#B0B0B0;\n  --accent:#D2364D; --accent-ink:#FFFFFF; --accent-text:#D2364D;\n  --on:#222222; --on-ink:#FFFFFF;',
  '--bg:#FFFBF0; --alt:#FFF4D9; --ph:#FBEBC4; --ink:#2B2117; --ink2:#4D3E2E; --muted:#6E5C47;\n  --line:#E7D5A8; --line-soft:#F1E4C2; --line-strong:#B9A06A;\n  --accent:#FFC400; --accent-ink:#2B1D00; --accent-text:#8F4B00;\n  --on:#2B2117; --on-ink:#FFF4D9;'
);
remplacer(
  '--bg:#141414; --alt:#1F1F21; --ph:#29292B; --ink:#F2F2F2; --ink2:#D0D0D0; --muted:#A3A3A3;\n    --line:#3A3A3C; --line-soft:#2A2A2C; --line-strong:#58585B;\n    --accent-text:#FF7A8C; --on:#F2F2F2; --on-ink:#141414;',
  '--bg:#1B1610; --alt:#2A2218; --ph:#372D1F; --ink:#FBF3E2; --ink2:#E3D6BC; --muted:#B5A484;\n    --line:#4A3D2A; --line-soft:#33291B; --line-strong:#6E5C3B;\n    --accent-text:#FFCB2E; --on:#FFD24D; --on-ink:#1B1610;'
);
// Rubriques : tons chauds (texte blanc sur les bandeaux, contraste AA)
remplacer(
  '--b-studio:#1D3F72; --b-transports:#2C6A4D; --b-sorties:#B4380A; --b-aide:#B42318;\n  --c-studio:#1D3F72; --t-studio:#E9EEF7; --c-depart:#9A5B00; --t-depart:#FCF1DF; --c-metro:#2C6A4D; --t-metro:#E3F1E9;\n  --c-velib:#0E7C7F; --t-velib:#DFF2F2; --c-sorties:#C2410C; --t-sorties:#FDEBE1; --c-voir:#7C3AAE; --t-voir:#F1E9F8;\n  --c-sos:#C13515; --t-sos:#FDE9E6; --c-contact:#BE2E4A; --t-contact:#FBE7EC;',
  '--b-studio:#8A4B00; --b-transports:#3E6B3A; --b-sorties:#B03A0A; --b-aide:#A3281B;\n  --c-studio:#8A4B00; --t-studio:#FFEFC2; --c-depart:#9A5B00; --t-depart:#FCEBCB; --c-metro:#3E6B3A; --t-metro:#E6F0DC;\n  --c-velib:#0E7C7F; --t-velib:#DFF2F2; --c-sorties:#B03A0A; --t-sorties:#FDE5D6; --c-voir:#7C3AAE; --t-voir:#F1E9F8;\n  --c-sos:#B83212; --t-sos:#FDE6DF; --c-contact:#B34700; --t-contact:#FFE9D2;'
);
remplacer(
  '--b-studio:#1B3765; --b-transports:#245840; --b-sorties:#9C300A; --b-aide:#9E1F15;\n    --c-studio:#8FB0E6; --t-studio:#1B2638; --c-depart:#F0B35C; --t-depart:#2E2312; --c-metro:#7FCDA4; --t-metro:#15281F;',
  '--b-studio:#6E3B00; --b-transports:#2F5530; --b-sorties:#8E2F08; --b-aide:#8E2016;\n    --c-studio:#FFC85A; --t-studio:#33270F; --c-depart:#F0B35C; --t-depart:#2E2312; --c-metro:#9DD08F; --t-metro:#1A2916;'
);
// Cœur des favoris
remplacer('"#D2364D"', '"#D9480F"', { tout: true });

// Bandeaux : léger dégradé chaud
remplacer('.bandeau{background:var(--bande);color:#FFFFFF}', '.bandeau{background:linear-gradient(135deg,var(--bande),color-mix(in srgb,var(--bande) 72%,#E8590C));color:#FFFFFF}');
// Bouton principal : texte sombre sur jaune, léger relief
remplacer('.btn-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}', '.btn-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700}');

// ── Textes : plus d'Airbnb ──
remplacer('Écrivez-moi, par Airbnb ou WhatsApp.', 'Écrivez-moi, par HomeExchange ou WhatsApp.');
remplacer('Message me on Airbnb or WhatsApp.', 'Message me on HomeExchange or WhatsApp.');
remplacer('airbnbMsg: "Messagerie Airbnb"', 'airbnbMsg: "Messagerie HomeExchange"');
remplacer('airbnbMsg: "Airbnb messages"', 'airbnbMsg: "HomeExchange messages"');
remplacer('airbnb: "Ouvrir l\'appli Airbnb"', 'airbnb: "Ouvrir l\'appli HomeExchange"');
remplacer('airbnb: "Open the Airbnb app"', 'airbnb: "Open the HomeExchange app"');
remplacer('href="https://www.airbnb.fr/"', 'href="https://www.homeexchange.com/"');
remplacer('reglesVide: "Les règles de la maison figurent dans votre réservation Airbnb."', 'reglesVide: "Les règles de la maison sont celles dont nous avons parlé dans notre conversation."');
remplacer('reglesVide: "The house rules are in your Airbnb booking."', 'reglesVide: "The house rules are the ones we talked about in our conversation."');
remplacer('cguTitle: "Conditions d\'Airbnb & partenaires"', 'cguTitle: "Confidentialité & partenaires"');
remplacer('cguTitle: "Airbnb & partner terms"', 'cguTitle: "Privacy & partners"');
remplacer('cguTxt: "Votre séjour est aussi soumis aux conditions de service d\'Airbnb et aux liens partenaires."', 'cguTxt: "Ce livret est privé : il est réservé aux membres que j\'accueille."');
remplacer('cguTxt: "Your stay is also subject to Airbnb\'s Terms of Service and to partner links."', 'cguTxt: "This guide is private: it is meant for the members I host."');

// Plus de conditions générales Airbnb : la rubrique ne garde que la mention de confidentialité et les liens partenaires
remplacer(
  /<p class="txt">\$\{esc\(u\("suiviTxt"\)\)\}<\/p>\n\s*<button class="btn btn-block" type="button" data-sheet="cg">[^\n]*<\/div>`;/,
  '<p class="txt">${esc(u("affTxt"))}</p><p class="txt">${esc(u("suiviTxt"))}</p></div>`;'
);
remplacer(/\n\s*\$\("#sheetBody \[data-sheet=cg\]"\)\.addEventListener\("click"[^\n]*/, '');

// Noms internes (clés des textes) et adresse de secours des conditions : plus de trace d'Airbnb dans le code
remplacer(/\bairbnb(Msg|Sub)\b/g, 'hote$1');
remplacer(/\bairbnb: "/g, 'hoteApp: "');
remplacer('R.cgu || "https://www.airbnb.fr/help/article/2908"', 'R.cgu || ""');

// Textes des conditions Airbnb, devenus inutiles
remplacer(/cgLead: "[^"]*"/g, 'cgLead: ""');
remplacer(/cguLink: "[^"]*"/g, 'cguLink: ""');

// Pas de dépôt de photos au départ pour un échange (le signal anonyme d'ouverture reste actif)
remplacer('function boutonPhotos() {', 'function boutonPhotos() {\n    return "";');
remplacer('\n    $("#photoBtn").addEventListener("click", openPhotos);', '\n    if ($("#photoBtn")) $("#photoBtn").addEventListener("click", openPhotos);');

if (erreurs.length) {
  console.error('Variante HomeExchange : ' + erreurs.length + ' remplacement(s) sans cible, rien n\'a été écrit :\n - ' + erreurs.join('\n - '));
  process.exit(1);
}
// Plus aucune trace d'Airbnb dans la page elle-même
const reste = html.match(/airbnb/gi) || [];
if (reste.length) {
  console.error('Variante HomeExchange : il reste ' + reste.length + ' mention(s) d\'Airbnb dans la page (voir les chaînes à remplacer) :');
  html.split('\n').forEach((l, i) => { if (/airbnb/i.test(l)) console.error(`  ligne ${i + 1} : ${l.replace(/\s+/g, ' ').match(/.{0,50}airbnb.{0,50}/i)?.[0]}`); });
  process.exit(1);
}

await mkdir(SORTIE, { recursive: true });
await writeFile(path.join(SORTIE, 'index.html'), html);

// ───────── Mode hors connexion : cache propre à la variante ─────────
let sw = await readFile(path.join(RACINE, 'sw.js'), 'utf8');
sw = sw.replace('const CACHE = "livret-v1";', 'const CACHE = "livret-he-v1";').replace('"img/four-panneau.svg"', '"../img/four-panneau.svg"');
if (!sw.includes('livret-he-v1')) { console.error('sw.js : cache non reconnu.'); process.exit(1); }
await writeFile(path.join(SORTIE, 'sw.js'), sw);
console.log('homeexchange/index.html et homeexchange/sw.js écrits.');

// ───────── Contenu (en clair, jamais publié) ─────────
const fContenu = path.join(PRIVE, 'contenu.json');
if (!existsSync(fContenu)) { console.log('prive/contenu.json absent : page seule dérivée (contenu non créé).'); process.exit(0); }
const c = JSON.parse(await readFile(fContenu, 'utf8'));

/** Parcourt tous les textes du contenu. */
function parcourir(o, f) {
  if (Array.isArray(o)) o.forEach((x, i) => { if (typeof x === 'string') o[i] = f(x); else parcourir(x, f); });
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (typeof o[k] === 'string') o[k] = f(o[k]); else parcourir(o[k], f); }
}
parcourir(c, (s) => s
  .replace(/^img\//, '../img/')
  .replace(/Écrivez-moi (?:directement )?sur Airbnb ou WhatsApp/g, 'Écrivez-moi sur HomeExchange ou WhatsApp')
  .replace(/Écrivez-moi directement sur Airbnb/g, 'Écrivez-moi directement sur HomeExchange')
  .replace(/Message me on Airbnb or WhatsApp/g, 'Message me on HomeExchange or WhatsApp')
  .replace(/message me directly on Airbnb/g, 'message me directly on HomeExchange')
  .replace(/Message me directly on Airbnb/g, 'Message me directly on HomeExchange')
  .replace(/écrivez-moi directement sur Airbnb/g, 'écrivez-moi directement sur HomeExchange'));

c.regles.intro = { fr: 'Merci de respecter ces quelques règles.', en: 'Please follow these few rules.' };
delete c.regles.cgu;
for (const x of c.infos || []) if (x.fenetre === 'regles') x.texte = { fr: 'Règles du studio', en: 'Studio rules' };
// Lien partenaire propre à Airbnb : retiré
if (c.partenaires && c.partenaires.transfert && /airbnb/i.test(c.partenaires.transfert.url || '')) delete c.partenaires.transfert;
// Départ : pas d'équipe de ménage à citer dans un échange
c.depart.intro = { fr: 'Merci de libérer le studio avant 11 h, pour qu\'il soit prêt pour la suite.', en: 'Please leave the studio by 11 am so it is ready for what comes next.' };
c.depart.attention = { fr: 'Ne laissez jamais les clés à l\'intérieur du studio : elles sont nécessaires pour rouvrir la porte.', en: 'Never leave the keys inside the studio: they are needed to open the door again.' };

const texte = JSON.stringify(c);
if (/airbnb/i.test(texte)) {
  console.error('Contenu : il reste de l\'Airbnb dans le contenu :');
  JSON.stringify(c, null, 1).split('\n').forEach((l) => { if (/airbnb/i.test(l)) console.error('  ' + l.trim().slice(0, 140)); });
  process.exit(1);
}
await mkdir(path.join(PRIVE, 'homeexchange'), { recursive: true });
await writeFile(path.join(PRIVE, 'homeexchange', 'contenu.json'), JSON.stringify(c, null, 2) + '\n');
console.log('prive/homeexchange/contenu.json écrit (aucune mention d\'Airbnb).');
