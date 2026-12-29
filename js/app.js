/* Navigatie, pad, overzicht en de hulpmiddelen die altijd in beeld zijn. */
"use strict";
const deel = (id) => ONDERDELEN.find((o) => o.id === id);
const naamVan = (o) => (o.nr ? `Stap ${o.nr}: ` : "") + o.titel;
const HOOFDPAD = ONDERDELEN.filter((o) => o.les < 4);
const GEDICHT = [
  ["Welkom! Wat mag het zijn vandaag?", "Een portie btw, met een slimme vraag?"],
  ["We doen er wat toegevoegde waarde bij", "en vier tarieven, netjes op een rij."],
  ["Fouten zijn gratis, proef er gerust van.", "Straks ben jij het die een factuur lezen kan!"],
];
const App = {
  hoofd: null, hulpUit: false,
  open: (o) => KIJK || S().klaar[o.id] || (o.id === "week" ? !!S().klaar.quiz : HOOFDPAD.slice(0, HOOFDPAD.indexOf(o)).every((x) => S().klaar[x.id])),
  ga(pad) { if (location.hash === "#/" + pad) App.teken(); else location.hash = "#/" + pad; },
  naar(id, scherm) { App.ga(`o/${id}` + (scherm == null ? "" : "/" + (typeof scherm === "number" ? deel(id).schermen()[scherm].id : scherm))); },
  volgendDeel: () => HOOFDPAD.find((o) => !S().klaar[o.id]) || (S().klaar.week ? null : deel("week")),
  verder() { const o = deel(S().plek) && !S().klaar[S().plek] ? deel(S().plek) : App.volgendDeel(); if (o) App.naar(o.id); else App.ga("pad"); },

  teken(focus) {
    Stem.stop();
    const [soort, a, b] = location.hash.replace(/^#\/?/, "").split("/");
    App.hulpUit = false;
    const m = App.hoofd; m.className = "";
    const o = soort === "o" && deel(a);
    if (!S().context && !(o && o.id === "start") && soort !== "pad" && soort !== "overzicht" && soort !== "") return App.ga("");
    if (o && App.open(o)) App.onderdeel(o, b);
    else if (o || soort === "pad") App.pad();
    else if (soort === "overzicht") App.overzicht();
    else if (soort === "herhaal" && herhaalKeuzes[a] && herhaalGekozen(a).length) App.herhaal(Number(a));
    else App.start();
    App.balk();
    const doel = focus && m.querySelector(focus);
    if (doel) doel.focus({ preventScroll: true });
    else { scrollTo(0, 0); const kop = m.querySelector("h1"); if (kop && App.gestart) { kop.tabIndex = -1; kop.focus({ preventScroll: true }); } }
    App.gestart = true;
    document.title = (m.querySelector("h1")?.textContent || "Start") + " · Leerpad btw";
  },

  start() {
    const bezig = Werk.heeftWerk();
    leeg(App.hoofd, h("h1", {}, "Leerpad btw"),
      kaart({ klas: "welkom" }, tekening("start"), h("div", { class: "gedicht" }, GEDICHT.map((s) => h("p", {}, s.flatMap((r, i) => (i ? [h("br"), r] : [r])))))),
      h("div", { class: "knoppen" }, h("button", { type: "button", class: "knop", onclick: () => (bezig ? App.verder() : App.naar("start")) }, bezig ? "Ga verder" : "Begin"), bezig && h("button", { type: "button", class: "knop tweede", onclick: () => App.ga("pad") }, "Bekijk het pad"), h("button", { type: "button", class: "knop tweede", onclick: App.kiesBestand }, "Open mijn werk")));
  },

  stand(o) { return S().klaar[o.id] ? "klaar" : !App.open(o) ? "dicht" : S().scherm[o.id] != null || S().check[o.id] ? "bezig" : "nog niet"; },
  pad() {
    App.hoofd.className = "breed";
    const nu = App.volgendDeel(), kaartje = (o) => {
      const s = App.stand(o);
      return h("li", {}, h("button", { type: "button", class: "padknop" + (o === nu && s !== "dicht" ? " nu" : ""), disabled: s === "dicht", onclick: () => App.naar(o.id) },
        h("span", {}, o.nr && h("b", {}, o.nr + " "), o.titel), h("span", {}, `${o.min} min`), h("span", { class: "stand" }, s === "klaar" ? icoon("juist") : s === "dicht" ? icoon("slot") : "", { klaar: "Klaar", bezig: "Bezig", "nog niet": "Nog niet begonnen", dicht: "Nog niet open" }[s])));
    };
    leeg(App.hoofd, h("h1", {}, "Jouw pad"), p("Werk op je eigen tempo. Een onderdeel gaat open als het vorige klaar is. Teruggaan kan altijd.\nDe minuten zijn een richtlijn. Ken je een stap al, of heb je weinig hulp nodig? Dan ben je misschien sneller klaar."),
      (S().klaar.quiz || KIJK) && kaart({ titel: "Alles is klaar", klas: "gekozen" }, p("Knap gedaan! Bewaar je werk nu een laatste keer en stuur het door in Classroom."), lijst(["Klik op **Bewaar mijn werk**.", "Open de opdracht in Google Classroom.", "Voeg het bestand **leerpad-btw.json** toe en lever het in."], "ol"), h("button", { type: "button", class: "knop", onclick: () => App.download() }, "Bewaar mijn werk")),
      h("div", { class: "drie" }, [1, 2, 3].map((l) => h("section", { class: "kaart" }, h("h2", { class: "leskop" }, "Les " + l, h("span", { class: "vh" }, ", "), h("span", {}, `${ONDERDELEN.reduce((t, o) => t + (o.les === l ? o.min : 0), 0)} min`)), h("ul", { class: "padlijst" }, ONDERDELEN.filter((o) => o.les === l).map(kaartje)),
        l > 1 && herhaalGekozen(l - 1).length > 0 && h("p", { class: "klein" }, "Je koos om te herhalen: ", h("button", { type: "button", class: "tekstknop", onclick: () => App.ga("herhaal/" + (l - 1)) }, herhaalGekozen(l - 1).map(([, naam]) => naam.toLowerCase()).join(", ")))))),
      (S().klaar.quiz || KIJK) && h("section", { class: "kaart" }, h("h2", {}, "Een week later"), h("ul", { class: "padlijst" }, kaartje(deel("week")))),
      nu && h("div", { class: "knoppen" }, h("button", { type: "button", class: "knop", onclick: App.verder }, "Ga verder")));
  },

  onderdeel(o, schermId) {
    const snel = o.nr <= 5 && schermId === "snel", lijstje = o.schermen(), magNaar = (i) => KIJK || S().klaar[o.id] || lijstje.slice(0, i).every((s) => s.klaar());
    let i = snel ? lijstje.length - 1 : lijstje.findIndex((s) => s.id === schermId);
    if (i < 0) i = Math.min(S().scherm[o.id] || 0, lijstje.length - 1);
    if (!snel) { while (i > 0 && !magNaar(i)) i--; S().scherm[o.id] = i; }
    S().plek = o.id; Werk.bewaar();
    const s = lijstje[i]; App.hulpUit = !!s.zonderHulp && !S().klaar[o.id];
    const nav = h("ol", { class: "stappen", "aria-label": "Schermen van dit onderdeel" }), melding = h("p", { class: "melding", role: "status" });
    const tekenNav = () => leeg(nav, o.schermen().map((x, j) => h("li", {}, h("button", { type: "button", disabled: !(KIJK || S().klaar[o.id] || o.schermen().slice(0, j).every((y) => y.klaar())), "aria-current": x.id === s.id && !snel ? "step" : null, onclick: () => App.naar(o.id, x.id) }, x.titel))));
    if (!snel) tekenNav();
    const inhoud = h("div", {}, s.maak(snel));
    inhoud.addEventListener("voortgang", () => { if (!snel) tekenNav(); melding.textContent = ""; });
    const volgende = () => {
      const nu = o.schermen(), j = nu.findIndex((x) => x.id === s.id); // opnieuw opgevraagd: keuzes op dit scherm kunnen de lijst wijzigen
      if (!KIJK && !S().klaar[o.id] && !nu[j].klaar()) { melding.textContent = s.id === "check" ? "Beantwoord eerst de vraag." : s.id === "route" ? "Beantwoord de startvraag en kies je route. Kies je een andere route dan de tip? Vul dan ook aan waarom." : "Werk eerst dit scherm af. Kijk na of je alles hebt ingevuld en vergeleken."; return; }
      if (j < nu.length - 1) return App.naar(o.id, nu[j + 1].id);
      if (!KIJK) S().klaar[o.id] = true;
      Werk.bewaar();
      const k = ONDERDELEN[ONDERDELEN.indexOf(o) + 1];
      if (k && k.les === o.les) App.naar(k.id, k.schermen()[0].id); else App.ga("pad");
    };
    leeg(App.hoofd, h("div", { class: "boven" }, h("button", { type: "button", class: "tekstknop", onclick: () => App.ga("pad") }, "Naar het pad"),
        o.nr <= 5 && !snel && !S().klaar[o.id] && s.id !== "check" && h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, "snel") }, "Ken je deze stap al? Test het meteen")),
      h("h1", {}, naamVan(o)), !snel && lijstje.length > 1 && nav, inhoud, melding,
      snel && !S().klaar[o.id] ? h("div", { class: "navigatie" }, h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, lijstje[0].id) }, "Liever eerst de stap doorlopen"))
        : h("div", { class: "navigatie" }, i > 0 ? h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, lijstje[i - 1].id) }, "Vorige") : h("span"), h("button", { type: "button", class: "knop", onclick: volgende }, i < lijstje.length - 1 || o.id === "quiz" ? "Volgende" : "Verder")));
    if (snel) inhoud.addEventListener("voortgang", () => { if (S().klaar[o.id]) App.teken(".feedback"); });
  },

  herhaal(les) {
    leeg(App.hoofd, h("div", { class: "boven" }, h("button", { type: "button", class: "tekstknop", onclick: () => App.ga("pad") }, "Naar het pad")), h("h1", {}, "Herhalen"),
      herhaalGekozen(les).map(([k, naam]) => [h("h2", {}, naam), herhaalBlok(HERHAALSTAP[k], herhaalOefeningen(`herhaal${les}.${k}`, k))]));
  },

  overzicht() {
    const ruit = (q, a) => h("div", { style: "margin-bottom:.7rem" }, h("strong", {}, q), h("div", { style: "white-space:pre-wrap" }, a));
    const van = (o) => {
      const regels = [], uniekeIds = new Set(), voor = (id) => { const x = id.split(".")[0]; return ({ voorspel: "voorspel", tb1: "terugblik1", tb2: "terugblik2", fr2: "fris2", fr3: "fris3", slot: "quiz" })[x] || (x.startsWith("nieuws") ? "start" : x); };
      for (const [id, a] of Object.entries(S().antw)) if (!a.stil && voor(id) === o.id && a.v.trim()) regels.push(ruit(a.q || "", a.t || a.v));
      for (const [id, a] of Object.entries(S().oef)) if (voor(id) === o.id && a.t && !uniekeIds.has(id)) regels.push(ruit(a.q || "", a.t + (a.s === "juist" ? " (juist)" : a.s === "getoond" ? " (oplossing bekeken)" : " (nog bezig)")));
      for (const [id, a] of Object.entries(S().toets)) if (!id.startsWith("start.") && voor(id) === o.id && a.t) regels.push(ruit(a.q || "", a.t + (toetsJuist(id) ? " (juist)" : " (nog eens bekijken)") + (a.zeker ? `. Zekerheid: ${ZEKER[a.zeker].toLowerCase()}` : "")));
      const c = S().check[o.id]; if (c?.t) regels.push(ruit(`${KEN} ${c.q || ""}`, c.t + (c.uit === "juist" ? " (juist)" : " (nog eens bekijken)")));
      const r = S().route[o.id], st = S().toets["start." + o.id], z = S().zeker["check." + o.id];
      if (!regels.length && !S().klaar[o.id]) return null;
      return kaart({ titel: naamVan(o), lees: false }, h("p", {}, h("strong", {}, S().klaar[o.id] ? "Klaar" : "Bezig"), r && `. Route: ${Inhoud.routes[r].naam}`, S().reden[o.id] && ` (omdat: ${S().reden[o.id]})`, st?.zeker && `. Zekerheid bij de startvraag: ${ZEKER[st.zeker].toLowerCase()}`, z && `. Zekerheid bij “${KEN}”: ${ZEKER[z].toLowerCase()}`),
        o.id === "quiz" && S().antw["quiz.start"] && h("ul", {}, ["Gevorderd", "In ontwikkeling", "Starter"].map((n) => h("li", {}, `${n}: ${niveauGehaald(n) ? "gehaald" : "nog niet gehaald"}`))), regels);
    };
    const blokken = ONDERDELEN.map(van).filter(Boolean);
    leeg(App.hoofd, h("h1", {}, "Mijn overzicht"), S().context && kaart({ lees: false }, h("p", {}, "Gekozen nieuws: ", h("strong", {}, A().titel)), h("p", {}, "Klaar: ", ONDERDELEN.filter((o) => S().klaar[o.id]).map(naamVan).join(", ") || "nog niets")),
      blokken.length ? blokken : p("Hier komen je antwoorden, je routes en hoe zeker je was."), h("div", { class: "knoppen" }, h("button", { type: "button", class: "knop", onclick: () => print() }, "Druk af")));
  },

  /* ---------- Balk met hulpmiddelen ---------- */
  balk() {
    const el = document.getElementById("hulpbalk"); el.hidden = false;
    const plan = h("button", { type: "button", onclick: App.stappenplan, disabled: App.hulpUit, title: App.hulpUit ? "Hier werk je even zonder hulp" : null }, "Stappenplan");
    leeg(el, h("button", { type: "button", onclick: App.woordenlijst }, "Woordenlijst"), plan, h("button", { type: "button", onclick: App.rekenmachine }, "Rekenmachine"));
    const k = document.getElementById("kijkbalk"); k.hidden = !KIJK;
    if (KIJK) leeg(k, h("span", {}, "Bekijk alles: je kijkt rond als docent. Niets wordt bewaard."), h("label", {}, "Context: ", h("select", { onchange: (e) => { S().context = e.target.value; App.teken(); } }, Object.entries(Inhoud.contexten).map(([id, c]) => h("option", { value: id, selected: id === S().context }, c.naam)))), h("a", { href: "instellingen.html" }, "Stop met rondkijken"));
  },
  venster(id, titel, inhoud, los) {
    document.getElementById(id)?.remove();
    const vorige = document.activeElement, d = h("dialog", { id, class: los ? "los" : "", "aria-label": titel });
    const sluit = () => { d.close(); };
    const knop = h("button", { type: "button", class: "knop tweede sluit", autofocus: true, onclick: sluit }, "Sluit");
    if (los) d.append(App.greep(d, titel, knop), ...[inhoud].flat());
    else { const lees = h("div", {}, inhoud); d.append(h("div", { class: "vensterkop" }, h("h2", {}, titel), leesKnop(() => lees), knop), lees); }
    d.addEventListener("close", () => { Stem.stop(); d.remove(); if (vorige?.isConnected) vorige.focus(); });
    d.addEventListener("keydown", (e) => { if (e.key === "Escape") sluit(); });
    document.body.append(d); los ? d.show() : d.showModal();
    return d;
  },
  /* Titelbalk van een los venster: slepen, of met "Verplaats" naar de volgende hoek (ook met het toetsenbord). */
  plek: null,
  greep(d, titel, sluitknop) {
    const zet = (x, y) => { const r = d.getBoundingClientRect(), k = document.documentElement, op = (w, max) => Math.max(0, Math.min(w, max)); App.plek = [op(x, k.clientWidth - r.width), op(y, innerHeight - r.height)]; d.style.inset = `${App.plek[1]}px auto auto ${App.plek[0]}px`; };
    let hoek = 0;
    const naarHoek = () => { hoek = (hoek + 1) % 4; zet(hoek === 1 || hoek === 2 ? 0 : 1e5, hoek === 0 || hoek === 1 ? 1e5 : 0); };
    const g = h("div", { class: "greep", title: "Versleep dit venster" }, h("h2", {}, titel), h("button", { type: "button", class: "tekstknop", onclick: naarHoek }, "Verplaats"), sluitknop);
    g.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      e.preventDefault(); g.setPointerCapture(e.pointerId);
      const r = d.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, sleep = (m) => zet(m.clientX - dx, m.clientY - dy);
      const los = () => g.removeEventListener("pointermove", sleep);
      g.addEventListener("pointermove", sleep); g.addEventListener("pointerup", los, { once: true }); g.addEventListener("pointercancel", los, { once: true });
    });
    const binnen = () => { if (d.isConnected) { if (App.plek) zet(...App.plek); } else removeEventListener("resize", binnen); };
    addEventListener("resize", binnen); setTimeout(binnen);
    return g;
  },
  woordenlijst: () => App.venster("v-woorden", "Woordenlijst", h("dl", { class: "woorden" }, Object.entries(Inhoud.woorden).map(([w, [u, vb]]) => h("div", {}, h("dt", {}, w), h("dd", {}, u + ". ", vb && h("em", {}, "Bijvoorbeeld: ", rijk(vb), ".")))))),
  stappenplan() {
    const nu = deel(location.hash.split("/")[2])?.nr, best = nu > 6 ? null : nu;
    App.venster("v-plan", "Stappenplan", Object.keys(Inhoud.plannen).map((n) => h("details", { open: Number(n) === best }, h("summary", {}, `${n}. ${Inhoud.plannen[n].titel}`), lijst(Inhoud.plannen[n].stappen, "ol"))));
  },
  rekenmachine() {
    const open = document.getElementById("rekeninvoer"); if (open) return open.focus();
    const inp = h("input", { type: "text", id: "rekeninvoer", autocomplete: "off", style: "width:100%", inputmode: "decimal", oninput: () => { uit.textContent = ""; } }), uit = h("div", { class: "rekenuit", role: "status" });
    const reken = () => { const v = Reken.bereken(inp.value); uit.textContent = v === null ? "Dit kan ik niet uitrekenen" : "= " + String(Number(v.toFixed(8))).replace(".", ","); return v; };
    const typ = (t) => { if (uit.textContent.startsWith("= ") && /[+−×÷]/.test(t)) inp.value = uit.textContent.slice(2).replace("-", "−"); else if (uit.textContent) inp.value = ""; uit.textContent = ""; inp.value += t; };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); reken(); } });
    App.venster("v-reken", "Rekenmachine", [h("label", { for: "rekeninvoer" }, "Typ je berekening"), inp, uit, h("div", { class: "toetsen" }, ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ",", "=", "+"].map((t) => h("button", { type: "button", "aria-label": { "÷": "gedeeld door", "×": "maal", "−": "min", "+": "plus", "=": "is", ",": "komma" }[t], onclick: () => (t === "=" ? reken() : typ(t)) }, t)), h("button", { type: "button", style: "grid-column:span 4", onclick: () => { inp.value = ""; uit.textContent = ""; } }, "Wis"))], true);
    inp.focus();
  },

  /* ---------- Bewaren en openen ---------- */
  /* Kan de browser het (Chrome, Edge, Chromebook), dan kiest de leerling één keer een bestand en bewaart de app daarna altijd daarin. Anders is het een gewone download. */
  bewaarplek: null,
  bewaarUitleg: () => "Al je werk van alle lessen zit in één bestand: **leerpad-btw.json**. " + (window.showSaveFilePicker ? "Bewaarde je al eerder? Kies dan hetzelfde bestand en vervang het." : "Je krijgt het in je map Downloads. Bewaarde je al eerder? Dan mag je het oude bestand weggooien.") + "\nDaarmee kun je later verder, ook op een andere computer.",
  async download() {
    Werk.bewaar();
    const naam = "leerpad-btw.json", tekst = JSON.stringify({ ...S(), appVersie: VERSIE, datum: new Date().toISOString() }, null, 1);
    if (!window.showSaveFilePicker) return download(naam, tekst);
    try {
      App.bewaarplek ||= await showSaveFilePicker({ id: "leerpad-btw", suggestedName: naam, startIn: "downloads", types: [{ description: "Leerpad btw", accept: { "application/json": [".json"] } }] });
      const w = await App.bewaarplek.createWritable();
      await w.write(tekst); await w.close();
      App.zeg("Je werk is bewaard", `Alles staat in het bestand **${App.bewaarplek.name}**.`);
    } catch (e) { App.bewaarplek = null; if (e.name !== "AbortError") download(naam, tekst); }
  },
  zeg(titel, tekst, knoppen = []) { const d = App.venster("v-zeg", titel, [p(tekst), h("div", { class: "knoppen" }, knoppen.map(([t, doe], i) => h("button", { type: "button", class: "knop" + (i ? " tweede" : ""), onclick: () => { d.close(); doe(); } }, t)))]); },
  kiesBestand() { const f = document.getElementById("bestand"); f.value = ""; f.click(); },
  async openBestand(bestand) {
    let nieuw = null;
    try { if (bestand.size < 5e6) nieuw = Werk.keur(JSON.parse(await bestand.text())); } catch { /* geen geldig bestand */ }
    if (!nieuw) return App.zeg("Dit lukt niet", "Dit is geen bestand van dit leerpad. Zoek een bestand dat begint met leerpad-btw.");
    const zet = () => { App.bewaarplek = null; Werk.s = nieuw; // ander werk: nooit over het vorige bestand schrijven
      Werk.bewaar(); App.ga(nieuw.context ? "pad" : ""); };
    if (Werk.heeftWerk()) App.zeg("Wil je dit vervangen?", "Er staat al ander werk in deze browser. Als je dit bestand opent, verdwijnt dat werk.", [["Ja, open mijn bestand", zet], ["Nee, behoud wat er staat", () => {}]]); else zet();
  },
};

(async function begin() {
  Werk.laad();
  await Instel.laad();
  App.hoofd = document.getElementById("hoofd");
  document.getElementById("versie").textContent = VERSIE;
  const klik = (id, doe) => document.getElementById(id).addEventListener("click", doe);
  klik("k-bewaar", App.download); klik("k-open", App.kiesBestand);
  klik("k-druk", () => { const print1 = () => setTimeout(print, 100); if (location.hash === "#/overzicht") print1(); else { App.ga("overzicht"); addEventListener("hashchange", print1, { once: true }); } });
  document.getElementById("bestand").addEventListener("change", (e) => e.target.files[0] && App.openBestand(e.target.files[0]));
  addEventListener("hashchange", () => App.teken());
  addEventListener("pagehide", Stem.stop);
  /* Zelfde leerpad in een ander tabblad gewijzigd: neem het nieuwste werk over. */
  addEventListener("storage", (e) => { if (e.key === Werk.SLEUTEL && !KIJK) { Werk.laad(); App.teken(); } });
  App.teken();
  if (!KIJK && Werk.heeftWerk()) Werk.bewaar(); else if (!KIJK) { try { localStorage.setItem(Werk.SLEUTEL + ".test", "1"); localStorage.removeItem(Werk.SLEUTEL + ".test"); } catch { Werk.kanBewaren = false; } document.getElementById("bewaarmelding").hidden = Werk.kanBewaren; }
})();
