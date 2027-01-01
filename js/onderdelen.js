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
/* stilleLegende: de vraag staat er al boven. De legende is er dan enkel voor schermlezers. */
function opties(naam, legende, keuzes, gekozen, bij, onder, { noot, teken, stilleLegende } = {}) {
  const n = uniek(naam);
  return h("fieldset", {}, h("legend", { class: stilleLegende && "vh" }, rijk(legende), noot && h("span", { class: "legendenoot" }, noot)), h("div", { class: "opties" + (onder ? " onder" : "") },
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
  (vak.matches("fieldset") ? vak.querySelector("input:not(:disabled)") : vak).focus();
  return vak;
}
/* Springt naar het eerste lege vak van een veld, of anders naar het veld zelf. */
const springNaar = (el) => wijsLeeg(el) || el.querySelector("input, select, button")?.focus();
const vulIn = (f) => "Vul dit nog in. " + Veld.leegZin(f);
const starters = (tekst) => h("details", { class: "starter" }, h("summary", {}, "Hulp nodig? Open een zinsstarter"), [tekst].flat().map((t) => p(t)));

/* ---------- Open vraag ---------- */
const antwoord = (id) => S().antw[id]?.v?.trim() || "";
const openKlaar = (id, metModel) => () => !!antwoord(id) && (!metModel || !!S().antw[id].gezien);
/* optioneel: mag leeg blijven. extraKnop: komt onder het tekstvak. kop: staat boven het vak in plaats van de vraag. */
function open({ id, q, hulp, model, modelKnop = "Vergelijk met de uitleg", rijen, kop, criteria, optioneel, extraKnop }) {
  const vid = uniek("open"), st = () => (S().antw[id] ||= { v: "", q: plat(q) });
  const ta = h("textarea", { id: vid, rows: rijen || 3, value: S().antw[id]?.v || "" });
  const uit = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const weetrij = extraKnop && h("div", { class: "weetrij" }, extraKnop);
  const el = h("div", { class: "vraagblok", "data-mag": optioneel ? "" : null }, h("label", { for: vid }, h("strong", {}, kop || rijk(plat(q))), kop && h("span", { class: "vh" }, " " + plat(q))), tekstvak(ta), hulp && starters(hulp));
  const toon = () => { leeg(uit, h("div", { class: "feedback", tabindex: "-1" }, [model].flat().map((m) => (typeof m === "string" ? p(m) : m)))); el.querySelector(".vergelijk").hidden = true; };
  ta.addEventListener("input", () => { st().v = ta.value; Werk.bewaar(); if (ta.value.trim()) melding.textContent = ""; });
  ta.addEventListener("change", () => meld(el));
  if (model) {
    const knop = maakKnop("knop tweede vergelijk", () => {
      if (!antwoord(id)) { melding.textContent = "Schrijf eerst zelf iets op. Ook een idee waar je niet zeker van bent, telt."; ta.focus(); return; }
      st().gezien = true; toon(); uit.firstChild.focus(); meld(el);
    }, modelKnop);
    el.append(h("div", { class: "knoppen" }, knop, weetrij), melding, uit);
    if (S().antw[id]?.gezien || KIJK) toon();
  } else el.append(weetrij || "", melding);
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
function keuze({ id, q, opties: lijstje, juist, fout, onder, noot, toonJuist }) {
  const uit = h("div", {}), el = h("div", { class: "vraagblok" });
  const toon = () => { const v = S().antw[id]?.v; if (!juist || !v) return;
    el.querySelectorAll(".merk").forEach((x) => x.remove()); el.querySelector("input:checked")?.closest("label").append(merkje(v === juist));
    /* Denkvraag: toon ook met een vinkje welk antwoord wel juist was. */
    if (toonJuist) { if (v !== juist) el.querySelector(`input[value="${juist}"]`).closest("label").append(merkje(true)); return; }
    leeg(uit, feedback(v === juist, v !== juist && tipje(p(fout)))); };
  el.append(opties(id, q, lijstje, S().antw[id]?.v, (v) => { S().antw[id] = { v, q: plat(q), t: lijstje.find((o) => o[0] === v)[1] }; toon(); meld(el); }, onder, { noot }), uit);
  toon();
  return el;
}

/* Een klikvraag vooraf. Na het kiezen verschijnt een korte uitleg, met een vinkje bij het juiste antwoord. */
function denkvraag({ id, intro, q, opties: lijstje, juist, na }) {
  const uit = h("div", {}), kies = keuze({ id, q, opties: lijstje, juist, toonJuist: true, noot: "Weet je het nog niet zeker? Doe een gokje.", onder: true });
  const toon = () => leeg(uit, S().antw[id]?.t || KIJK ? mascotte(p(na)) : "");
  kies.addEventListener("voortgang", toon); toon();
  return kaart({}, intro && p(intro), kies, uit);
}

/* ---------- Velden ---------- */
/* Een berekening met vier vakken telt als één veld. f.vakken = [{ k, naam, antw, vast }], vast = staat er al. Voor 2.3.0 was dit veld één bedrag: dat is nu het laatste vak. */
const somStand = (r) => (typeof r === "string" ? { over: r } : r || {});
const somTeken = (f, i) => (i === 0 ? "" : i === f.vakken.length - 1 ? "=" : "−");
/* Een open berekening: de leerling typt ze zelf helemaal. f.bedragen = wat er zeker in moet staan. Oud werk met vier vakken wordt één zin. */
const bewijsTekst = (r) => (r && typeof r === "object" ? `${r.ontvangen || "…"} − ${r.betaald || "…"} − ${r.door || "…"} = ${r.over || "…"}` : r || "");
const Veld = {
  geldig: (f, r) => f.soort === "bewijs" ? /\d.*[-+−\u2013\u2014=]/s.test(bewijsTekst(r)) : f.soort === "som" ? !!r && typeof r === "object" && f.vakken.every((x) => x.vast || Reken.leesBedrag(r[x.k]) !== null) : f.soort === "keuze" ? !!r : f.soort === "manden" ? f.items.every(([n]) => r?.[n]) : f.soort === "plaats" ? !!r && f.begrippen.every((b) => r[b]) : f.soort === "zin" ? !!r?.trim() : f.soort === "vier" ? /\d/.test(r || "") : f.soort === "herstel" ? !!r && Object.keys(r).length > 0 && Object.values(r).every((x) => Reken.leesBedrag(x) !== null) : Reken.leesBedrag(r) !== null,
  juist: (f, r) => f.soort === "bewijs" ? Reken.leesBedrag(r) === 0 || Reken.bewijstNul(bewijsTekst(r), f.bedragen) : f.soort === "som" ? (typeof r === "string" ? Reken.leesBedrag(r) === f.vakken.at(-1).antw : f.vakken.every((x) => x.vast || Reken.leesBedrag(r?.[x.k]) === x.antw)) : f.soort === "manden" ? f.items.every(([n, t]) => r?.[n] === t + "%") : f.soort === "keuze" ? r === f.antw || (!!f.ook && r === f.ook) : f.soort === "plaats" ? f.begrippen.every((b) => r[b] === (b === "maatstaf" ? "excl" : b)) : f.soort === "zin" ? true : f.soort === "vier" ? Reken.zijnVierTarieven(r) : f.soort === "herstel" ? ["excl", "btw", "incl"].every((k) => herstelMis(f.factuur).includes(k) ? Reken.leesBedrag(r?.[k]) === factuurJuist(f.factuur)[k] : r?.[k] === undefined) : Reken.leesBedrag(r) === f.antw,
  leegZin: (f) => f.soort === "bewijs" ? "Schrijf je berekening." : f.soort === "manden" ? "Leg elk product in een mandje." : f.soort === "keuze" ? "Kies bij elke vraag een antwoord." : f.soort === "plaats" ? "Zet elk begrip op de factuur." : f.soort === "zin" ? "Vul de zin aan." : f.soort === "vier" ? "Vul de tarieven in." : f.soort === "herstel" ? "Duid aan welk bedrag niet klopt en vul het juiste in." : f.eenheid && f.eenheid !== "€" ? "Vul een getal in." : "Vul een bedrag in.",
  waarde: (f, r) => f.soort || (f.eenheid && f.eenheid !== "€") ? r + (f.eenheid === "%" ? "%" : "") : euro(Reken.leesBedrag(r)),
  tekst: (f, r) => f.soort === "bewijs" ? plat(f.label) + " " + bewijsTekst(r) : f.soort === "som" ? plat(f.label) + " " + f.vakken.map((x, i) => `${somTeken(f, i)} ${euro(x.vast ? x.antw : Reken.leesBedrag(r[x.k]))}`).join(" ").trim() : f.soort === "manden" ? f.items.map(([n]) => `${n}: ${r[n]}`).join(", ") : f.soort === "plaats" ? "begrippen op de factuur gezet" : f.soort === "herstel" ? Object.entries(r).map(([k, x]) => `${{ excl: "Bedrag", btw: "Btw", incl: "Te betalen" }[k]} verbeterd naar ${euro(Reken.leesBedrag(x))}`).join(", ") : (f.label ? plat(f.label) + ": " : "") + Veld.waarde(f, r),
  maak(f, v, bij, eerder, merk, laatst) {
    const zet = (x) => { v[f.k] = x; bij(f.k); }, teken = merk && merk(f);
    if (f.soort === "plaats") return plaats(f, v, bij, eerder, laatst);
    if (f.soort === "herstel") return herstel(f, v, bij, laatst);
    if (f.soort === "manden") return manden(f, v, bij, laatst);
    if (f.soort === "som") return som(f, v, bij, laatst);
    if (f.soort === "bewijs") { const id = uniek("bewijs"), ta = h("textarea", { id, rows: 2, value: bewijsTekst(v[f.k]), oninput: () => zet(ta.value) }); return h("div", { class: "bewijs" }, h("label", { for: id }, h("strong", {}, f.label)), tekstvak(ta), laatst && merkje(Veld.juist(f, laatst[f.k]))); }
    if (f.soort === "keuze" && f.lijst) {
      const id = uniek("kies");
      return h("div", { class: "veld" }, h("label", { for: id }, f.label), h("span", { class: "met" }, h("select", { id, disabled: !!f.dicht?.(), onchange: (e) => zet(e.target.value) }, h("option", { value: "" }, "Kies"), f.opties.map((o) => h("option", { value: o, selected: v[f.k] === o }, o))), teken));
    }
    /* Een zin kijkt de app niet na: de leerling vergelijkt zelf met een voorbeeld. */
    if (f.soort === "zin") { const id = uniek("zin"), ta = h("textarea", { id, rows: 2, value: v[f.k] || "", oninput: () => zet(ta.value) }); return h("div", { class: "vraagblok" }, h("label", { for: id }, h("strong", {}, f.label)), tekstvak(ta)); }
    if (f.soort === "keuze") return opties(f.k, f.label, f.opties.map((o) => [o, o]), v[f.k], zet, f.onder, { teken, stilleLegende: f.stil });
    const id = uniek("veld"), eenheid = f.eenheid || (f.soort === "vier" ? "" : "€");
    const inp = h("input", { id, type: "text", class: f.soort === "vier" ? "" : "getal", inputmode: f.soort === "vier" ? null : "decimal", autocomplete: "off", value: v[f.k] || "", "aria-label": f.kort ? f.label : null, oninput: () => zet(inp.value) });
    return h(f.kort ? "span" : "div", { class: f.kort ? "kort" : "veld" + (f.kleur ? " kl " + f.kleur : "") }, !f.kort && h("label", { for: id }, f.label),
      h("span", { class: "met" }, eenheid && eenheid !== "%" && h("span", { "aria-hidden": "true" }, eenheid), inp, eenheid === "%" && h("span", { "aria-hidden": "true" }, "%"), teken), f.soort === "vier" && h("span", { class: "zo" }, "Zet een spatie of een komma tussen de tarieven."));
  },
};

/* formule: de berekening in woorden, erboven. na: wat er staat zodra de berekening juist is. */
function som(f, v, bij, laatst) {
  v[f.k] = somStand(v[f.k]);
  const lag = laatst && somStand(laatst[f.k]);
  return h("div", { class: "somveld", role: "group", "aria-label": plat(f.label) }, h("strong", {}, f.label), f.formule && p(f.formule), h("div", { class: "somrij" }, f.vakken.map((x, i) => {
    const inp = !x.vast && h("input", { type: "text", class: "getal", inputmode: "decimal", autocomplete: "off", value: v[f.k][x.k] || "", "aria-label": x.naam, oninput: () => { v[f.k][x.k] = inp.value; bij(f.k); } });
    return h("span", { class: "met" }, i > 0 && h("span", {}, somTeken(f, i)), inp ? [h("span", { "aria-hidden": "true" }, "€"), inp, lag && merkje(Reken.leesBedrag(lag[x.k]) === x.antw)] : euro(x.antw));
  })), f.na && lag && Veld.juist(f, lag) && p(f.na));
}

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
      hier.map(chip), vast ? maakKnop("tekstknop", (e) => { e.stopPropagation(); zet(vast, k); }, `Zet hier`, h("span", { class: "vh" }, ` (${BEGRIP[vast]} bij ${FACTUURPLEK[k]})`)) : !hier.length && h("span", {}, "Nog leeg"));
  };
  const teken = (focus) => {
    const over = f.begrippen.filter((b) => !stand()[b]);
    leeg(el, h("p", { class: "klein" }, "Sleep elk begrip naar de factuur. Of klik op een begrip en daarna op de juiste plaats. Er kan meer dan één begrip op dezelfde plaats."),
      h("div", { class: "begrippen", role: "group", "aria-label": "Begrippen" }, over.length ? over.map(chip) : h("span", {}, "Alle begrippen staan op de factuur. Klik op een begrip om het te verplaatsen.")),
      factuur(f.factuur, { cel: (k) => eerder?.[k], naast: doel, kleur: !!laatst && Veld.juist(f, laatst[f.k]) }));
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
        h("strong", {}, t), h("div", { class: "inmand" }, f.items.map((x) => x[0]).filter((n) => stand()[n] === t).map(chip), vast && maakKnop("tekstknop", (e) => { e.stopPropagation(); zet(vast, t); }, "Leg hier", h("span", { class: "vh" }, ` (${vast} bij ${t})`)))))));
    if (focus) [...el.querySelectorAll("[data-n]")].find((x) => x.dataset.n === focus)?.focus();
  };
  teken();
  return el;
}

/* Een fout in een factuur: de leerling duidt elk fout bedrag aan en typt ernaast het juiste. f.factuur = de factuur zoals ze er staat, met de fout. */
const factuurJuist = (x) => ({ excl: x.excl, btw: Reken.btw(x.excl, x.tarief), incl: Reken.incl(x.excl, x.tarief) });
const factuurStaat = (x) => ({ ...factuurJuist(x), btw: x.fouteBtw ?? Reken.btw(x.excl, x.tarief), incl: x.foutTotaal });
const herstelMis = (x) => { const goed = factuurJuist(x), staat = factuurStaat(x); return Object.keys(goed).filter((k) => goed[k] !== staat[k]); };
function herstel(f, v, bij, laatst) {
  const stand = () => (v[f.k] ||= {}), el = h("div", {}), naam = { excl: "Bedrag", btw: "Btw", incl: "Te betalen" }, lag = laatst?.[f.k];
  const naast = (k) => {
    if (stand()[k] === undefined) return maakKnop("tekstknop foutknop", () => { stand()[k] = ""; bij(f.k); teken(k); }, "Dit klopt niet", h("span", { class: "vh" }, ` (${naam[k]})`));
    const inp = h("input", { type: "text", class: "getal", inputmode: "decimal", autocomplete: "off", "data-k": k, value: stand()[k], "aria-label": `Juist bedrag bij ${naam[k]}`, oninput: () => { stand()[k] = inp.value; bij(f.k); } });
    return h("div", {}, h("span", { class: "met" }, "Juist: €", inp, lag?.[k] !== undefined && lag[k] === stand()[k] && merkje(herstelMis(f.factuur).includes(k) && Reken.leesBedrag(lag[k]) === factuurJuist(f.factuur)[k])),
      maakKnop("tekstknop foutknop klein", () => { delete stand()[k]; bij(f.k); teken(k); }, "Toch niet fout", h("span", { class: "vh" }, ` (${naam[k]})`)));
  };
  const teken = (focus) => {
    leeg(el, h("p", { class: "klein" }, "Klik naast elk bedrag dat niet klopt en vul het juiste bedrag in." + (f.een ? "" : " Er kan meer dan één bedrag fout zijn.")), factuur(f.factuur, { naast, doorstreept: (k) => stand()[k] !== undefined }));
    if (focus) (el.querySelector(`[data-k=${focus}]`) || el.querySelector(".foutknop"))?.focus();
  };
  teken();
  return el;
}

/* Staat er bij elk veld een antwoord? */
const volledigJuist = (velden, v) => velden.every((f) => Veld.juist(f, v[f.k]));
const volledig = (velden, v) => velden.every((f) => Veld.geldig(f, v?.[f.k]));
/* Na het nakijken: het juiste antwoord naast een fout antwoord. */
const antwoordMerk = (v) => (f) => Veld.juist(f, v[f.k]) || (f.soort === "keuze" && !f.lijst) ? merkje(Veld.juist(f, v[f.k])) : h("span", { class: "merk fout" }, icoon("vraag"), "Juist antwoord: " + (f.soort ? f.antw : f.eenheid === "%" ? Reken.getal(f.antw) + "%" : euro(f.antw)));
const metGetal = (velden) => velden.some((f) => !f.soort || f.soort === "som" || f.soort === "bewijs");
const rekenKnop = () => h("button", { type: "button", class: "rekenknop geenlees", title: "Open de rekenmachine", "aria-label": "Open de rekenmachine", onclick: () => App.rekenmachine() }, icoon("reken"));

/* Vraag bij een foute poging: eerst een typische fout, anders de algemene vraag van de stap. */
function gerichteVraag(velden, v, algemeen) {
  const fout = velden.filter((f) => !Veld.juist(f, v[f.k]));
  for (const f of fout) { const t = f.fout?.(f.soort ? v[f.k] : Reken.leesBedrag(v[f.k])); if (t) return t; }
  return algemeen;
}
/* In stap 1 gaat het nog niet over btw. Vanaf stap 2a staat er in stappenplan 1 "zonder btw" bij. */
const planVan = (n) => { const x = Inhoud.plannen[n]; return x?.later && !/^#\/o\/stap1(\/|$)/.test(location.hash) && App.open(deel("stap2a")) ? { ...x, ...x.later } : x; };
const stappenplan = (n) => { const x = planVan(n); return h("div", {}, h("strong", {}, "Stappenplan: " + x.titel.toLowerCase()), x.intro && p(x.intro), lijst(x.stappen, "ol"), x.slot && p(x.slot)); };

/* ---------- Oefening met feedbacklus ---------- */
/* boven(els): een tabel die boven de vraag staat. tip: verschijnt na een eerste fout. Na drie fouten komt de oplossing, met de vraag bij welke regel het misliep.
   Bij de mandjes staat die vraag er niet: daar is de oefening af zodra de oplossing er staat. */
const oefAf = (id) => { const o = S().oef[id]; return !!o && (o.s === "juist" || (o.s === "getoond" && (o.regel != null || "mand" in o.v))); };
const VRAAG_EXPERT = "Begrijp je niet waar je fout zit? Spreek dan de expert aan. Je mag ook verder werken ondertussen.";
const eersteKeer = (id) => S().oef[id]?.s === "juist" && S().oef[id].n === 1;
function oefening(o) {
  const el = h("form", { class: "oef", novalidate: true });
  const st = () => (S().oef[o.id] ||= { v: {}, n: 0 });
  const wis = (s) => { S().oef[o.id] = s; };
  function teken(naCheck) {
    const s = S().oef[o.id] || { v: {}, n: 0 }, af = s.s, laatst = s.l;
    const uit = h("div", {}), melding = h("p", { class: "melding", role: "status" });
    const v = structuredClone(s.v), els = {};
    const bij = () => { if (S().oef[o.id]?.s) return; st().v = v; Werk.bewaar(); };
    for (const f of o.velden) els[f.k] = Veld.maak(f, v, bij, els, veldMerk(laatst), laatst);
    const gevuld = () => Object.values(v).some((x) => (typeof x === "string" ? x.trim() : Object.keys(x).length));
    const hints = !af && (o.hints || []).map((t, i) => {
      const vak = h("div", { hidden: !KIJK }, typeof t === "string" ? p(t) : t());
      return h("div", {}, maakKnop("tekstknop", () => { if (gevuld()) vak.hidden = !vak.hidden; else melding.textContent = "Probeer eerst zelf en vul al iets in. Daarna kun je hulp openen."; }, o.hints.length > 1 ? `Hulp ${i + 1}` : "Hulp"), vak);
    });
    const regeltip = h("div", {}), regelTip = () => leeg(regeltip, st().regel === -1 && tipje(p("Geen probleem. Vergelijk je antwoord regel per regel met de oplossing. Stop bij de eerste regel die anders is."), p("Vind je het niet? Toon dit aan de expert. Je mag ondertussen verder werken.")));
    if (af === "getoond" && s.regel === -1) regelTip();
    if (laatst) {
      if (af === "juist") uit.append(feedback(true));
      else if (af === "getoond") uit.append(feedback(false, h("p", {}, "Dit is de uitgewerkte oplossing:"), h("ol", { class: "uitwerking" }, o.oplossing.map((r) => h("li", {}, rijk(r)))),
        !o.velden.some((f) => f.soort === "manden") && opties("regel", "Bij welke regel liep het bij jou mis?", [...o.oplossing.map((r, i) => [String(i), `Regel ${i + 1}`]), ["-1", "Ik weet het niet"]], s.regel != null ? String(s.regel) : null, (x) => { st().regel = Number(x); regelTip(); meld(el); }), regeltip));
      else uit.append(feedback(false, tipje(p(gerichteVraag(o.velden, laatst, o.algemeen || planVan(o.plan).vraag)), s.n === 1 && o.tip && p(o.tip), s.n === 1 && p("Probeer het nog eens.")), o.bijFout?.(), s.n >= 2 && o.planTekst && p(o.planTekst), s.n >= 2 && o.plan && !o.planTekst && [o.plannen || o.plan].flat().map(stappenplan)));
    }
    leeg(el, o.boven?.(els), o.lees && leesKnop(() => el), o.titel && h("h3", {}, o.titel), o.vraag && p(o.vraag), o.beeld?.(),
      o.opmaak ? o.opmaak(els) : !o.boven && h("div", { class: "velden" }, Object.values(els)), hints && hints.length > 0 && h("div", { class: "knoppen" }, hints),
      !af && h("div", { class: "knoppen" }, h("button", { class: "knop" }, "Kijk na"), metGetal(o.velden) && rekenKnop()), melding, uit);
    if (af) el.querySelectorAll(".getal, select, .begrip, .foutknop, .velden input").forEach((x) => { x.disabled = true; });
    if (naCheck) uit.firstChild?.focus();
    el.onsubmit = (e) => {
      e.preventDefault();
      if (S().oef[o.id]?.s) return;
      const mis = o.velden.find((f) => !Veld.geldig(f, v[f.k]));
      if (mis) { melding.textContent = vulIn(mis); springNaar(els[mis.k]); return; }
      const x = st();
      if (o.route) x.r = o.route; // de vorm van deze oefening hangt af van de route: wisselen verandert niets aan wat al klaar is
      x.v = v; x.l = structuredClone(v); x.n++; x.q = plat(o.q || o.vraag || o.titel); x.t = o.velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ");
      if (o.velden.every((f) => Veld.juist(f, v[f.k]))) x.s = "juist"; else if (x.n >= 3) x.s = "getoond";
      wis(x); teken(true); meld(el);
    };
  }
  teken();
  return el;
}
const stuk = (o) => ({ maak: () => oefening(o), klaar: () => oefAf(o.id) });

/* Wat er staat als ook de laatste oefening van een reeks niet meteen lukte. Lukte ze later wel, dan zegt de app dat eerst. */
function reeksSlot(id, stap, r) {
  if (!stap || r === "samen") return p(VRAAG_EXPERT);
  const nieuw = r === "kracht" ? "duwtje" : "samen", naam = Inhoud.routes[nieuw].naam;
  return [p(S().oef[id].s === "juist" ? `Het is gelukt. Wil je de volgende keer meer hulp? Kies dan de route **${naam}**.` : `Dit is nog lastig. Een route met meer hulp kan helpen: **${naam}**. Je werk blijft bewaard.`),
    maakKnop("knop tweede", () => { S().route[stap] = nieuw; Werk.bewaar(); App.teken(); }, "Wissel van route")];
}
/* Oefening plus gelijkaardige oefeningen na een fout. Wie "Samen op weg" kiest, mag er ook zelf nog een vragen.
   slot(gelukt): wat er verschijnt als ook de laatste oefening niet meteen lukt. */
function reeksKlaar(ids) { for (const id of ids) { if (!oefAf(id)) return false; if (eersteKeer(id)) return true; } return true; }
/* Er staat altijd maar één oefening op het scherm. */
function reeks(eerste, extra, stap, slot) {
  const alle = [eerste, ...extra.map((o) => ({ ...o, titel: "Nog een oefening", lees: true }))], ids = alle.map((o) => o.id), route = () => S().route[stap] || "samen";
  if (KIJK) return h("div", {}, alle.map(oefening));
  const el = h("div", {}), onder = h("div", {});
  let n = 0; while (n < alle.length - 1 && oefAf(ids[n]) && S().oef[ids[n + 1]]) n++;
  const ga = (d) => { n += d; S().oef[ids[n]] ||= { v: {}, n: 0 }; Werk.bewaar(); teken(); el.querySelector("form.oef input:not(:disabled), form.oef select, form.oef .begrip, form.oef")?.focus(); };
  const knop = (tekst, d, klas = "") => maakKnop("knop" + klas, () => ga(d), tekst);
  const kijk = () => {
    const laatste = n === alle.length - 1, r = route(), id = ids[n];
    leeg(onder, !oefAf(id) ? "" : eersteKeer(id) ? !laatste && stap && r === "samen" && h("div", { class: "knoppen" }, knop("Ik wil nog een oefening", 1, " tweede"))
      : !laatste ? h("div", { class: "nogeens" }, p("Nog één keer, zodat het blijft hangen."), knop("Naar de volgende oefening", 1))
      : h("div", { class: "feedback" }, slot ? slot(S().oef[id].s === "juist") : reeksSlot(id, stap, r)),
      n > 0 && h("p", { class: "klein" }, maakKnop("tekstknop", () => ga(-1), "Bekijk de vorige oefening")));
  };
  const teken = () => { leeg(el, oefening(alle[n]), onder); kijk(); };
  teken();
  el.addEventListener("voortgang", kijk);
  return el;
}
const reeksStuk = (eerste, extra, stap) => ({ maak: () => reeks(eerste, extra, stap), klaar: () => reeksKlaar([eerste, ...extra].map((o) => o.id)) });

/* Zoals reeks, maar alles blijft onder elkaar staan: de volgende oefening verschijnt pas onderaan als de vorige niet meteen juist was. */
function reeksOnder(eerste, extra, stap) {
  const alle = [eerste, ...extra.map((o) => ({ titel: "Nog een oefening", ...o }))], ids = alle.map((o) => o.id), route = () => S().route[stap] || "samen";
  if (KIJK) return h("div", {}, alle.map((o) => kaart({}, oefening(o))));
  const el = h("div", {}), onder = h("div", {}); let n = 0;
  const erbij = () => { if (n) el.append(p("Nog één keer, zodat het blijft hangen.", "nogeens")); el.append(kaart({}, oefening(alle[n++]))); };
  const kijk = () => {
    while (n < alle.length && oefAf(ids[n - 1]) && (!eersteKeer(ids[n - 1]) || S().oef[ids[n]])) erbij();
    const id = ids[n - 1], r = route();
    leeg(onder, !oefAf(id) ? "" : eersteKeer(id) ? n < alle.length && r === "samen" && h("div", { class: "knoppen nogeens" }, maakKnop("knop tweede", () => { S().oef[ids[n]] = { v: {}, n: 0 }; const hier = n; kijk(); meld(el); el.querySelectorAll("form.oef")[hier].querySelector("input, .begrip")?.focus(); }, "Ik wil nog een oefening"))
      : n === alle.length && h("div", { class: "feedback nogeens" }, reeksSlot(id, stap, r)));
    el.append(onder);
  };
  erbij(); kijk();
  el.addEventListener("voortgang", kijk);
  return el;
}
/* Een oefening die de leerling zelf vroeg, moet niet af. */
const reeksOnderStuk = (eerste, extra, stap) => ({ maak: () => reeksOnder(eerste, extra, stap), klaar: () => reeksKlaar([eerste, ...extra].map((o) => o.id)) });

/* ---------- Eén poging: startvraag, stapcheck en quizvraag delen dit formulier ---------- */
/* af: het antwoord is gegeven. Het formulier blijft dan staan zoals de leerling het invulde, maar is niet meer te wijzigen. */
/* knop: null = zonder knop, want dit formulier wordt samen met andere nagekeken. laatst: het nagekeken antwoord, met een vinkje of vraagteken ernaast. */
function poging({ velden, opmaak, v, metZeker, zeker, knop = "Kijk na", op, bijTypen, af, laatst, merk = veldMerk(laatst), rekenen = metGetal(velden) }) {
  const el = h("form", { novalidate: true }), els = {}, melding = h("p", { class: "melding", role: "status" }); let z = zeker;
  for (const f of velden) els[f.k] = Veld.maak(f, v, () => bijTypen?.(v), els, merk, laatst);
  el.append(opmaak ? opmaak(els) : h("div", { class: "velden" }, Object.values(els)), metZeker ? zekerheid(z, (x) => { z = x; }) : "");
  if (af) { el.classList.add("af"); el.querySelectorAll("input, select, textarea, button").forEach((x) => { x.disabled = true; }); }
  else if (knop || rekenen) el.append(h("div", { class: "knoppen" }, knop && h("button", { class: "knop" }, knop), rekenen ? rekenKnop() : ""), melding);
  el.onsubmit = (e) => {
    e.preventDefault();
    if (af || !knop) return;
    const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
    melding.textContent = mis ? vulIn(mis) : metZeker && !z ? "Duid ook aan hoe zeker je bent." : "";
    if (mis) springNaar(els[mis.k]); else if (melding.textContent) wijsLeeg(el);
    if (!melding.textContent) op(velden.every((f) => Veld.juist(f, v[f.k])), z);
  };
  return el;
}
/* Het gegeven antwoord, in dezelfde opmaak als bij het invullen. t = het antwoord als tekst. */
const gegeven = (o, v, t) => volledig(o.velden, v) ? poging({ ...o, v: structuredClone(v), af: true }) : h("p", {}, "Jouw antwoord: ", vet(t || "nog niets"));

/* ---------- Startvraag met tip, en routekeuze ---------- */
function tipVoor(id) { const t = S().toets["start." + id]; if (!t?.uit) return null; return t.uit !== "juist" ? "samen" : t.zeker === "zeker" ? "kracht" : "duwtje"; }
const startKlaar = (id) => () => !!tipVoor(id);
const routeKlaar = (id) => () => !!S().route[id];
function startvraag(id, { vraag, velden, formule }) {
  const el = h("div", {}), k = "start." + id;
  const klaar = (uit, zeker, v) => { S().toets[k] = { v, uit, zeker, q: plat(vraag), t: velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") }; if (zeker) S().zeker[k] = zeker; teken(); el.querySelector(".feedback").focus(); meld(el); };
  const teken = () => {
    const t = S().toets[k];
    if (!t?.uit) { const v = {}; return leeg(el, p(vraag), poging({ velden, v, metZeker: true, op: (ok, z) => klaar(ok ? "juist" : "fout", z, v) })); }
    leeg(el, p(vraag), gegeven({ velden, metZeker: true, zeker: t.zeker, laatst: t.v }, t.v, t.t), feedback(t.uit === "juist", zekerZin(t.uit === "juist", t.zeker, velden.length > 1), t.uit !== "juist" && p(`De formule: ${formule}.`)));
  };
  teken();
  return el;
}
/* De route van de tip krijgt de startknop. Daaronder staan de twee andere routes, elk als één knop. */
function routekeuze(id) {
  const tip = tipVoor(id) || "samen";
  const start = (r) => { S().route[id] = r; Werk.bewaar(); App.naar(id, "oefenen"); };
  return kaart({ titel: "Zo ga je oefenen" }, p(`Je kunt kiezen uit 3 routes. Op basis van je antwoord hierboven stel ik de route **“${Inhoud.routes[tip].naam}”** voor: ${Inhoud.routes[tip].wat.toLowerCase()}.`),
    maakKnop("knop", () => start(tip), "Start met deze route"),
    h("div", { class: "andereroutes", "data-mag": "" }, p("Wil je een andere route volgen? Dit zijn je opties, klik om te starten."),
      Object.entries(Inhoud.routes).filter(([r]) => r !== tip).map(([r, x]) => maakKnop("knop tweede routeoptie", () => start(r), vet(x.naam), h("span", {}, x.wat + ".")))));
}
/* Tijdens het oefenen van route wisselen. Staat dichtgeklapt. */
function routewissel(id, start) {
  if (start && !S().route[id] && !KIJK) { S().route[id] = start; Werk.bewaar(); }
  const n = uniek("wissel"), nu = S().route[id] || "samen";
  return h("details", { class: "geenlees routewissel", "data-mag": "" }, h("summary", {}, `Jouw route: ${Inhoud.routes[nu].naam}`), h("fieldset", {}, h("legend", { class: "gewoon" }, "Wisselen mag altijd."), h("div", { class: "opties" }, Object.entries(Inhoud.routes).map(([r, x]) => h("label", { class: "optie" },
    h("input", { type: "radio", name: n, value: r, checked: nu === r, onchange: () => { S().route[id] = r; Werk.bewaar(); App.teken(".routewissel summary"); } }), x.naam)))));
}

/* ---------- Stapcheck: versie A, daarna B, daarna opnieuw oefenen en C ---------- */
const uitwerking = (o) => h("div", { class: "uitwerking zonder" }, h("h3", {}, "Zo los je deze vraag op"), o.uitwerking());
/* Bewaard per check: versie (0 = A, 1 = B, 2 = C), beurt = de antwoorden van deze versie, juist = welke vragen al lukten (en in welke versie),
   goed = bij een vraag met perVeld: welke velden in een vorige versie al juist waren,
   klad = wat er getypt is maar nog niet nagekeken, hist = elke afgewerkte versie, voor de leerkracht, uit = "juist" of "fout" zodra de versie af is. */
const nieuweCheck = () => ({ versie: 0, beurt: {}, klad: {}, juist: {}, hist: [] });
const checkJuist = (id) => S().check[id]?.uit === "juist";
const checkAf = (id) => checkJuist(id) || (S().check[id]?.uit === "fout" && S().check[id].versie === 2);
function volgendeVersie(id, versie) {
  const c = S().check[id], goed = { ...c.goed };
  for (const [k, b] of Object.entries(c.beurt)) if (b.goed) goed[k] = [...new Set([...(goed[k] || []), ...b.goed])];
  S().check[id] = { ...nieuweCheck(), versie: versie ?? c.versie + 1, juist: c.juist, hist: c.hist, ...(Object.keys(goed).length && { goed }) };
}
/* Na een foute versie B: de oefeningen van dat onderdeel worden leeggemaakt. Het aantal pogingen blijft bewaard voor de leerkracht. Open antwoorden blijven staan. */
function wisOefeningen(id) {
  for (const [k, x] of Object.entries(S().oef)) if (k.startsWith(id + ".")) { if (x.n) S().eerder[k] = (S().eerder[k] || 0) + x.n; delete S().oef[k]; }
  for (const deel of ["scherm", "een"]) for (const k of Object.keys(S()[deel])) if (k.startsWith(id + ".")) delete S()[deel][k];
  for (const k of Object.keys(S().antw)) if (k.startsWith(id + ".pad.")) delete S().antw[k];
  if (S().route[id]) S().route[id] = "samen";
}
/* delen: [{ k, versies: [A, B, C] }], elke versie = { vraag, velden, opmaak, uitwerking, tip, na }, of een functie die dat geeft. na = wat er na het nakijken altijd bij staat.
   perVeld: elk juist veld blijft bewaard, ook als de rest van de vraag fout is. slot() = wat er onder de vragen komt zodra de versie af is. De uitwerking komt dan ook pas op het einde. Alle vragen staan meteen op het scherm. Eén knop onderaan kijkt ze samen na. noot = uitleg bij een vraag die nog open is.
   Wat juist is, blijft bewaard: enkel de foute vragen komen terug in de volgende versie. herhaal(beurt) = [onderdeel, scherm] om opnieuw te oefenen, met true erachter als de leerling daar enkel leest. */
function stapcheck(id, delen, herhaal, snel, slotBeeld) {
  const el = h("div", {}), van = (d, i) => (typeof d.versies[i] === "function" ? d.versies[i]() : d.versies[i]);
  if (!KIJK && !snel && S().check[id]?.snel && S().check[id].uit === "fout") { volgendeVersie(id); Werk.bewaar(); }
  if (!S().check[id] && !S().een.geenhulp) S().een.geenhulp = id;
  const nummer = (d) => delen.length > 1 && h("p", { class: "klein" }, vet(`Vraag ${delen.indexOf(d) + 1}`));
  const teken = (focus) => {
    if (KIJK) return leeg(el, [0, 1, 2].map((i) => kaart({ titel: `Test jezelf. Versie ${"ABC"[i]}` }, delen.map((d) => { const o = van(d, i); return h("div", { class: "checkvraag" }, nummer(d), o.vraag && p(o.vraag), poging({ velden: o.velden, opmaak: o.opmaak, v: {}, knop: null, rekenen: false }), h("p", { class: "klein" }, "Na een fout ziet de leerling dit:"), uitwerking(o), o.na?.()); }), slotBeeld?.(i))));
    const c = S().check[id] || nieuweCheck(), st = () => (S().check[id] ||= c), vragen = delen.filter((d) => c.beurt[d.k] || (!c.uit && c.juist[d.k] === undefined)), stukken = [], open = [];
    for (const d of vragen) {
      const o = van(d, c.versie), b = c.beurt[d.k];
      if (b) {
        const mis = b.uit === "fout", leg = mis && (!slotBeeld || !!c.uit), tip = leg && (o.tip?.(b.v) || gerichteVraag(o.velden, b.v, null));
        stukken.push(h("div", { class: "checkvraag" }, nummer(d), o.vraag && p(o.vraag), gegeven({ ...o, merk: antwoordMerk(b.v), laatst: b.v }, b.v, b.t), feedback(!mis, tip && tipje(p(tip)), leg && uitwerking(o)), o.na?.()));
        continue;
      }
      /* vast: de leerling opende de tariefwijzer, die deze vraag verklapt. */
      const v = structuredClone(c.klad[d.k] || {}), vak = h("div", { class: "checkvraag" }, nummer(d), o.vraag && p(o.vraag), poging({ velden: o.velden, opmaak: o.opmaak, v, knop: null, rekenen: false, af: c.vast?.includes(d.k), bijTypen: () => { st().klad[d.k] = v; Werk.bewaar(); } }), o.noot && !c.vast && p(o.noot, "klein"));
      stukken.push(vak); open.push({ d, o, v, vak });
    }
    const melding = h("p", { class: "melding", role: "status" }), kijkNa = () => {
      const leeg1 = open.find((x) => !volledig(x.o.velden, x.v));
      if (leeg1) { melding.textContent = vulIn(leeg1.o.velden.find((f) => !Veld.geldig(f, leeg1.v[f.k]))); wijsLeeg(leeg1.vak); return; }
      st();
      for (const { d, o, v } of open) {
        const ok = volledigJuist(o.velden, v);
        c.beurt[d.k] = { v, uit: ok ? "juist" : "fout", q: plat(o.q || o.vraag), t: o.velden.map((f) => Veld.tekst(f, v[f.k])).join(" · "), ...(d.perVeld && !ok && { goed: o.velden.filter((f) => Veld.juist(f, v[f.k])).map((f) => f.k) }) };
        delete c.klad[d.k];
        if (ok) c.juist[d.k] = c.versie;
      }
      const fout = vragen.filter((x) => c.beurt[x.k].uit === "fout").map((x) => x.k);
      c.uit = fout.length ? "fout" : "juist"; if (snel) c.snel = true;
      c.hist.push({ versie: c.versie, snel: !!snel, goed: vragen.map((x) => x.k).filter((k) => !fout.includes(k)), fout });
      if (!fout.length) delete S().nog[id]; else if (c.versie === 2) S().nog[id] = herhaal(c.beurt)[0];
      teken(true); meld(el);
    };
    if (open.length) stukken.push(h("div", { class: "knoppen" }, maakKnop("knop", kijkNa, "Kijk na"), open.some((x) => metGetal(x.o.velden)) && rekenKnop()), melding);
    const ga = (doe) => { doe(); Werk.bewaar(); teken(); el.querySelector("input, .begrip, button")?.focus(); };
    const slot = c.uit !== "fout" ? null
      : snel ? h("div", { class: "knoppen" }, maakKnop("knop", () => { volgendeVersie(id); Werk.bewaar(); App.naar(Inhoud.pad.find((o) => o.snel === id).id, 0); }, "Begin met de stap"))
      : c.versie === 0 ? [vragen.some((x) => c.beurt[x.k].uit === "juist") && p("Wat juist was, blijft bewaard."), h("div", { class: "knoppen" }, maakKnop("knop", () => ga(() => volgendeVersie(id)), "Probeer opnieuw"))]
      : c.versie === 1 ? [p("Oefen dit eerst nog eens. Daarna mag je opnieuw proberen."), h("div", { class: "knoppen" }, maakKnop("knop", () => {
        const [doel, scherm, enkelLezen] = herhaal(c.beurt);
        for (const k of enkelLezen?.wis || []) delete S().oef[k];
        if (!enkelLezen) { wisOefeningen(doel); if (!S().klaar[id]) delete S().klaar[doel]; }
        volgendeVersie(id); Object.assign(S().check[id], { her: `${doel}/${scherm}`, ...(enkelLezen?.daarna && { daarna: enkelLezen.daarna }) }); Werk.bewaar(); App.naar(doel, scherm);
      }, "Oefen opnieuw"))]
      : S().klaar[id] ? h("div", { class: "knoppen" }, maakKnop("knop tweede", () => ga(() => volgendeVersie(id, 0)), "Doe de test opnieuw"))
      : p("**Spreek de expert aan. Je mag ondertussen verder werken.**");
    leeg(el, S().een.geenhulp === id && !c.hist.length && p("Je krijgt hier geen hulp, want wat je zelf uit je hoofd haalt, onthoud je langer."), kaart({ titel: "Test jezelf" }, stukken, c.uit && slotBeeld?.(c.versie), slot));
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}

/* ---------- Quizvraag: opfrissen, terugblik, eindquiz, een week later ---------- */
const toetsGedaan = (id) => { const t = S().toets[id]; return !!t?.uit && (t.uit !== "open" || !!t.zelf); };
const toetsJuist = (id) => { const t = S().toets[id]; return t?.uit === "juist" || (t?.uit === "open" && t.zelf === "juist" && t.keuzeOk !== false); };
/* Is alles ingevuld? En het resultaat na het nakijken. */
const toetsVol = ({ id, velden = [], model }) => { const t = S().toets[id], v = t?.klad || t?.v || {}; return velden.every((f) => Veld.geldig(f, v[f.k])) && (!model || !!v.tekst?.trim()); };
function toetsUit({ velden = [], vraag, model }, v, n) {
  const ok = velden.every((f) => Veld.juist(f, v[f.k])), q = plat(vraag);
  return model ? { v, uit: "open", keuzeOk: ok, q, t: [...velden.map((f) => v[f.k]), v.tekst].join(". ") } : { v, uit: ok ? "juist" : "fout", n, q, t: velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") };
}
/* Opent het uitlegscherm van een stap, niet het scherm dat de leerling daar het laatst bekeek. */
const naarUitleg = (nr) => App.naar("stap" + nr, deel("stap" + nr).schermen().find((s) => s.soort === "Uitleg").id);
/* samen: deze vraag wacht op de andere vragen van de groep. Tot dan is er geen knop om na te kijken. */
function toetsvraag(o) {
  const { id, nr, vraag, velden = [], opmaak, beeld, terug, model, bijFout, tweedeKans, samen } = o;
  const el = h("div", { class: "kaart" }), kop = () => [h("p", { class: "klein" }, h("strong", {}, "Vraag " + nr)), rijk(vraag).length && p(vraag), beeld?.()];
  const stapLink = () => terug && h("p", {}, maakKnop("tekstknop", () => naarUitleg(terug), `Terug naar stap ${stapNaam(terug)}`), ". Daarna mag je deze vraag opnieuw proberen.");
  const teken = (focus) => {
    const t = S().toets[id] || { v: {} }, v = structuredClone(t.klad || t.v), af = toetsJuist(id);
    /* apart: deze vraag wordt alleen nagekeken. Typt de leerling er opnieuw in na een fout, dan weet de rest van het scherm dat. */
    const klad = () => { if (samen) { if (t.uit) t.klad = v; else S().toets[id] = { v }; Werk.bewaar(); } else if (o.apart && t.uit === "fout" && !t.opnieuw) { t.opnieuw = true; meld(el); } };
    leeg(el, leesKnop(() => el), kop());
    if (af && !model) el.append(gegeven({ velden, opmaak, laatst: t.v }, t.v, t.t), feedback(true));
    else if (!model) {
      el.append(poging({ velden, opmaak, v, laatst: t.uit === "fout" ? t.v : null, knop: samen ? null : "Kijk na", bijTypen: klad, op: () => { S().toets[id] = toetsUit(o, v, (t.n || 0) + 1); teken(true); meld(el); } }));
      if (t.uit === "fout") el.append(feedback(false, bijFout ? bijFout() : tweedeKans && t.n === 1 ? p("Kijk je antwoord nog eens na. Je mag het nu nog één keer verbeteren.") : stapLink()));
    } else {
      const tid = uniek("t"), ta = h("textarea", { id: tid, rows: 3, value: v.tekst || "", oninput: () => { v.tekst = ta.value; klad(); } });
      const melding = h("p", { class: "melding", role: "status" });
      const els = {}; velden.forEach((f) => { els[f.k] = Veld.maak(f, v, klad, els, veldMerk(t.uit === "open" ? t.v : null)); });
      el.append(h("form", { novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        if (samen) return;
        const mis = velden.find((f) => !Veld.geldig(f, v[f.k]));
        melding.textContent = mis ? Veld.leegZin(mis) : !v.tekst?.trim() ? "Schrijf eerst zelf een antwoord." : "";
        if (melding.textContent) return;
        S().toets[id] = toetsUit(o, v); teken(true); meld(el);
      } }, Object.values(els), h("label", { for: tid }, h("strong", {}, "Jouw antwoord")), tekstvak(ta), !samen && h("div", { class: "knoppen" }, h("button", { class: "knop" }, "Vergelijk met de oplossing")), melding));
      if (t.uit === "open" || KIJK) el.append(h("div", { class: "feedback", tabindex: "-1" }, h("p", {}, h("strong", {}, "Oplossing: "), rijk(model)),
        opties("zelf", "Vergelijk. Hoe zit jouw antwoord?", [["juist", "Juist"], ["bijna", "Bijna"], ["niet", "Nog niet"]], t.zelf, (x) => { S().toets[id].zelf = x; teken(true); meld(el); }), t.zelf && !toetsJuist(id) && [p("Vul je antwoord aan of verbeter het, en vergelijk opnieuw."), bijFout?.(), stapLink()]));
    }
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}
/* Vragen die pas samen nagekeken worden, als overal een antwoord staat. Daarna kan de leerling elke foute vraag apart opnieuw proberen.
   Een vraag met apart: true heeft altijd een eigen knop om na te kijken. */
/* blijft: ook na een fout is er maar één knop, voor alle vragen die nog niet juist zijn. */
function toetsgroep(vragen, { blijft } = {}) {
  const el = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const teken = (focus) => {
    const wacht = vragen.filter((o) => !o.apart && (blijft ? !toetsJuist(o.id) : !S().toets[o.id]?.uit)), eerst = wacht.some((o) => !S().toets[o.id]?.uit), kaarten = vragen.map((o) => toetsvraag({ ...o, samen: wacht.includes(o) }));
    melding.textContent = "";
    const kijk = () => {
      const mis = vragen.filter((o) => (o.apart ? !S().toets[o.id]?.uit : wacht.includes(o) && !toetsVol(o)));
      if (mis.length) { melding.textContent = `Beantwoord eerst alle vragen. Nog niet klaar: vraag ${mis.map((o) => o.nr).join(", ")}.`; wijsLeeg(el.children[vragen.indexOf(mis[0])]); return; }
      /* Na een fout telt enkel wat de leerling echt verbeterde. */
      const nieuw = wacht.filter(({ id }) => { const t = S().toets[id]; return !t.uit || (t.klad && JSON.stringify(t.klad) !== JSON.stringify(t.v)); });
      if (!nieuw.length) { melding.textContent = `Verbeter eerst je antwoord bij vraag ${wacht.map((o) => o.nr).join(", ")}.`; return; }
      for (const o of nieuw) { const t = S().toets[o.id]; S().toets[o.id] = toetsUit(o, t.klad || t.v, (t.n || 0) + 1); }
      teken(true); meld(el);
    };
    leeg(el, kaarten, wacht.length > 0 && h("div", { class: "knoppen groepknop" }, maakKnop("knop", kijk, blijft ? "Kijk na" : "Kijk alles na"), eerst && h("span", { class: "klein" }, "Dit kan pas als je alle vragen hebt beantwoord.")), wacht.length > 0 && melding);
    if (focus) el.querySelector(".feedback")?.focus();
  };
  teken();
  return el;
}
