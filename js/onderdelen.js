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

function feedback(juist, ...inhoud) {
  const el = h("div", { class: "feedback", tabindex: "-1" }, juist !== null && h("div", { class: "kop" }, icoon(juist ? "juist" : "opnieuw"), juist ? "Juist" : "Nog niet juist"), ...inhoud);
  return el;
}
function opties(naam, legende, keuzes, gekozen, bij, onder) {
  const n = uniek(naam);
  return h("fieldset", {}, h("legend", {}, rijk(legende)), h("div", { class: "opties" + (onder ? " onder" : "") },
    keuzes.map(([v, label]) => h("label", { class: "optie" }, h("input", { type: "radio", name: n, value: v, checked: v === gekozen, onchange: () => bij(v) }), h("span", {}, label)))));
}
const zekerheid = (gekozen, bij) => opties("zeker", "Hoe zeker ben je?", Object.entries(ZEKER), gekozen, bij);
const zekerZin = (juist, z) => juist ? (z === "gok" ? p("Kun je ook uitleggen waarom?") : null) : z === "zeker" ? p("Je was zeker, maar het klopt niet. Waar zit het verschil met wat je dacht?") : null;
const starters = (tekst, titel = "Hulp nodig? Open een zinsstarter") => h("details", { class: "starter" }, h("summary", {}, titel), [tekst].flat().map((t) => p(t)));

/* ---------- Open vraag ---------- */
const antwoord = (id) => S().antw[id]?.v?.trim() || "";
const openKlaar = (id, metModel) => () => !!antwoord(id) && (!metModel || !!S().antw[id].gezien);
function open({ id, q, hulp, model, modelKnop = "Vergelijk met de uitleg", rijen, toonVraag = true, criteria }) {
  const vid = uniek("open"), st = () => (S().antw[id] ||= { v: "", q: plat(q) });
  const ta = h("textarea", { id: vid, rows: rijen || 3, value: S().antw[id]?.v || "" });
  const uit = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const el = h("div", { class: "vraagblok" }, h("label", { for: vid, class: toonVraag ? "" : "vh" }, h("strong", {}, rijk(plat(q)))), tekstvak(ta), hulp && starters(hulp));
  const toon = () => leeg(uit, h("div", { class: "feedback", tabindex: "-1" }, [model].flat().map((m) => (typeof m === "string" ? p(m) : m))));
  ta.addEventListener("input", () => { st().v = ta.value; Werk.bewaar(); if (ta.value.trim()) melding.textContent = ""; });
  ta.addEventListener("change", () => meld(el));
  if (model) {
    const knop = h("button", { type: "button", class: "knop tweede", onclick: () => {
      if (!antwoord(id)) { melding.textContent = "Schrijf eerst zelf iets op. Ook een idee waar je niet zeker van bent, telt."; ta.focus(); return; }
      st().gezien = true; toon(); uit.firstChild.focus(); meld(el);
    } }, modelKnop);
    el.append(h("div", { class: "knoppen" }, knop), melding, uit);
    if (S().antw[id]?.gezien || KIJK) toon();
  } else if (toonVraag) el.append(melding);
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
function keuze({ id, q, opties: lijstje, juist, goed, fout, onder }) {
  const uit = h("div", {}), el = h("div", { class: "vraagblok" });
  const toon = () => { const v = S().antw[id]?.v; if (juist && v) leeg(uit, feedback(v === juist, p(v === juist ? goed : fout))); };
  el.append(opties(id, q, lijstje, S().antw[id]?.v, (v) => { S().antw[id] = { v, q: plat(q), t: lijstje.find((o) => o[0] === v)[1] }; toon(); meld(el); }, onder), uit);
  toon();
  return el;
}

/* ---------- Velden ---------- */
const Veld = {
  geldig: (f, r) => f.soort === "keuze" ? !!r : f.soort === "plaats" ? !!r && f.begrippen.every((b) => r[b]) : f.soort === "vier" ? /\d/.test(r || "") : Reken.leesBedrag(r) !== null,
  juist: (f, r) => f.soort === "keuze" ? r === f.antw || (!!f.ook && r === f.ook) : f.soort === "plaats" ? f.begrippen.every((b) => r[b] === (b === "maatstaf" ? "excl" : b)) : f.soort === "vier" ? Reken.zijnVierTarieven(r) : Reken.leesBedrag(r) === f.antw,
  leegZin: (f) => f.soort === "keuze" ? "Kies bij elke vraag een antwoord." : f.soort === "plaats" ? "Zet elk begrip op de factuur." : f.soort === "vier" ? "Vul de tarieven in." : f.eenheid && f.eenheid !== "€" ? "Vul een getal in." : "Vul een bedrag in.",
  waarde: (f, r) => f.soort || (f.eenheid && f.eenheid !== "€") ? r + (f.eenheid === "%" ? "%" : "") : euro(Reken.leesBedrag(r)),
  tekst: (f, r) => f.soort === "plaats" ? "begrippen op de factuur gezet" : (f.label ? plat(f.label) + ": " : "") + Veld.waarde(f, r),
  maak(f, v, bij, eerder, merk) {
    const zet = (x) => { v[f.k] = x; bij(f.k); }, teken = merk && merk(f);
    if (f.soort === "plaats") return plaats(f, v, bij, eerder);
    if (f.soort === "keuze" && f.lijst) {
      const id = uniek("kies");
      return h("div", { class: "veld" }, h("label", { for: id }, f.label), h("select", { id, onchange: (e) => zet(e.target.value) }, h("option", { value: "" }, "Kies"), f.opties.map((o) => h("option", { value: o, selected: v[f.k] === o }, o))), teken);
    }
    if (f.soort === "keuze") return h("div", {}, opties(f.k, f.label, f.opties.map((o) => [o, o]), v[f.k], zet, f.onder), teken);
    const id = uniek("veld"), eenheid = f.eenheid || (f.soort === "vier" ? "" : "€");
    const inp = h("input", { id, type: "text", class: f.soort === "vier" ? "" : "getal", inputmode: f.soort === "vier" ? null : f.min ? "text" : "decimal", autocomplete: "off", value: v[f.k] || "", "aria-label": f.kort ? f.label : null, oninput: () => zet(inp.value) });
    return h(f.kort ? "span" : "div", { class: f.kort ? "kort" : "veld" + (f.kleur ? " kl " + f.kleur : "") }, !f.kort && h("label", { for: id }, f.label),
      h("span", { class: "met" }, eenheid && eenheid !== "%" && h("span", { "aria-hidden": "true" }, eenheid), inp, eenheid === "%" && h("span", { "aria-hidden": "true" }, "%")), f.soort === "vier" && h("span", { class: "zo" }, "Zet een spatie of een komma tussen de tarieven. Zo schrijf je het: 1% 2% 3% 4%"), teken);
  },
};

/* Begrippen op de factuur zetten: slepen, of begrip kiezen en daarna een plaats (muis, vinger of toetsenbord). */
function plaats(f, v, bij, eerder) {
  const stand = () => (v[f.k] ||= {});
  const el = h("div", {}); let vast = null;
  const zet = (b, k) => { stand()[b] = k; vast = null; bij(f.k); teken(); };
  const chip = (b) => h("button", { type: "button", class: "begrip", draggable: "true", "aria-pressed": String(vast === b), "data-b": b,
    ondragstart: (e) => { e.dataTransfer.setData("text/plain", b); e.dataTransfer.effectAllowed = "move"; },
    onclick: (e) => { e.stopPropagation(); if (stand()[b]) { delete stand()[b]; bij(f.k); vast = b; } else vast = vast === b ? null : b; teken(`[data-b=${b}]`); } }, BEGRIP[b]);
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

/* Staat er bij elk veld een antwoord? Werk van een oudere versie heeft soms andere velden. */
const volledig = (velden, v) => velden.every((f) => Veld.geldig(f, v?.[f.k]));
const goedMerk = () => h("span", { class: "merk" }, icoon("juist"), "Juist");
/* Na het nakijken: het juiste antwoord naast een fout antwoord. */
const antwoordMerk = (v) => (f) => Veld.juist(f, v[f.k]) ? goedMerk() : h("span", { class: "merk" }, icoon("opnieuw"), "Juist antwoord: " + (f.soort ? f.antw : f.eenheid === "%" ? Reken.getal(f.antw) + "%" : euro(f.antw)));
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
    const merk = (f) => laatst && (af === "getoond" ? null : Veld.juist(f, laatst[f.k]) ? goedMerk() : h("span", { class: "merk" }, icoon("opnieuw"), "Kijk na"));
    const v = structuredClone(s.v), els = {};
    const bij = () => { if (S().oef[o.id]?.s) return; st().v = v; Werk.bewaar(); };
    for (const f of o.velden) els[f.k] = Veld.maak(f, v, bij, els, merk);
    const gevuld = () => Object.values(v).some((x) => (typeof x === "string" ? x.trim() : Object.keys(x).length));
    const hints = !af && (o.hints || []).map((t, i) => {
      const vak = h("div", { hidden: !KIJK }, typeof t === "string" ? p(t) : t());
      return h("div", {}, h("button", { type: "button", class: "tekstknop", onclick: () => { if (gevuld()) vak.hidden = !vak.hidden; else melding.textContent = "Probeer eerst zelf en vul al iets in. Daarna kun je een hint openen."; } }, o.hints.length > 1 ? `Hint ${i + 1}` : "Hint"), vak);
    });
    if (laatst) {
      if (af === "juist") uit.append(feedback(true, o.goed && p(o.goed)));
      else if (af === "getoond") uit.append(feedback(false, h("p", {}, "Dit is de uitgewerkte oplossing:"), h("ol", { class: "uitwerking" }, o.oplossing.map((r) => h("li", {}, rijk(r)))),
        opties("regel", "Bij welke regel liep het bij jou mis?", o.oplossing.map((r, i) => [String(i), `Regel ${i + 1}`]), s.regel != null ? String(s.regel) : null, (x) => { st().regel = Number(x); meld(el); })));
      else uit.append(feedback(false, p(gerichteVraag(o.velden, laatst, o.algemeen || Inhoud.plannen[o.plan].vraag)), o.bijFout?.(), s.n === 1 && o.tip && p(o.tip), s.n === 1 && p("Probeer het nog eens."), s.n >= 2 && o.plan && [o.plannen || o.plan].flat().map(stappenplan)));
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
      if (mis) { melding.textContent = ""; melding.textContent = Veld.leegZin(mis); els[mis.k].querySelector("input, select, button")?.focus(); return; }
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
function reeks(eerste, extra, stap, slot) {
  const alle = [eerste, ...extra], ids = alle.map((o) => o.id), el = h("div", {}), route = () => S().route["stap" + stap] || "samen"; let n = 0;
  const meer = h("button", { type: "button", class: "knop tweede meer", onclick: () => { S().oef[ids[n]] = { v: {}, n: 0 }; Werk.bewaar(); const nr = n; verder(); el.querySelectorAll("form.oef")[nr].querySelector("input, select, .begrip")?.focus(); } }, "Ik wil nog een oefening");
  const verder = () => {
    meer.remove();
    while (n < alle.length) {
      if (n > 0 && !KIJK) {
        if (!oefAf(ids[n - 1])) return;
        if (eersteKeer(ids[n - 1]) && !S().oef[ids[n]]) { if (stap && route() === "samen") el.append(meer); return; }
      }
      if (n > 0) alle[n] = { ...alle[n], titel: "Nog een oefening", lees: true };
      el.append(oefening(alle[n++]));
    }
    if (n === alle.length && !KIJK && oefAf(ids[n - 1]) && !eersteKeer(ids[n - 1])) {
      n++;
      const r = route();
      el.append(h("div", { class: "feedback" }, slot ? slot() : r !== "samen"
        ? [p(`Dit is nog lastig. Een route met meer hulp kan helpen: **${Inhoud.routes[r === "kracht" ? "duwtje" : "samen"].naam}**. Je werk blijft bewaard.`), h("button", { type: "button", class: "knop tweede", onclick: () => { S().route["stap" + stap] = r === "kracht" ? "duwtje" : "samen"; Werk.bewaar(); App.teken(); } }, "Wissel van route")]
        : p("Begrijp je niet waar je fout zit? Spreek dan de expert aan. Je mag ook verder werken ondertussen.")));
    }
  };
  verder();
  el.addEventListener("voortgang", verder);
  return el;
}
const reeksStuk = (eerste, extra, stap) => ({ maak: () => reeks(eerste, extra, stap), klaar: () => reeksKlaar([eerste, ...extra].map((o) => o.id)) });

/* ---------- Eén poging: startvraag, stapcheck en quizvraag delen dit formulier ---------- */
/* af: het antwoord is gegeven. Het formulier blijft dan staan zoals de leerling het invulde, maar is niet meer te wijzigen. */
/* knop: null = zonder knop, want dit formulier wordt samen met andere nagekeken. */
function poging({ velden, opmaak, v, metZeker, zeker, knop = "Kijk na", op, bijTypen, af, merk }) {
  const el = h("form", { novalidate: true }), els = {}, melding = h("p", { class: "melding", role: "status" }); let z = zeker;
  for (const f of velden) els[f.k] = Veld.maak(f, v, () => bijTypen?.(v), els, merk);
  el.append(opmaak ? opmaak(els) : h("div", { class: "velden" }, Object.values(els)), metZeker ? zekerheid(z, (x) => { z = x; }) : "");
  if (af) { el.classList.add("af"); el.querySelectorAll("input, select, button").forEach((x) => { x.disabled = true; }); }
  else if (knop || metGetal(velden)) el.append(h("div", { class: "knoppen" }, knop && h("button", { class: "knop" }, knop), metGetal(velden) ? rekenKnop() : ""), melding);
  el.onsubmit = (e) => {
    e.preventDefault();
    if (af || !knop) return;
    const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
    melding.textContent = mis ? Veld.leegZin(mis) : metZeker && !z ? "Duid ook aan hoe zeker je bent." : "";
    if (mis) els[mis.k].querySelector("input, select, button")?.focus();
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
const routeKlaar = (id) => () => !!S().route[id] && (S().route[id] === tipVoor(id) || !!S().reden[id]?.trim());
function startvraag(id, { vraag, velden, oplossing }) {
  const el = h("div", {}), k = "start." + id;
  const klaar = (uit, zeker, v) => { S().toets[k] = { v: v || {}, uit, zeker, q: plat(vraag), t: uit === "nieuw" ? "Nog niet gezien" : velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") }; if (zeker) S().zeker[k] = zeker; teken(); el.querySelector(".feedback").focus(); meld(el); };
  const teken = () => {
    const t = S().toets[k];
    if (!t?.uit) { const v = {}; return leeg(el, p(vraag), poging({ velden, v, metZeker: true, op: (ok, z) => klaar(ok ? "juist" : "fout", z, v) })); }
    leeg(el, p(vraag), gegeven({ velden, metZeker: true, zeker: t.zeker }, t.v, t.t), t.uit === "nieuw" ? h("div", { class: "feedback", tabindex: "-1" }, p("Geen probleem. Je leert het in deze stap."))
      : feedback(t.uit === "juist", zekerZin(t.uit === "juist", t.zeker), t.uit !== "juist" && p("Zo zit het: " + oplossing)));
  };
  teken();
  return el;
}
function routekeuze(id, vorige) {
  const el = h("div", { class: "metlees" }), tip = tipVoor(id);
  const kies = (r) => { S().route[id] = r; if (r === tip) delete S().reden[id]; teken(); el.querySelector(`[data-r=${r}]`)?.focus(); meld(el); };
  const teken = () => {
    const nu = S().route[id], rid = uniek("reden");
    const ophogen = tip === "samen" && vorige && S().klaar[vorige] && S().route[vorige] === "samen";
    leeg(el, leesKnop(() => el), h("h2", {}, "Kies je route"), tip && p(`Tip: **${Inhoud.routes[tip].naam}**. Jij beslist. Wisselen mag altijd.`),
      ophogen && p("De vorige stap lukte met Samen op weg. Durf je nu een route hoger te proberen: **Met een duwtje**?"),
      h("div", { class: "drie" }, Object.entries(Inhoud.routes).map(([r, x]) => h("div", { class: "kaart" + (r === nu ? " gekozen" : "") }, r === tip && h("span", { class: "tip" }, "Tip"), h("h3", {}, x.naam), h("p", {}, `“${x.wie}”`), h("p", { class: "klein" }, x.wat),
        h("button", { type: "button", class: "knop" + (r === nu ? "" : " tweede"), "data-r": r, "aria-pressed": String(r === nu), onclick: () => kies(r) }, r === nu ? "Gekozen" : "Kies deze route")))),
      nu && tip && nu !== tip && kaart({}, h("label", { for: rid }, h("strong", {}, "Ik kies deze route omdat …")), tekstvak(h("textarea", { id: rid, rows: 2, value: S().reden[id] || "", oninput: (e) => { S().reden[id] = e.target.value; Werk.bewaar(); } }))));
  };
  teken();
  return el;
}
/* Kleine balk om tijdens het oefenen van route te wisselen */
function routewissel(id) {
  const n = uniek("wissel");
  return h("fieldset", { class: "geenlees" }, h("legend", {}, "Jouw route (wisselen mag altijd)"), h("div", { class: "opties" }, Object.entries(Inhoud.routes).map(([r, x]) => h("label", { class: "optie" },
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
    const kop = [o.vraag && p(o.vraag), gegeven({ ...o, metZeker: true, zeker: c.zeker, merk }, c.v, c.t)];
    if (ok && S().klaar[id]) leeg(el, kaart({ titel: KEN }, kop, feedback(true, zekerZin(true, c.zeker), p("**Deze stap is klaar.**"))));
    else if (ok) leeg(el, kaart({ titel: KEN }, kop, feedback(true, p(c.zeker === "twijfel" ? "Je antwoord klopt, maar je twijfelde. Je mag doorgaan, of de stap nog even doorlopen." : "Je antwoord klopt, maar het was een gok. Loop de stap even door. Op het einde krijg je een nieuwe vraag."),
      h("div", { class: "knoppen" }, c.zeker === "twijfel" && h("button", { type: "button", class: "knop", onclick: () => { S().klaar[id] = true; Werk.bewaar(); App.naar(ONDERDELEN[ONDERDELEN.findIndex((x) => x.id === id) + 1].id); } }, "Ga door naar het volgende"),
        h("button", { type: "button", class: "knop" + (c.zeker === "twijfel" ? " tweede" : ""), onclick: () => naar(0, { versie: 1 - c.versie, v: {} }) }, "Begin met de stap")))));
    else leeg(el, kaart({ titel: KEN }, kop, feedback(false, uitwerking(o)),
      h("div", { class: "knoppen" }, c.snel ? [h("button", { type: "button", class: "knop", onclick: () => naar(0, { versie: 1 - c.versie, v: {} }) }, "Begin met de stap"), h("button", { type: "button", class: "knop tweede", onclick: () => naar(null, { versie: 1 - c.versie, v: {} }) }, "Probeer opnieuw")]
        : c.versie === 0
          ? h("button", { type: "button", class: "knop", onclick: () => naar(null, { versie: 1, v: {} }) }, "Probeer opnieuw met een nieuwe vraag")
          : h("button", { type: "button", class: "knop", onclick: () => {
            S().route[id] = "samen"; delete S().reden[id];
            if (tipVoor(id) !== "samen") S().reden[id] = `Opnieuw na “${KEN}”`;
            for (const k of Object.keys(S().oef)) if (k.startsWith(id + ".") && !k.startsWith("stap5.skate.")) delete S().oef[k];
            naar("oefenen", { versie: 0, v: {} });
          } }, "Oefen opnieuw met Samen op weg"))));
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
  const stapLink = () => terug && h("p", {}, h("button", { type: "button", class: "tekstknop", onclick: () => App.naar("stap" + terug) }, `Terug naar stap ${terug}`), ". Daarna mag je deze vraag opnieuw proberen.");
  const teken = (focus) => {
    const t = S().toets[id] || { v: {} }, v = structuredClone(t.v), af = toetsJuist(id);
    const klad = () => { if (samen) { S().toets[id] = { v }; Werk.bewaar(); } };
    leeg(el, leesKnop(() => el), kop());
    if (af && !model) el.append(gegeven({ velden, opmaak }, t.v, t.t), feedback(true));
    else if (!model) {
      el.append(poging({ velden, opmaak, v, knop: samen ? null : "Kijk na", bijTypen: klad, op: () => { S().toets[id] = toetsUit(o, v, (t.n || 0) + 1); teken(true); meld(el); } }));
      if (t.uit === "fout") el.append(feedback(false, bijFout ? bijFout() : tweedeKans && t.n === 1 ? p("Kijk je antwoord nog eens na. Je mag het nu nog één keer verbeteren.") : stapLink()));
    } else {
      const tid = uniek("t"), ta = h("textarea", { id: tid, rows: 3, value: v.tekst || "", oninput: () => { v.tekst = ta.value; klad(); } });
      const melding = h("p", { class: "melding", role: "status" });
      const els = {}; velden.forEach((f) => { els[f.k] = Veld.maak(f, v, klad, els); });
      el.append(h("form", { novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        if (samen) return;
        const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
        melding.textContent = mis ? Veld.leegZin(mis) : !v.tekst?.trim() ? "Schrijf eerst zelf een antwoord." : "";
        if (melding.textContent) return;
        S().toets[id] = toetsUit(o, v); teken(true); meld(el);
      } }, Object.values(els), h("label", { for: tid }, h("strong", {}, "Jouw antwoord")), tekstvak(ta), hulp && starters(hulp), !samen && h("div", { class: "knoppen" }, h("button", { class: "knop" }, "Vergelijk met de oplossing")), melding));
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
      if (mis.length) { melding.textContent = `Beantwoord eerst alle vragen. Nog niet klaar: vraag ${mis.map((o) => o.nr).join(", ")}.`; return; }
      for (const o of wacht) S().toets[o.id] = toetsUit(o, S().toets[o.id].v, 1);
      teken(true); meld(el);
    };
    leeg(el, kaarten, wacht.length > 0 && h("div", { class: "knoppen groepknop" }, h("button", { type: "button", class: "knop", onclick: kijk }, "Kijk alles na"), h("span", { class: "klein" }, "Dit kan pas als je alle vragen hebt beantwoord.")), wacht.length > 0 && melding);
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}
