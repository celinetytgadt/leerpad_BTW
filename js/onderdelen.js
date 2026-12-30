/* Herbruikbare bouwstenen: open vraag, keuze, oefening met feedbacklus, startvraag, stapcheck, quizvraag.
   Elke bouwsteen bewaart zelf in Werk.s en meldt met "voortgang" dat er iets veranderde. */
"use strict";
const S = () => Werk.s;
const meld = (el) => { Werk.bewaar(); el.dispatchEvent(new CustomEvent("voortgang", { bubbles: true })); };
const plat = (t) => String(t).replace(/\*\*/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\u00ad/g, "");
const ZEKER = { zeker: "Zeker", twijfel: "Twijfel", gok: "Gok" };
let teller = 0;
const uniek = (x) => `${x}-${++teller}`;

/* Toont stukken na elkaar: het volgende komt pas als het vorige klaar is. */
function achtereen(...stukken) {
  const el = h("div", {}), rest = stukken.flat().filter(Boolean).map((s) => (typeof s === "function" ? { maak: s } : s));
  const verder = () => { while (rest.length) { const s = rest.shift(); el.append(...[s.maak()].flat(Infinity).filter(Boolean)); if (s.klaar && !KIJK && !s.klaar()) { huidig = s; return; } } huidig = null; };
  let huidig = null;
  verder();
  el.addEventListener("voortgang", () => { if (huidig && huidig.klaar()) verder(); });
  return el;
}

/* Tekst na het nakijken, zonder kader. Bij een juist antwoord volstaat het vinkje naast het antwoord. */
const feedback = (juist, ...inhoud) => h("div", { class: "feedback vrij", tabindex: "-1" }, h("span", { class: "vh" }, juist ? "Juist. " : "Nog niet juist. "), ...inhoud.filter(Boolean));
/* Groen vinkje of rood vraagteken naast een antwoord. */
const merkje = (juist) => h("span", { class: "merk " + (juist ? "goed" : "fout") }, icoon(juist ? "juist" : "vraag"), h("span", { class: "vh" }, juist ? "Juist" : "Nog niet juist"));
/* laatst = wat er bij het vorige nakijken stond. */
const veldMerk = (laatst) => (f) => laatst && merkje(Veld.juist(f, laatst[f.k]));
/* noot = een gewone zin onder de vraag. teken = het vinkje of vraagteken bij de gekozen optie. */
function opties(naam, legende, keuzes, gekozen, bij, onder, { noot, teken } = {}) {
  const n = uniek(naam);
  return h("fieldset", {}, h("legend", {}, rijk(legende), noot && h("span", { class: "legendenoot" }, noot)), h("div", { class: "opties" + (onder ? " onder" : "") },
    keuzes.map(([v, label]) => h("label", { class: "optie" }, h("input", { type: "radio", name: n, value: v, checked: v === gekozen, onchange: () => bij(v) }), h("span", {}, label), v === gekozen && teken))));
}
const zekerheid = (gekozen, bij) => opties("zeker", "Hoe zeker ben je?", Object.entries(ZEKER), gekozen, bij);
/* stappen = de vraag heeft meer dan één stap. */
const zekerZin = (juist, z, stappen) => juist ? (z === "gok" ? p("Kun je ook uitleggen waarom?") : null) : z === "zeker" && stappen ? p("Kijk welke stap anders is, daar kun je veel uit leren.") : null;
/* Een vraag of tip na een fout, gebracht door het kasticket. */
const tipje = (...inhoud) => mascotte(inhoud, true);
/* Duidt het eerste lege vak in dit stuk aan en springt ernaartoe. */
function wijsLeeg(doel) {
  const extra = doel.closest("[data-mag]"), zicht = (x) => x.checkVisibility() && !x.disabled && (extra || !x.closest("[data-mag]"));
  const vak = [...doel.querySelectorAll("input[type=text], textarea, select")].find((x) => zicht(x) && !x.value.trim())
    || [...doel.querySelectorAll("fieldset")].filter((x) => x.querySelector("[type=radio]") && !x.querySelector(":checked") && zicht(x))[0]
    || [...doel.querySelectorAll(".begrippen .begrip")].find(zicht);
  if (!vak) return null;
  vak.classList.add("ontbreekt");
  const weg = () => vak.classList.remove("ontbreekt");
  for (const s of ["input", "change", "click"]) vak.addEventListener(s, weg, { once: true });
  (vak.matches("fieldset") ? vak.querySelector("input") : vak).focus();
  return vak;
}
const vulIn = (f) => "Vul dit nog in. " + Veld.leegZin(f);
const starters = (tekst, titel = "Hulp nodig? Open een zinsstarter") => h("details", { class: "starter" }, h("summary", {}, titel), [tekst].flat().map((t) => p(t)));

/* ---------- Open vraag ---------- */
const antwoord = (id) => S().antw[id]?.v?.trim() || "";
const openKlaar = (id, metModel) => () => !!antwoord(id) && (!metModel || !!S().antw[id].gezien);
const WEETNIET = "Ik weet het nog niet";
/* optioneel: mag leeg blijven. weetniet: de leerling kan zeggen dat die het nog niet weet. extraKnop: komt daar in dezelfde opmaak naast. */
function open({ id, q, hulp, model, modelKnop = "Vergelijk met de uitleg", rijen, toonVraag = true, criteria, optioneel, weetniet = true, extraKnop }) {
  const vid = uniek("open"), st = () => (S().antw[id] ||= { v: "", q: plat(q) });
  const ta = h("textarea", { id: vid, rows: rijen || 3, value: S().antw[id]?.v || "" });
  const uit = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const weet = h("button", { type: "button", class: "tekstknop weetniet geenlees", hidden: !!antwoord(id), onclick: () => {
    ta.value = WEETNIET; st().v = WEETNIET; weet.hidden = true; melding.textContent = "";
    if (model) { st().gezien = true; toon(); uit.firstChild.focus(); }
    meld(el);
  } }, WEETNIET), weetrij = h("div", { class: "weetrij" }, weetniet && weet, extraKnop);
  const el = h("div", { class: "vraagblok", "data-mag": optioneel ? "" : null }, h("label", { for: vid, class: toonVraag ? "" : "vh" }, h("strong", {}, rijk(plat(q)))), tekstvak(ta), hulp && starters(hulp));
  const toon = () => { leeg(uit, h("div", { class: "feedback", tabindex: "-1" }, [model].flat().map((m) => (typeof m === "string" ? p(m) : m)))); el.querySelector(".vergelijk").hidden = true; };
  ta.addEventListener("input", () => { st().v = ta.value; Werk.bewaar(); weet.hidden = !!ta.value.trim(); if (ta.value.trim()) melding.textContent = ""; });
  ta.addEventListener("change", () => meld(el));
  if (model) {
    const knop = h("button", { type: "button", class: "knop tweede vergelijk", onclick: () => {
      if (!antwoord(id)) { melding.textContent = "Schrijf eerst zelf iets op. Ook een idee waar je niet zeker van bent, telt."; ta.focus(); return; }
      st().gezien = true; toon(); uit.firstChild.focus(); meld(el);
    } }, modelKnop);
    el.append(h("div", { class: "knoppen" }, knop, weetrij), melding, uit);
    if (S().antw[id]?.gezien || KIJK) toon();
  } else el.append(weetrij, melding);
  if (criteria) el.append(vinkjes(id, criteria));
  return el;
}
function vinkjes(id, items, kop = "Kijk zelf na") {
  const k = id + ".vink", lijstje = () => (S().antw[k]?.v || "").split(",").filter(Boolean);
  const el = h("fieldset", { class: "vinkjes" }, h("legend", {}, kop), items.map((t, i) => h("label", {},
    h("input", { type: "checkbox", checked: lijstje().includes(String(i)), onchange: (e) => { const l = new Set(lijstje()); e.target.checked ? l.add(String(i)) : l.delete(String(i)); S().antw[k] = { v: [...l].join(","), stil: true }; meld(el); } }), h("span", {}, rijk(t)))));
  return el;
}

/* ---------- Meerkeuze ---------- */
const gekozen = (id) => () => !!S().antw[id]?.v;
function keuze({ id, q, opties: lijstje, juist, fout, onder, noot }) {
  const uit = h("div", {}), el = h("div", { class: "vraagblok" });
  const toon = () => { const v = S().antw[id]?.v; if (!juist || !v) return;
    el.querySelectorAll(".merk").forEach((x) => x.remove()); el.querySelector("input:checked")?.closest("label").append(merkje(v === juist));
    leeg(uit, feedback(v === juist, v !== juist && tipje(p(fout)))); };
  el.append(opties(id, q, lijstje, S().antw[id]?.v, (v) => { S().antw[id] = { v, q: plat(q), t: lijstje.find((o) => o[0] === v)[1] }; toon(); meld(el); }, onder, { noot }), uit);
  toon();
  return el;
}

/* Een klikvraag vooraf. Er is geen juist of fout: na het kiezen verschijnt een korte uitleg. */
function denkvraag({ id, intro, q, opties: lijstje, na }) {
  const uit = h("div", {}), kies = keuze({ id, q, opties: [...lijstje, ["weetniet", "Geen idee"]], onder: true });
  const toon = () => leeg(uit, S().antw[id]?.t || KIJK ? mascotte(p(na)) : "");
  kies.addEventListener("voortgang", toon); toon();
  return kaart({}, intro && p(intro), kies, uit);
}

/* ---------- Velden ---------- */
const Veld = {
  geldig: (f, r) => f.soort === "keuze" ? !!r : f.soort === "manden" ? f.items.every(([n]) => r?.[n]) : f.soort === "plaats" ? !!r && f.begrippen.every((b) => r[b]) : f.soort === "vier" ? /\d/.test(r || "") : Reken.leesBedrag(r) !== null,
  juist: (f, r) => f.soort === "manden" ? f.items.every(([n, t]) => r?.[n] === t + "%") : f.soort === "keuze" ? r === f.antw || (!!f.ook && r === f.ook) : f.soort === "plaats" ? f.begrippen.every((b) => r[b] === (b === "maatstaf" ? "excl" : b)) : f.soort === "vier" ? Reken.zijnVierTarieven(r) : Reken.leesBedrag(r) === f.antw,
  leegZin: (f) => f.soort === "manden" ? "Leg elk product in een mandje." : f.soort === "keuze" ? "Kies bij elke vraag een antwoord." : f.soort === "plaats" ? "Zet elk begrip op de factuur." : f.soort === "vier" ? "Vul de tarieven in." : f.eenheid && f.eenheid !== "€" ? "Vul een getal in." : "Vul een bedrag in.",
  waarde: (f, r) => f.soort || (f.eenheid && f.eenheid !== "€") ? r + (f.eenheid === "%" ? "%" : "") : euro(Reken.leesBedrag(r)),
  tekst: (f, r) => f.soort === "manden" ? f.items.map(([n]) => `${n}: ${r[n]}`).join(", ") : f.soort === "plaats" ? "begrippen op de factuur gezet" : (f.label ? plat(f.label) + ": " : "") + Veld.waarde(f, r),
  maak(f, v, bij, eerder, merk, laatst) {
    const zet = (x) => { v[f.k] = x; bij(f.k); }, teken = merk && merk(f);
    if (f.soort === "plaats") return plaats(f, v, bij, eerder, laatst);
    if (f.soort === "manden") return manden(f, v, bij, laatst);
    if (f.soort === "keuze" && f.lijst) {
      const id = uniek("kies");
      return h("div", { class: "veld" }, h("label", { for: id }, f.label), h("span", { class: "met" }, h("select", { id, onchange: (e) => zet(e.target.value) }, h("option", { value: "" }, "Kies"), f.opties.map((o) => h("option", { value: o, selected: v[f.k] === o }, o))), teken));
    }
    if (f.soort === "keuze") return opties(f.k, f.label, f.opties.map((o) => [o, o]), v[f.k], zet, f.onder, { teken });
    const id = uniek("veld"), eenheid = f.eenheid || (f.soort === "vier" ? "" : "€");
    const inp = h("input", { id, type: "text", class: f.soort === "vier" ? "" : "getal", inputmode: f.soort === "vier" ? null : f.min ? "text" : "decimal", autocomplete: "off", value: v[f.k] || "", "aria-label": f.kort ? f.label : null, oninput: () => zet(inp.value) });
    return h(f.kort ? "span" : "div", { class: f.kort ? "kort" : "veld" + (f.kleur ? " kl " + f.kleur : "") }, !f.kort && h("label", { for: id }, f.label),
      h("span", { class: "met" }, eenheid && eenheid !== "%" && h("span", { "aria-hidden": "true" }, eenheid), inp, eenheid === "%" && h("span", { "aria-hidden": "true" }, "%"), teken), f.soort === "vier" && h("span", { class: "zo" }, "Zet een spatie of een komma tussen de tarieven."));
  },
};

/* Begrippen op de factuur zetten: slepen, of begrip kiezen en daarna een plaats (muis, vinger of toetsenbord).
   laatst = waar de begrippen bij het vorige nakijken stonden: daar komt een vinkje of vraagteken bij. */
function plaats(f, v, bij, eerder, laatst) {
  const stand = () => (v[f.k] ||= {});
  const el = h("div", {}); let vast = null;
  const zet = (b, k) => { stand()[b] = k; vast = null; bij(f.k); teken(); };
  const chip = (b) => h("button", { type: "button", class: "begrip", draggable: "true", "aria-pressed": String(vast === b), "data-b": b,
    ondragstart: (e) => { e.dataTransfer.setData("text/plain", b); e.dataTransfer.effectAllowed = "move"; },
    onclick: (e) => { e.stopPropagation(); if (stand()[b]) { delete stand()[b]; bij(f.k); vast = b; } else vast = vast === b ? null : b; teken(`[data-b=${b}]`); } }, BEGRIP[b],
    laatst?.[f.k]?.[b] && laatst[f.k][b] === stand()[b] && merkje(stand()[b] === (b === "maatstaf" ? "excl" : b)));
  const doel = (k) => {
    const hier = f.begrippen.filter((b) => stand()[b] === k);
    return h("div", { class: "doel" + (hier.length ? " klaar4" : ""), "data-doel": k, ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); const b = e.dataTransfer.getData("text/plain"); if (f.begrippen.includes(b)) zet(b, k); }, onclick: () => vast && zet(vast, k) },
      hier.map(chip), vast ? h("button", { type: "button", class: "tekstknop", onclick: (e) => { e.stopPropagation(); zet(vast, k); } }, `Zet hier`, h("span", { class: "vh" }, ` (${BEGRIP[vast]} bij ${FACTUURPLEK[k]})`)) : !hier.length && h("span", {}, "Nog leeg"));
  };
  const teken = (focus) => {
    const over = f.begrippen.filter((b) => !stand()[b]);
    leeg(el, h("p", { class: "klein" }, "Sleep elk begrip naar de factuur. Of klik op een begrip en daarna op de juiste plaats. Er kan meer dan één begrip op dezelfde plaats."),
      h("div", { class: "begrippen", role: "group", "aria-label": "Begrippen" }, over.length ? over.map(chip) : h("span", {}, "Alle begrippen staan op de factuur. Klik op een begrip om het te verplaatsen.")),
      factuur(f.factuur, { cel: (k) => eerder?.[k], naast: doel }));
    if (focus) el.querySelector(focus)?.focus();
  };
  teken();
  return el;
}

/* Producten in vier winkelmandjes leggen, één per tarief. Slepen, of klikken op het product en daarna op het mandje.
   laatst = wat er bij het vorige nakijken lag: daar komt een vinkje of vraagteken bij. */
function manden(f, v, bij, laatst) {
  const stand = () => (v[f.k] ||= {}), el = h("div", {}); let vast = null;
  const zet = (n, t) => { stand()[n] = t; vast = null; bij(f.k); teken(); };
  const chip = (n) => { const lag = laatst?.[f.k]?.[n], goed = lag && f.items.find((x) => x[0] === n)[1] + "%" === lag;
    return h("button", { type: "button", class: "begrip", draggable: "true", "aria-pressed": String(vast === n), "data-n": n,
      ondragstart: (e) => { e.dataTransfer.setData("text/plain", n); e.dataTransfer.effectAllowed = "move"; },
      onclick: (e) => { e.stopPropagation(); if (stand()[n]) { delete stand()[n]; bij(f.k); vast = n; } else vast = vast === n ? null : n; teken(n); } }, n,
      lag && lag === stand()[n] && merkje(goed)); };
  const teken = (focus) => {
    const over = f.items.map((x) => x[0]).filter((n) => !stand()[n]);
    leeg(el, h("p", { class: "klein" }, "Sleep elk product naar een mandje. Of klik op een product en daarna op een mandje."),
      h("div", { class: "begrippen", role: "group", "aria-label": "Producten" }, over.length ? over.map(chip) : h("span", {}, "Alles ligt in een mandje. Klik op een product om het te verplaatsen.")),
      h("div", { class: "manden" }, ["0%", "6%", "12%", "21%"].map((t) => h("div", { class: "mand", ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); const n = e.dataTransfer.getData("text/plain"); if (f.items.some((x) => x[0] === n)) zet(n, t); }, onclick: () => vast && zet(vast, t) },
        h("strong", {}, t), h("div", { class: "inmand" }, f.items.map((x) => x[0]).filter((n) => stand()[n] === t).map(chip), vast && h("button", { type: "button", class: "tekstknop", onclick: (e) => { e.stopPropagation(); zet(vast, t); } }, "Leg hier", h("span", { class: "vh" }, ` (${vast} bij ${t})`)))))));
    if (focus) [...el.querySelectorAll("[data-n]")].find((x) => x.dataset.n === focus)?.focus();
  };
  teken();
  return el;
}

/* Staat er bij elk veld een antwoord? Werk van een oudere versie heeft soms andere velden. */
const volledig = (velden, v) => velden.every((f) => Veld.geldig(f, v?.[f.k]));
/* Na het nakijken: het juiste antwoord naast een fout antwoord. */
const antwoordMerk = (v) => (f) => Veld.juist(f, v[f.k]) || (f.soort === "keuze" && !f.lijst) ? merkje(Veld.juist(f, v[f.k])) : h("span", { class: "merk fout" }, icoon("vraag"), "Juist antwoord: " + (f.soort ? f.antw : f.eenheid === "%" ? Reken.getal(f.antw) + "%" : euro(f.antw)));
/* Velden die ingevuld blijven staan, maar niet meer te wijzigen zijn. v = wat de leerling invulde. */
function vasteVelden(velden, v) {
  const vol = v || Object.fromEntries(velden.map((f) => [f.k, euro(f.antw).slice(2)]));
  const el = h("div", { class: "velden onder" }, velden.map((f) => Veld.maak(f, vol, () => {}, null, v && antwoordMerk(v))));
  el.querySelectorAll("input").forEach((x) => { x.disabled = true; });
  return el;
}
const metGetal = (velden) => velden.some((f) => !f.soort);
const rekenKnop = () => h("button", { type: "button", class: "rekenknop geenlees", title: "Open de rekenmachine", "aria-label": "Open de rekenmachine", onclick: () => App.rekenmachine() }, icoon("reken"));

/* Vraag bij een foute poging: eerst een typische fout, anders de algemene vraag van de stap. */
function gerichteVraag(velden, v, algemeen) {
  const fout = velden.filter((f) => !Veld.juist(f, v[f.k]));
  for (const f of fout) { const t = f.fout?.(f.soort ? v[f.k] : Reken.leesBedrag(v[f.k])); if (t) return t; }
  return algemeen;
}
const stappenplan = (n) => h("div", {}, h("strong", {}, "Stappenplan: " + Inhoud.plannen[n].titel.toLowerCase()), lijst(Inhoud.plannen[n].stappen, "ol"));

/* ---------- Oefening met feedbacklus (deel 2c) ---------- */
/* boven(els): een tabel die boven de vraag staat. tip: verschijnt na een eerste fout. pogingen: na hoeveel fouten de oplossing komt (standaard 3). */
const oefAf = (id) => { const o = S().oef[id]; return !!o && (o.s === "juist" || (o.s === "getoond" && o.regel != null)); };
const eersteKeer = (id) => S().oef[id]?.s === "juist" && S().oef[id].n === 1;
function oefening(o) {
  const el = h("form", { class: "oef", novalidate: true });
  const st = () => (S().oef[o.id] ||= { v: {}, n: 0 });
  const wis = (s) => { S().oef[o.id] = s; };
  function teken(naCheck) {
    const s = S().oef[o.id] || { v: {}, n: 0 }, af = s.s, laatst = s.l;
    /* Werk van vóór 1.4.0 heeft geen tussenstappen: vul ze aan als de oefening al juist was. */
    if (af === "juist" && laatst) for (const f of o.velden) if (!f.soort && laatst[f.k] === undefined) s.v[f.k] = laatst[f.k] = euro(f.antw).replace(/^€\s/, ""); else if (f.soort === "keuze" && !f.opties.includes(laatst[f.k])) s.v[f.k] = laatst[f.k] = f.antw;
    const uit = h("div", {}), melding = h("p", { class: "melding", role: "status" });
    const v = structuredClone(s.v), els = {};
    const bij = () => { if (S().oef[o.id]?.s) return; st().v = v; Werk.bewaar(); };
    for (const f of o.velden) els[f.k] = Veld.maak(f, v, bij, els, veldMerk(laatst), laatst);
    const gevuld = () => Object.values(v).some((x) => (typeof x === "string" ? x.trim() : Object.keys(x).length));
    const hints = !af && (o.hints || []).map((t, i) => {
      const vak = h("div", { hidden: !KIJK }, typeof t === "string" ? p(t) : t());
      return h("div", {}, h("button", { type: "button", class: "tekstknop", onclick: () => { if (gevuld()) vak.hidden = !vak.hidden; else melding.textContent = "Probeer eerst zelf en vul al iets in. Daarna kun je een hint openen."; } }, o.hints.length > 1 ? `Hint ${i + 1}` : "Hint"), vak);
    });
    const regeltip = h("div", {}), regelTip = () => leeg(regeltip, st().regel === -1 && tipje(p("Geen probleem. Vergelijk je antwoord regel per regel met de oplossing. Stop bij de eerste regel die anders is."), p("Vind je het niet? Toon dit aan de expert. Je mag ondertussen verder werken.")));
    if (af === "getoond" && s.regel === -1) regelTip();
    if (laatst) {
      if (af === "juist") uit.append(feedback(true));
      else if (af === "getoond") uit.append(feedback(false, h("p", {}, "Dit is de uitgewerkte oplossing:"), h("ol", { class: "uitwerking" }, o.oplossing.map((r) => h("li", {}, rijk(r)))),
        opties("regel", "Bij welke regel liep het bij jou mis?", [...o.oplossing.map((r, i) => [String(i), `Regel ${i + 1}`]), ["-1", "Ik weet het niet"]], s.regel != null ? String(s.regel) : null, (x) => { st().regel = Number(x); regelTip(); meld(el); }), regeltip));
      else uit.append(feedback(false, tipje(p(gerichteVraag(o.velden, laatst, o.algemeen || Inhoud.plannen[o.plan].vraag)), s.n === 1 && o.tip && p(o.tip), s.n === 1 && p("Probeer het nog eens.")), o.bijFout?.(), s.n >= 2 && o.plan && [o.plannen || o.plan].flat().map(stappenplan)));
    }
    leeg(el, o.boven?.(els), o.lees && leesKnop(() => el), o.titel && h("h3", {}, o.titel), o.vraag && p(o.vraag), o.beeld?.(),
      o.opmaak ? o.opmaak(els) : !o.boven && h("div", { class: "velden" }, Object.values(els)), hints && hints.length > 0 && h("div", { class: "knoppen" }, hints),
      !af && h("div", { class: "knoppen" }, h("button", { class: "knop" }, "Kijk na"), metGetal(o.velden) && rekenKnop()), melding, uit);
    if (af) el.querySelectorAll(".getal, select, .begrip, .velden input, .kolom input").forEach((x) => { x.disabled = true; });
    if (naCheck) uit.firstChild?.focus();
    el.onsubmit = (e) => {
      e.preventDefault();
      if (S().oef[o.id]?.s) return;
      const mis = o.velden.find((f) => !Veld.geldig(f, v[f.k]));
      if (mis) { melding.textContent = vulIn(mis); if (!wijsLeeg(els[mis.k])) els[mis.k].querySelector("input, select, button")?.focus(); return; }
      const x = st();
      x.v = v; x.l = structuredClone(v); x.n++; x.q = plat(o.q || o.vraag || o.titel); x.t = o.velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ");
      if (o.velden.every((f) => Veld.juist(f, v[f.k]))) x.s = "juist"; else if (x.n >= (o.pogingen || 3)) x.s = "getoond";
      wis(x); teken(true); meld(el);
    };
  }
  teken();
  return el;
}
const stuk = (o) => ({ maak: () => oefening(o), klaar: () => oefAf(o.id) });

/* Oefening plus gelijkaardige oefeningen na een fout. Wie "Samen op weg" kiest, mag er ook zelf nog een vragen.
   slot: wat er verschijnt als ook de laatste oefening niet meteen lukt. */
function reeksKlaar(ids) { for (const id of ids) { if (!oefAf(id)) return false; if (eersteKeer(id)) return true; } return true; }
/* Er staat altijd maar één oefening op het scherm. */
function reeks(eerste, extra, stap, slot) {
  const alle = [eerste, ...extra.map((o) => ({ ...o, titel: "Nog een oefening", lees: true }))], ids = alle.map((o) => o.id), route = () => S().route["stap" + stap] || "samen";
  if (KIJK) return h("div", {}, alle.map(oefening));
  const el = h("div", {}), onder = h("div", {});
  let n = 0; while (n < alle.length - 1 && oefAf(ids[n]) && S().oef[ids[n + 1]]) n++;
  const ga = (d) => { n += d; S().oef[ids[n]] ||= { v: {}, n: 0 }; Werk.bewaar(); teken(); el.querySelector("form.oef input:not(:disabled), form.oef select, form.oef .begrip, form.oef")?.focus(); };
  const knop = (tekst, d, klas = "") => h("button", { type: "button", class: "knop" + klas, onclick: () => ga(d) }, tekst);
  const kijk = () => {
    const laatste = n === alle.length - 1, r = route(), id = ids[n];
    leeg(onder, !oefAf(id) ? "" : eersteKeer(id) ? !laatste && stap && r === "samen" && h("div", { class: "knoppen" }, knop("Ik wil nog een oefening", 1, " tweede"))
      : !laatste ? h("div", { class: "nogeens" }, p("Nog één keer, zodat het blijft hangen."), knop("Naar de volgende oefening", 1))
      : h("div", { class: "feedback" }, slot ? slot() : r !== "samen" && stap
        ? [p(`Dit is nog lastig. Een route met meer hulp kan helpen: **${Inhoud.routes[r === "kracht" ? "duwtje" : "samen"].naam}**. Je werk blijft bewaard.`), h("button", { type: "button", class: "knop tweede", onclick: () => { S().route["stap" + stap] = r === "kracht" ? "duwtje" : "samen"; Werk.bewaar(); App.teken(); } }, "Wissel van route")]
        : p("Begrijp je niet waar je fout zit? Spreek dan de expert aan. Je mag ook verder werken ondertussen.")),
      n > 0 && h("p", { class: "klein" }, h("button", { type: "button", class: "tekstknop", onclick: () => ga(-1) }, "Bekijk de vorige oefening")));
  };
  const teken = () => { leeg(el, oefening(alle[n]), onder); kijk(); };
  teken();
  el.addEventListener("voortgang", kijk);
  return el;
}
const reeksStuk = (eerste, extra, stap) => ({ maak: () => reeks(eerste, extra, stap), klaar: () => reeksKlaar([eerste, ...extra].map((o) => o.id)) });

/* ---------- Eén poging: startvraag, stapcheck en quizvraag delen dit formulier ---------- */
/* af: het antwoord is gegeven. Het formulier blijft dan staan zoals de leerling het invulde, maar is niet meer te wijzigen. */
/* knop: null = zonder knop, want dit formulier wordt samen met andere nagekeken. laatst: het nagekeken antwoord, met een vinkje of vraagteken ernaast. */
function poging({ velden, opmaak, v, metZeker, zeker, knop = "Kijk na", op, bijTypen, af, laatst, merk = veldMerk(laatst) }) {
  const el = h("form", { novalidate: true }), els = {}, melding = h("p", { class: "melding", role: "status" }); let z = zeker;
  for (const f of velden) els[f.k] = Veld.maak(f, v, () => bijTypen?.(v), els, merk, laatst);
  el.append(opmaak ? opmaak(els) : h("div", { class: "velden" }, Object.values(els)), metZeker ? zekerheid(z, (x) => { z = x; }) : "");
  if (af) { el.classList.add("af"); el.querySelectorAll("input, select, button").forEach((x) => { x.disabled = true; }); }
  else if (knop || metGetal(velden)) el.append(h("div", { class: "knoppen" }, knop && h("button", { class: "knop" }, knop), metGetal(velden) ? rekenKnop() : ""), melding);
  el.onsubmit = (e) => {
    e.preventDefault();
    if (af || !knop) return;
    const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
    melding.textContent = mis ? vulIn(mis) : metZeker && !z ? "Duid ook aan hoe zeker je bent." : "";
    if (mis) { if (!wijsLeeg(els[mis.k])) els[mis.k].querySelector("input, select, button")?.focus(); } else if (melding.textContent) wijsLeeg(el);
    if (!melding.textContent) op(velden.every((f) => Veld.juist(f, v[f.k])), z);
  };
  return el;
}
/* Het gegeven antwoord, in dezelfde opmaak als bij het invullen. t = het antwoord als tekst, voor ouder werk. */
const gegeven = (o, v, t) => volledig(o.velden, v) ? poging({ ...o, v: structuredClone(v), af: true }) : h("p", {}, "Jouw antwoord: ", vet(t || "nog niets"));

/* ---------- Startvraag met tip, en routekeuze ---------- */
const HOGER = { samen: "duwtje", duwtje: "kracht" };
function tipVoor(id) { const t = S().toets["start." + id]; if (!t?.uit) return null; return t.uit !== "juist" ? "samen" : t.zeker === "zeker" ? "kracht" : "duwtje"; }
const startKlaar = (id) => () => !!tipVoor(id);
const routeKlaar = (id) => () => !!S().route[id];
function startvraag(id, { vraag, velden, oplossing }) {
  const el = h("div", {}), k = "start." + id;
  const klaar = (uit, zeker, v) => { S().toets[k] = { v: v || {}, uit, zeker, q: plat(vraag), t: uit === "nieuw" ? "Nog niet gezien" : velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") }; if (zeker) S().zeker[k] = zeker; teken(); el.querySelector(".feedback").focus(); meld(el); };
  const teken = () => {
    const t = S().toets[k];
    if (!t?.uit) { const v = {}; return leeg(el, p(vraag), poging({ velden, v, metZeker: true, op: (ok, z) => klaar(ok ? "juist" : "fout", z, v) })); }
    leeg(el, p(vraag), gegeven({ velden, metZeker: true, zeker: t.zeker, laatst: t.v }, t.v, t.t), t.uit === "nieuw" ? h("div", { class: "feedback", tabindex: "-1" }, p("Geen probleem. Je leert het in deze stap."))
      : feedback(t.uit === "juist", zekerZin(t.uit === "juist", t.zeker, velden.length > 1), t.uit !== "juist" && p("Zo zit het: " + oplossing)));
  };
  teken();
  return el;
}
/* De route van de tip krijgt de startknop. Daaronder staan de twee andere routes. */
function routekeuze(id, vorige) {
  const tip = tipVoor(id) || "samen", ophogen = tip === "samen" && vorige && S().klaar[vorige] && S().route[vorige] === "samen";
  const start = (r) => { S().route[id] = r; delete S().reden[id]; Werk.bewaar(); App.naar(id, "oefenen"); };
  return kaart({ titel: "Zo ga je oefenen" }, p(`Je kan kiezen uit 3 routes. Op basis van je antwoord hierboven stel ik de route **“${Inhoud.routes[tip].naam}”** voor.`), p(Inhoud.routes[tip].wat + "."),
    h("button", { type: "button", class: "knop", onclick: () => start(tip) }, "Start"),
    h("div", { class: "andereroutes", "data-mag": "" }, p("Wil je een andere route volgen? Dit zijn je andere opties:"), ophogen && p("De vorige stap lukte met Samen op weg. Durf je nu **Met een duwtje**?"),
      Object.entries(Inhoud.routes).filter(([r]) => r !== tip).map(([r, x]) => h("div", { class: "routeoptie" }, p(`**${x.naam}:** ${x.wat.toLowerCase()}.`), h("button", { type: "button", class: "knop tweede", onclick: () => start(r) }, "Start deze route")))));
}
/* Kleine balk om tijdens het oefenen van route te wisselen. */
function routewissel(id) {
  const n = uniek("wissel");
  return h("fieldset", { class: "geenlees routewissel", "data-mag": "" }, h("legend", {}, "Jouw route (wisselen mag altijd)"), h("div", { class: "opties" }, Object.entries(Inhoud.routes).map(([r, x]) => h("label", { class: "optie" },
    h("input", { type: "radio", name: n, value: r, checked: (S().route[id] || "samen") === r, onchange: () => { S().route[id] = r; Werk.bewaar(); App.teken(`input[value=${r}]`); } }), x.naam))));
}

/* ---------- Stapcheck: versie A, daarna B, daarna opnieuw met Samen op weg ---------- */
const KEN = "Ken je deze stap?";
const uitwerking = (o) => h("div", { class: "uitwerking zonder" }, h("h3", {}, "Zo los je deze vraag op"), o.uitwerking());
/* versies: { vraag, velden, opmaak, uitwerking } */
function stapcheck(nr, versies, snel) {
  const id = "stap" + nr, el = h("div", {});
  const st = () => (S().check[id] ||= { versie: 0, v: {} });
  /* Wie dit scherm opnieuw opent, begint met lege velden. Na een poging komt de andere versie. */
  if (!KIJK && S().check[id] && !S().klaar[id]) { const c = S().check[id]; S().check[id] = { versie: c.uit ? 1 - c.versie : c.versie, v: {} }; Werk.bewaar(); }
  const teken = (focus) => {
    const c = S().check[id] || { versie: 0, v: {} }, o = versies[c.versie];
    if (KIJK) return leeg(el, versies.map((x, i) => kaart({ titel: "Ken je deze stap? Versie " + "AB"[i] }, x.vraag && p(x.vraag), poging({ velden: x.velden, opmaak: x.opmaak, v: {}, metZeker: true, op: () => {} }), h("p", { class: "klein" }, "Na een fout ziet de leerling dit:"), uitwerking(x))));
    if (!c.uit) {
      const v = structuredClone(c.v);
      return leeg(el, kaart({ titel: KEN }, o.vraag && p(o.vraag),
        poging({ velden: o.velden, opmaak: o.opmaak, v, metZeker: true, bijTypen: () => { st().v = v; Werk.bewaar(); }, op: (ok, z) => {
          Object.assign(st(), { v, uit: ok ? "juist" : "fout", zeker: z, snel: !!snel, q: plat(o.q || o.vraag), t: o.velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") });
          S().zeker["check." + id] = z;
          if (ok && (!snel || z === "zeker")) S().klaar[id] = true;
          teken(true); meld(el);
        } })));
    }
    const ok = c.uit === "juist", naar = (doel, x) => { S().check[id] = x; Werk.bewaar(); if (doel == null) { teken(); el.querySelector("input, button")?.focus(); } else App.naar(id, doel); };
    /* Fout? Dan staat het juiste bedrag naast het veld, en eronder de uitwerking van deze vraag. */
    const merk = antwoordMerk(c.v);
    const kop = [o.vraag && p(o.vraag), gegeven({ ...o, metZeker: true, zeker: c.zeker, merk, laatst: c.v }, c.v, c.t)];
    if (ok && S().klaar[id]) leeg(el, kaart({ titel: KEN }, kop, feedback(true, zekerZin(true, c.zeker))));
    else if (ok) leeg(el, kaart({ titel: KEN }, kop, feedback(true, p(c.zeker === "twijfel" ? "Je antwoord klopt, maar je twijfelde. Je mag doorgaan, of de stap nog even doorlopen." : "Je antwoord klopt, maar het was een gok. Loop de stap even door. Op het einde krijg je een nieuwe vraag."),
      h("div", { class: "knoppen" }, c.zeker === "twijfel" && h("button", { type: "button", class: "knop", onclick: () => { S().klaar[id] = true; Werk.bewaar(); App.ga("klaar/" + id); } }, "Ga door naar het volgende"),
        h("button", { type: "button", class: "knop" + (c.zeker === "twijfel" ? " tweede" : ""), onclick: () => naar(0, { versie: 1 - c.versie, v: {} }) }, "Begin met de stap")))));
    else leeg(el, kaart({ titel: KEN }, kop, feedback(false, uitwerking(o)),
      h("div", { class: "knoppen" }, c.snel ? [h("button", { type: "button", class: "knop", onclick: () => naar(0, { versie: 1 - c.versie, v: {} }) }, "Begin met de stap"), h("button", { type: "button", class: "knop tweede", onclick: () => naar(null, { versie: 1 - c.versie, v: {} }) }, "Probeer opnieuw")]
        : c.versie === 0
          ? h("button", { type: "button", class: "knop", onclick: () => naar(null, { versie: 1, v: {} }) }, "Probeer opnieuw met een nieuwe vraag")
          : h("button", { type: "button", class: "knop", onclick: () => {
            /* Wat juist was, blijft staan. Enkel wat nog niet lukte, komt opnieuw. */
            const heeftRoute = deel(id).schermen().some((x) => x.id === "oefenen");
            if (heeftRoute) S().route[id] = "samen";
            for (const [k, x] of Object.entries(S().oef)) if (k.startsWith(id + ".") && x.s !== "juist") delete S().oef[k];
            for (const k of Object.keys(S().scherm)) if (k.startsWith(id + ".")) delete S().scherm[k];
            naar(heeftRoute ? "oefenen" : "skate", { versie: 0, v: {} });
          } }, "Oefen wat nog niet lukte"), c.versie === 1 && !c.snel && p("Wat al juist was, blijft bewaard."))));
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}

/* ---------- Quizvraag: opfrissen, terugblik, eindquiz, een week later ---------- */
const toetsGedaan = (id) => { const t = S().toets[id]; return !!t?.uit && (t.uit !== "open" || !!t.zelf); };
const toetsJuist = (id) => { const t = S().toets[id]; return t?.uit === "juist" || (t?.uit === "open" && t.zelf === "juist" && t.keuzeOk !== false); };
/* Is alles ingevuld? En het resultaat na het nakijken. */
const toetsVol = ({ id, velden = [], model }) => { const v = S().toets[id]?.v || {}; return velden.every((f) => Veld.geldig(f, v[f.k])) && (!model || !!v.tekst?.trim()); };
function toetsUit({ velden = [], vraag, model }, v, n) {
  const ok = velden.every((f) => Veld.juist(f, v[f.k])), q = plat(vraag);
  return model ? { v, uit: "open", keuzeOk: ok, q, t: [...velden.map((f) => v[f.k]), v.tekst].join(". ") } : { v, uit: ok ? "juist" : "fout", n, q, t: velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") };
}
/* samen: deze vraag wacht op de andere vragen van de groep. Tot dan is er geen knop om na te kijken. */
function toetsvraag(o) {
  const { id, nr, vraag, velden = [], opmaak, beeld, terug, model, hulp, bijFout, tweedeKans, samen } = o;
  const el = h("div", { class: "kaart" }), kop = () => [h("p", { class: "klein" }, h("strong", {}, "Vraag " + nr)), rijk(vraag).length && p(vraag), beeld?.()];
  const stapLink = () => terug && h("p", {}, h("button", { type: "button", class: "tekstknop", onclick: () => App.naar("stap" + terug) }, `Terug naar stap ${stapNaam(terug)}`), ". Daarna mag je deze vraag opnieuw proberen.");
  const teken = (focus) => {
    const t = S().toets[id] || { v: {} }, v = structuredClone(t.v), af = toetsJuist(id);
    const klad = () => { if (samen) { S().toets[id] = { v }; Werk.bewaar(); } };
    leeg(el, leesKnop(() => el), kop());
    if (af && !model) el.append(gegeven({ velden, opmaak, laatst: t.v }, t.v, t.t), feedback(true));
    else if (!model) {
      el.append(poging({ velden, opmaak, v, laatst: t.uit === "fout" ? t.v : null, knop: samen ? null : "Kijk na", bijTypen: klad, op: () => { S().toets[id] = toetsUit(o, v, (t.n || 0) + 1); teken(true); meld(el); } }));
      if (t.uit === "fout") el.append(feedback(false, bijFout ? bijFout() : tweedeKans && t.n === 1 ? p("Kijk je antwoord nog eens na. Je mag het nu nog één keer verbeteren.") : stapLink()));
    } else {
      const tid = uniek("t"), ta = h("textarea", { id: tid, rows: 3, value: v.tekst || "", oninput: () => { v.tekst = ta.value; weet.hidden = !!ta.value.trim(); klad(); } });
      const weet = h("button", { type: "button", class: "tekstknop weetniet geenlees", hidden: !!v.tekst?.trim(), onclick: () => { ta.value = v.tekst = WEETNIET; weet.hidden = true; klad(); } }, WEETNIET);
      const melding = h("p", { class: "melding", role: "status" });
      const els = {}; velden.forEach((f) => { els[f.k] = Veld.maak(f, v, klad, els, veldMerk(t.uit === "open" ? t.v : null)); });
      el.append(h("form", { novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        if (samen) return;
        const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
        melding.textContent = mis ? Veld.leegZin(mis) : !v.tekst?.trim() ? "Schrijf eerst zelf een antwoord." : "";
        if (melding.textContent) return;
        S().toets[id] = toetsUit(o, v); teken(true); meld(el);
      } }, Object.values(els), h("label", { for: tid }, h("strong", {}, "Jouw antwoord")), tekstvak(ta), weet, hulp && starters(hulp), !samen && h("div", { class: "knoppen" }, h("button", { class: "knop" }, "Vergelijk met de oplossing")), melding));
      if (t.uit === "open" || KIJK) el.append(h("div", { class: "feedback", tabindex: "-1" }, h("p", {}, h("strong", {}, "Oplossing: "), rijk(model)),
        opties("zelf", "Vergelijk. Hoe zit jouw antwoord?", [["juist", "Juist"], ["bijna", "Bijna"], ["niet", "Nog niet"]], t.zelf, (x) => { S().toets[id].zelf = x; teken(true); meld(el); }), t.zelf && !toetsJuist(id) && [p("Vul je antwoord aan of verbeter het, en vergelijk opnieuw."), stapLink()]));
    }
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}
/* Vragen die pas samen nagekeken worden, als overal een antwoord staat. Daarna kan de leerling elke foute vraag apart opnieuw proberen. */
function toetsgroep(vragen) {
  const el = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const teken = (focus) => {
    const wacht = vragen.filter((o) => !S().toets[o.id]?.uit), kaarten = vragen.map((o) => toetsvraag({ ...o, samen: wacht.includes(o) }));
    melding.textContent = "";
    const kijk = () => {
      const mis = wacht.filter((o) => !toetsVol(o));
      if (mis.length) { melding.textContent = `Beantwoord eerst alle vragen. Nog niet klaar: vraag ${mis.map((o) => o.nr).join(", ")}.`; wijsLeeg(el.children[vragen.indexOf(mis[0])]); return; }
      for (const o of wacht) S().toets[o.id] = toetsUit(o, S().toets[o.id].v, 1);
      teken(true); meld(el);
    };
    leeg(el, kaarten, wacht.length > 0 && h("div", { class: "knoppen groepknop" }, h("button", { type: "button", class: "knop", onclick: kijk }, "Kijk alles na"), h("span", { class: "klein" }, "Dit kan pas als je alle vragen hebt beantwoord.")), wacht.length > 0 && melding);
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}
