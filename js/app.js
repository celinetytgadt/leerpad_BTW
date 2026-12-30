/* Navigatie, pad, overzicht en de hulpmiddelen die altijd in beeld zijn. */
"use strict";
const deel = (id) => ONDERDELEN.find((o) => o.id === id);
const naamVan = (o) => (o.nr ? `Stap ${o.nr}: ` : "") + o.titel;
const HOOFDPAD = ONDERDELEN.filter((o) => o.les < 4);
/* Eén keer per les stelt de app een pauze voor, na deze stap. */
const PAUZE = ["stap1", "stap4", "stap5b"];
/* Mijn ticket: de doelen die de leerling al haalde. nieuw = de stap van daarnet. Onderaan staat enkel hoeveel er nog komen in deze les. */
const opTicket = (id) => Inhoud.ticket.filter((r) => r.stap === id);
const mijnTicket = (nieuw) => {
  const af = Inhoud.ticket.filter((r) => S().klaar[r.stap]), les = nieuw ? deel(nieuw).les : Math.min(App.volgendDeel()?.les || 3, 3), rest = Inhoud.ticket.filter((r) => r.les === les && !S().klaar[r.stap]).length;
  return h("section", { class: "ticket", "aria-label": "Mijn ticket" }, h("h2", {}, "Mijn ticket"),
    af.length ? h("ul", {}, af.map((r) => h("li", { class: r.stap === nieuw ? "nieuweregel" : "" }, h("span", {}, "Stap " + deel(r.stap).nr), h("strong", {}, r.tekst)))) : h("p", {}, "Nog leeg. Na elke stap komen je doelen erbij."),
    h("p", { class: "ticketvoet" }, af.length === Inhoud.ticket.length ? "Alles staat erop. Bedankt en tot ziens!" : rest ? `Nog ${rest} ${rest === 1 ? "doel" : "doelen"} te gaan in les ${les}` : `Alle doelen van les ${les} staan erop!`));
};
const lesKlaar = (les) => ONDERDELEN.filter((o) => o.les === les).every((o) => S().klaar[o.id]);
const eersteVan = (les) => ONDERDELEN.find((o) => o.les === les);
/* Wat de leerling op het einde van de vorige les koos om te herhalen. */
const eerstHerhalen = (les) => les > 1 && les < 4 && herhaalGekozen(les - 1).length > 0 && h("section", { class: "kaart eerstherhalen" }, h("h2", {}, "Eerst herhalen"), p(`Dit wilde je na les ${les - 1} nog herhalen: **${herhaalGekozen(les - 1).map(([, naam]) => naam.toLowerCase()).join(", ")}**.`), h("button", { type: "button", class: "knop tweede", onclick: () => App.ga("herhaal/" + (les - 1)) }, "Toon de oefeningen"));
const GEDICHT = [
  ["Welkom! Wat mag het zijn vandaag?", "Een portie btw, met een slimme vraag?"],
  ["We doen er wat toegevoegde waarde bij", "en vier tarieven, netjes op een rij."],
  ["Fouten zijn gratis, proef er gerust van.", "Straks ben jij het die een factuur lezen kan!"],
];
const App = {
  hoofd: null, hulpUit: false, focus: false,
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
    else if (soort === "klaar" && opTicket(a).length && (S().klaar[a] || KIJK)) App.klaar(deel(a));
    else if (soort === "lesklaar" && ["1", "2", "3"].includes(a) && (lesKlaar(Number(a)) || KIJK)) App.lesklaar(Number(a));
    else if (soort === "herhaal" && herhaalKeuzes[a] && herhaalGekozen(a).length) App.herhaal(Number(a));
    else App.start();
    document.body.classList.toggle("focus", App.focus && !!o);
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
      kaart({ klas: "welkom" }, tekening("start"), h("div", { class: "gedicht" }, GEDICHT.map((s) => h("p", {}, s.flatMap((r, i) => (i ? [h("br"), r] : [r])))), h("p", { class: "belofte" }, "In 3 lessen leer je zien waarom btw geen kost of opbrengst is voor de winkel."))),
      kaart({ titel: "Opgelet!", klas: "gekozen" }, h("p", {}, "Voor dit leerpad heb je toegang nodig tot het ", h("a", naarBuiten("https://onderwijs.hetarchief.be/"), "Archief voor Onderwijs", nieuwTabblad()), ". Check nu al of je kunt inloggen. Lukt dat niet? Contacteer dan het secretariaat om je account te resetten. Als je dat nu doet, is dat in orde tegen dat je de site nodig hebt.")),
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
    leeg(App.hoofd, h("h1", {}, "Jouw pad"), p("Een onderdeel gaat open als het vorige klaar is. Teruggaan kan altijd. De minuten zijn een richtlijn."),
      nu && h("div", { class: "knoppen verder" }, h("button", { type: "button", class: "knop", onclick: App.verder }, `Ga verder met ${naamVan(nu)}`)),
      (S().klaar.quiz || KIJK) && kaart({ titel: "Alles is klaar", klas: "gekozen" }, p("Knap gedaan! Bewaar je werk nu een laatste keer en stuur het door in Classroom."), lijst(["Klik op **Bewaar mijn werk**.", "Open de opdracht in Google Classroom.", "Voeg het bestand **leerpad-btw.json** toe en lever het in."], "ol"), h("button", { type: "button", class: "knop", onclick: () => App.download() }, "Bewaar mijn werk")),
      h("div", { class: "padvak" }, h("div", {}, [1, 2, 3].map((l) => h("details", { class: "les", open: KIJK || l === (nu ? Math.min(nu.les, 3) : 3) }, h("summary", { class: "leskop" }, h("h2", {}, "Les " + l), h("span", {}, `${lesKlaar(l) ? "Klaar · " : ""}${ONDERDELEN.reduce((t, o) => t + (o.les === l ? o.min : 0), 0)} min`)), eerstHerhalen(l), h("ul", { class: "padlijst" }, ONDERDELEN.filter((o) => o.les === l).map(kaartje))))), mijnTicket()),
      (S().klaar.quiz || KIJK) && h("section", { class: "kaart" }, h("h2", {}, "Een week later"), h("ul", { class: "padlijst" }, kaartje(deel("week")))));
  },

  onderdeel(o, schermId) {
    const snel = !!o.snel && schermId === "snel", lijstje = o.schermen(), vrij = KIJK || !!S().klaar[o.id], magNaar = (j) => vrij || o.schermen().slice(0, j).every((s) => s.klaar());
    let i = snel ? lijstje.length - 1 : lijstje.findIndex((s) => s.id === schermId);
    if (i < 0) i = Math.min(S().scherm[o.id] || 0, lijstje.length - 1);
    if (!snel) { while (i > 0 && !magNaar(i)) i--; S().scherm[o.id] = i; }
    S().plek = o.id; Werk.bewaar();
    const s = lijstje[i]; App.hulpUit = !!s.zonderHulp && !S().klaar[o.id];
    const kop = h("div", { class: "voortgang" }), melding = h("p", { class: "melding", role: "status" });
    const tekenKop = () => { const nu = o.schermen(), n = nu.length, j = nu.findIndex((x) => x.id === s.id), min = Math.max(1, Math.round((o.min * (n - j)) / n));
      leeg(kop, h("div", { class: "voortgangrij" }, n > 1 && h("ol", { class: "stappen", "aria-label": "Schermen van dit onderdeel" }, nu.map((x, k) => h("li", {}, h("button", { type: "button", title: x.titel, "aria-label": `Scherm ${k + 1}: ${x.titel}`, disabled: !magNaar(k), "aria-current": k === j ? "step" : null, onclick: () => App.naar(o.id, x.id) }, k + 1)))),
          h("span", {}, `nog ongeveer ${min} min`)),
        h("p", { class: "soortkop" }, icoon(s.soort.toLowerCase()), vet(s.kop || s.soort))); };
    if (!snel) tekenKop();
    const inhoud = h("div", {}, !snel && i === 0 && App.doelballon(o), s.maak(snel));
    /* Volgende verschijnt pas als het scherm klaar is. Tot dan toont de andere knop wat er nog ontbreekt. */
    const af = () => vrij || (o.schermen().find((x) => x.id === s.id).klaar() && ![...inhoud.querySelectorAll("[data-bezig]")].some((x) => !x.closest("[data-mag]")));
    const volgende = () => {
      const nu = o.schermen(), j = nu.findIndex((x) => x.id === s.id); // opnieuw opgevraagd: keuzes op dit scherm kunnen de lijst wijzigen
      if (j < nu.length - 1) return App.naar(o.id, nu[j + 1].id);
      if (!KIJK) S().klaar[o.id] = true;
      Werk.bewaar();
      if (opTicket(o.id).length) App.ga("klaar/" + o.id); else App.verderNa(o);
    };
    const wat = () => {
      const zin = [s.als].filter(Boolean).join(" ");
      if (wijsLeeg(inhoud)) { melding.textContent = "Vul dit nog in. " + zin; return; }
      const knop = [".knop:not(.tweede)", ".knop"].map((k) => [...inhoud.querySelectorAll(k)].find((x) => !x.disabled && x.checkVisibility() && !x.closest("[data-mag], details:not([open])"))).find(Boolean);
      melding.textContent = knop ? `Klik nog op “${knop.textContent}”. ${zin}` : zin; knop?.focus();
    };
    const verder = h("button", { type: "button", class: "knop", onclick: volgende }, "Volgende"), help = h("button", { type: "button", class: "knop tweede", onclick: wat }, "Wat moet ik nog doen?");
    /* Bij de routekeuze gaat de leerling verder met de startknop van een route. */
    const tekenKnoppen = () => { const ok = af(); verder.hidden = !ok || !!s.kiestRoute; help.hidden = ok; };
    inhoud.addEventListener("voortgang", () => { if (snel) { if (S().klaar[o.id]) App.teken(".feedback"); return; } tekenKop(); melding.textContent = ""; tekenKnoppen(); });
    inhoud.addEventListener("input", () => setTimeout(tekenKnoppen));
    /* Na een deel zonder eigen slotscherm: zeg dat er een nieuw deel begint, want de bolletjes starten opnieuw bij 1. */
    const vorig = ONDERDELEN[ONDERDELEN.indexOf(o) - 1], begin = !snel && i === 0 && !S().klaar[o.id], nieuwDeel = begin && vorig?.les === o.les && !opTicket(vorig.id).length;
    /* "Als je iets niet weet" staat één keer onderaan, op schermen waar je dat ook kunt aanduiden. */
    const troost = s.soort !== "Test" && o.id !== "quiz" && inhoud.querySelector(".weetniet, input[value=weetniet]");
    leeg(App.hoofd, h("div", { class: "boven" }, h("button", { type: "button", class: "tekstknop", onclick: () => App.ga("pad") }, "Naar het pad"), h("div", { class: "knoppen" },
        o.snel && !snel && !S().klaar[o.id] && s.id !== "check" && h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, "snel") }, "Ken je deze stap al? Test het meteen"),
        h("button", { type: "button", class: "knop tweede focusknop", "aria-pressed": String(App.focus), title: "Verberg alles wat afleidt", onclick: (e) => { App.focus = !App.focus; document.body.classList.toggle("focus", App.focus); const b = e.currentTarget; b.setAttribute("aria-pressed", String(App.focus)); b.lastChild.textContent = App.focus ? "Stop focus" : "Focus"; } }, icoon("focus"), h("span", {}, App.focus ? "Stop focus" : "Focus")))),
      nieuwDeel && h("p", { class: "nieuwdeelmelding" }, icoon("juist"), h("span", {}, `“${naamVan(vorig)}” is klaar. `, vet("Nu begint een nieuw deel."))),
      h("h1", {}, naamVan(o)), !snel && kop, begin && o === eersteVan(o.les) && eerstHerhalen(o.les), App.hulpUit && h("p", { class: "zonderhulp" }, "Hier werk je even zonder hulp."), inhoud, troost && h("p", { class: "troost" }, "Als je iets niet weet, is dat oké. Je leert het hier in dit pad!"), melding,
      snel && !S().klaar[o.id] ? h("div", { class: "navigatie" }, h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, lijstje[0].id) }, "Liever eerst de stap doorlopen"))
        : h("div", { class: "navigatie" }, i > 0 ? h("button", { type: "button", class: "knop tweede", onclick: () => App.naar(o.id, lijstje[i - 1].id) }, "Vorige") : h("span"), help, verder));
    tekenKnoppen();
  },

  /* Bij het begin van een stap: enkel het doel van deze stap. */
  doelballon(o) { const d = Inhoud.doelen.find((x) => x.stap === o.id); return d && mascotte([h("p", {}, "Na deze stap kun je zeggen:"), lijst(d.kan.map((t) => `**${t}**`)), h("p", { class: "klein" }, d.zodat + ".")]); },
  verderNa(o) { const k = ONDERDELEN[ONDERDELEN.indexOf(o) + 1]; if (k && k.les === o.les) App.naar(k.id, k.schermen()[0].id); else App.ga(o.les < 4 ? "lesklaar/" + o.les : "pad"); },
  klaar(o) {
    const n = opTicket(o.id).length;
    leeg(App.hoofd, h("h1", {}, `Stap ${o.nr} is klaar!`), h("div", { class: "klaarvak" }, mascotte([p(`**Goed gewerkt.** Er ${n === 1 ? "staat een nieuwe regel" : `staan ${n} nieuwe regels`} op je ticket.`), PAUZE.includes(o.id) && p("Goed moment voor een pauze. Je werk staat nog in deze browser.")]), mijnTicket(o.id)),
      h("div", { class: "navigatie" }, h("span"), h("button", { type: "button", class: "knop", onclick: () => App.verderNa(o) }, "Volgende")));
  },
  /* Het einde van een les: een beeld en de raad om te pauzeren. */
  lesklaar(les) {
    leeg(App.hoofd, h("h1", {}, `Les ${les} is klaar!`), kaart({ klas: "welkom" }, tekening("pauze"), h("div", { class: "gedicht" }, p("**Knap gedaan, dit deel is af!**"),
        p(les < 3 ? `Neem nu een pauze. Start best pas over een week met les ${les + 1}: zo onthoud je het beter.` : "Je hebt alle lessen afgewerkt. Neem een pauze, en test jezelf over een week met vijf vragen."))),
      h("div", { class: "navigatie" }, h("span"), h("button", { type: "button", class: "knop", onclick: () => (les < 3 ? App.naar(eersteVan(les + 1).id) : App.ga("pad")) }, "Volgende")));
  },

  herhaal(les) {
    leeg(App.hoofd, h("div", { class: "boven" }, h("button", { type: "button", class: "tekstknop", onclick: () => App.ga("pad") }, "Naar het pad")), h("h1", {}, "Herhalen"),
      herhaalGekozen(les).map(([k, naam]) => [h("h2", {}, naam), herhaalBlok(HERHAALSTAP[k], herhaalOefeningen(`herhaal${les}.${k}`, k))]),
      h("div", { class: "navigatie" }, h("span"), h("button", { type: "button", class: "knop", onclick: () => { const o = eersteVan(les + 1); if (App.open(o)) App.naar(o.id); else App.verder(); } }, "Volgende")));
  },

  overzicht() {
    const ruit = (q, a) => h("div", { style: "margin-bottom:.7rem" }, h("strong", {}, q), h("div", { style: "white-space:pre-wrap" }, a));
    const van = (o) => {
      const regels = [], uniekeIds = new Set(), voor = (id) => { const x = id.split(".")[0]; return ({ gok: "start", voorspel: "voorspel", tb1: "terugblik1", tb2: "terugblik2", fr2: "fris2", fr3: "fris3", slot: "quiz" })[x] || (x.startsWith("nieuws") ? "start" : x); };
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
      blokken.length ? blokken : p("Hier komen je antwoorden, je routes en hoe zeker je was."));
  },

  /* ---------- Balk: pad, hulp en meer ---------- */
  balk() {
    const plan = document.getElementById("k-plan"); plan.disabled = App.hulpUit; plan.textContent = App.hulpUit ? "Stappenplan (even niet: hier werk je zonder hulp)" : "Stappenplan";
    const k = document.getElementById("kijkbalk"); k.hidden = !KIJK;
    if (KIJK) leeg(k, h("span", {}, "Bekijk alles: je kijkt rond als docent. Niets wordt bewaard."), h("label", {}, "Context: ", h("select", { onchange: (e) => { S().context = e.target.value; App.teken(); } }, Object.entries(Inhoud.contexten).map(([id, c]) => h("option", { value: id, selected: id === S().context }, c.naam)))), h("a", { href: "instellingen.html" }, "Stop met rondkijken"));
  },
  venster(id, titel, inhoud, los, klas = "") {
    document.getElementById(id)?.remove();
    const vorige = document.activeElement, d = h("dialog", { id, class: los ? "los" : klas, "aria-label": titel });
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
  woordenlijst: () => App.venster("v-woorden", "Woordenlijst", h("table", { class: "woorden" }, h("thead", {}, h("tr", {}, h("th", {}, "Woord"), h("th", {}, "Uitleg"))), h("tbody", {}, Object.entries(Inhoud.woorden).map(([w, [u, vb]]) => h("tr", {}, h("th", { scope: "row" }, w), h("td", {}, u + ".", vb && h("span", { class: "vb" }, "Bijvoorbeeld: ", rijk(vb), ".")))))), false, "breedvenster"),
  dicteren: () => App.venster("v-dicteer", "Dicteren: spreek je antwoord in", DICTEER.map((t) => p(t))),
  /* Eén stappenplan tegelijk: dat van de stap waar je zit, of het plan dat je kiest. */
  stappenplan() {
    const doos = h("div", {}), toon = (n, focus) => {
      const x = Inhoud.plannen[n];
      leeg(doos, x ? [h("h3", { tabindex: "-1" }, x.titel), h("ol", { class: "grootplan" }, x.stappen.map((t) => h("li", {}, h("span", {}, rijk(t))))), h("button", { type: "button", class: "knop tweede", onclick: () => toon(null, true) }, "Kies een ander stappenplan")]
        : [h("h3", { tabindex: "-1" }, "Wat wil je doen?"), h("div", { class: "plankeuze" }, Object.entries(Inhoud.plannen).map(([k, pl]) => h("button", { type: "button", class: "knop tweede", onclick: () => toon(k, true) }, pl.titel)))]);
      if (focus) doos.querySelector("h3").focus();
    };
    toon(deel(location.hash.split("/")[2])?.plan);
    App.venster("v-plan", "Stappenplan", doos, false, "breedvenster");
  },
  rekenmachine() {
    const open = document.getElementById("rekeninvoer"); if (open) return open.focus();
    const inp = h("input", { type: "text", id: "rekeninvoer", autocomplete: "off", style: "width:100%", inputmode: "decimal", oninput: () => { uit.textContent = ""; } }), uit = h("div", { class: "rekenuit", role: "status" });
    const reken = () => { const v = Reken.bereken(inp.value); uit.textContent = v === null ? "Dit kan ik niet uitrekenen" : "= " + String(Number(v.toFixed(8))).replace(".", ","); return v; };
    const typ = (t) => { if (uit.textContent.startsWith("= ") && /[+−*/]/.test(t)) inp.value = uit.textContent.slice(2).replace("-", "−"); else if (uit.textContent) inp.value = ""; uit.textContent = ""; inp.value += t; };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); reken(); } });
    App.venster("v-reken", "Rekenmachine", [h("label", { for: "rekeninvoer" }, "Typ je berekening"), inp, uit, h("div", { class: "toetsen" }, ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "−", "0", ",", "=", "+"].map((t) => h("button", { type: "button", "aria-label": { "/": "gedeeld door", "*": "maal", "−": "min", "+": "plus", "=": "is", ",": "komma" }[t], onclick: () => (t === "=" ? reken() : typ(t)) }, t)), h("button", { type: "button", style: "grid-column:span 4", onclick: () => { inp.value = ""; uit.textContent = ""; } }, "Wis"))], true);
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
  klik("k-woorden", App.woordenlijst); klik("k-plan", App.stappenplan); klik("k-dicteer", App.dicteren);
  /* De menu's Hulp en Meer sluiten na een keuze, een klik ernaast of Escape. */
  const menus = [...document.querySelectorAll("details.menu")], dicht = (m) => { m.open = false; };
  document.addEventListener("click", (e) => menus.forEach((m) => { if (!m.contains(e.target) || e.target.closest(".menulijst")) dicht(m); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menus.filter((m) => m.open).forEach((m) => { dicht(m); m.querySelector("summary").focus(); }); });
  document.getElementById("bestand").addEventListener("change", (e) => e.target.files[0] && App.openBestand(e.target.files[0]));
  addEventListener("hashchange", () => App.teken());
  addEventListener("pagehide", Stem.stop);
  /* Zelfde leerpad in een ander tabblad gewijzigd: neem het nieuwste werk over. */
  addEventListener("storage", (e) => { if (e.key === Werk.SLEUTEL && !KIJK) { Werk.laad(); App.teken(); } });
  App.teken();
  if (!KIJK && Werk.heeftWerk()) Werk.bewaar(); else if (!KIJK) { try { localStorage.setItem(Werk.SLEUTEL + ".test", "1"); localStorage.removeItem(Werk.SLEUTEL + ".test"); } catch { Werk.kanBewaren = false; } document.getElementById("bewaarmelding").hidden = Werk.kanBewaren; }
})();
