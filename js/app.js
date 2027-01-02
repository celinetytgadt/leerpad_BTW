/* Navigatie, pad, overzicht en de hulpmiddelen die altijd in beeld zijn. */
"use strict";
const deel = (id) => ONDERDELEN.find((o) => o.id === id);
const naamVan = (o) => (o.nr ? `Stap ${o.nr}: ` : "") + o.titel;
/* Het pad telt twee lessen. Een week later (les 3) staat apart. */
const LESSEN = 2;
const HOOFDPAD = ONDERDELEN.filter((o) => o.les <= LESSEN);
/* Mijn ticket: elke les een nieuw ticket, met de doelen die de leerling in die les al haalde. nieuw = de stap van daarnet. Onderaan staat enkel hoeveel er nog komen in deze les. */
const opTicket = (id) => Inhoud.ticket.filter((r) => r.stap === id);
const nogTeHerhalen = () => h("em", { class: "herhalen" }, "nog te herhalen");
/* De docent ziet het ticket zoals een leerling het op die plaats ziet: alles tot en met de stap van daarnet, of op het pad de volledige les. */
const mijnTicket = (nieuw, dezeLes) => {
  const les = nieuw ? deel(nieuw).les : dezeLes || Math.min(App.volgendDeel()?.les || LESSEN, LESSEN), alle = Inhoud.ticket.filter((r) => r.les === les), tot = nieuw ? alle.findLastIndex((r) => r.stap === nieuw) : alle.length - 1;
  const af = alle.filter((r, i) => (KIJK ? i <= tot : S().klaar[r.stap])), rest = alle.filter((r) => !r.geenDoel && !af.includes(r)).length;
  return h("section", { class: "ticket", "aria-label": "Mijn ticket" }, h("h2", {}, `Mijn ticket les ${les}`),
    af.length ? h("ul", {}, af.map((r) => h("li", { class: r.stap === nieuw ? "nieuweregel" : "" }, h("span", {}, "Stap " + r.nr), h("div", {}, h("strong", {}, r.tekst), r.details && h("ul", { class: "details" }, r.details.map((t) => h("li", {}, t))), S().nog[r.stap] && nogTeHerhalen())))) : h("p", {}, "Nog leeg. Na elke stap komen je doelen erbij."),
    h("p", { class: "ticketvoet" }, rest ? `Nog ${rest} ${rest === 1 ? "doel" : "doelen"} te gaan in les ${les}` : `Alle doelen van les ${les} staan erop!${les === LESSEN && af.length === alle.length ? (KIJK ? !nieuw : S().klaar.quiz) ? " Bedankt en tot ziens!" : " Nu volgt nog de eindquiz." : ""}`));
};
const lesKlaar = (les) => ONDERDELEN.filter((o) => o.les === les).every((o) => S().klaar[o.id]);
const eersteVan = (les) => ONDERDELEN.find((o) => o.les === les);
/* Wat de leerling op het einde van de vorige les koos om te herhalen. */
const eerstHerhalen = (les) => les > 1 && les <= LESSEN && herhaalGekozen(les - 1).length > 0 && h("section", { class: "kaart" }, h("h2", {}, "Eerst herhalen"), p(`Dit wilde je na les ${les - 1} nog herhalen: **${herhaalGekozen(les - 1).map(([, naam]) => naam.toLowerCase()).join(", ")}**.`), maakKnop("knop tweede", () => App.ga("herhaal/" + (les - 1)), "Toon de oefeningen"));
const GEDICHT = [
  ["Welkom! Wat mag het zijn vandaag?", "Een portie btw, met een slimme vraag?"],
  ["We doen er wat toegevoegde waarde bij", "en vier tarieven, netjes op een rij."],
  ["Fouten zijn gratis, proef er gerust van.", "Straks ben jij het die een factuur lezen kan!"],
];
const App = {
  hoofd: null, hulpUit: false, wijzerUit: false,
  open: (o) => KIJK || S().klaar[o.id] || (o.id === "week" ? !!S().klaar.quiz : HOOFDPAD.slice(0, HOOFDPAD.indexOf(o)).every((x) => S().klaar[x.id])),
  ga(pad) { if (location.hash === "#/" + pad) App.teken(); else location.hash = "#/" + pad; },
  naar(id, scherm) { App.ga(`o/${id}` + (scherm == null ? "" : "/" + (typeof scherm === "number" ? deel(id).schermen()[scherm].id : scherm))); },
  volgendDeel: () => HOOFDPAD.find((o) => !S().klaar[o.id]) || (S().klaar.week ? null : deel("week")),
  verder() { const o = deel(S().plek) && !S().klaar[S().plek] ? deel(S().plek) : App.volgendDeel(); if (o) App.naar(o.id); else App.ga("pad"); },

  teken(focus) {
    Stem.stop();
    const [soort, a, b] = location.hash.replace(/^#\/?/, "").split("/");
    App.hulpUit = App.wijzerUit = false; App.bijWijzer = null;
    const m = App.hoofd; m.className = "";
    const o = soort === "o" && deel(a);
    Tijd.naar((o && App.open(o)) || (soort === "klaar" && deel(a)) ? a : null);
    if (!S().context && !(o && o.id === "start") && soort !== "pad" && soort !== "overzicht" && soort !== "") return App.ga("");
    if (o && App.open(o)) App.onderdeel(o, b);
    else if (o || soort === "pad") App.pad();
    else if (soort === "overzicht") App.overzicht();
    else if (soort === "klaar" && opTicket(a).length && (S().klaar[a] || KIJK)) App.klaar(deel(a));
    else if (soort === "lesklaar" && Number(a) >= 1 && Number(a) <= LESSEN && (lesKlaar(Number(a)) || KIJK)) App.lesklaar(Number(a));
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
      kaart({ klas: "welkom" }, tekening("start"), h("div", { class: "gedicht" }, GEDICHT.map((s) => h("p", {}, s.flatMap((r, i) => (i ? [h("br"), r] : [r])))), h("p", { class: "belofte" }, "In dit leerpad volg je het geld van een aankoop. Zo ontdek je wie de btw draagt."))),
      kaart({ klas: "gekozen" }, h("p", {}, "In dit pad zit een filmpje op ", h("a", naarBuiten(FILMPJE), "Het Archief voor Onderwijs", nieuwTabblad()), ". Lukt inloggen niet? Contacteer dan het secretariaat.")),
      h("div", { class: "knoppen" }, maakKnop("knop", () => (bezig ? App.verder() : App.naar("start")), bezig ? "Ga verder" : "Begin"), bezig && maakKnop("knop tweede", () => App.ga("pad"), "Bekijk het pad"), maakKnop("knop tweede", App.kiesBestand, "Open mijn werk")));
  },

  stand(o) { return S().klaar[o.id] ? "klaar" : !App.open(o) ? "dicht" : S().scherm[o.id] != null || S().check[o.id] ? "bezig" : "nog niet"; },
  pad() {
    App.hoofd.className = "breed";
    const nu = App.volgendDeel(), kaartje = (o) => {
      const s = App.stand(o);
      return h("li", {}, h("button", { type: "button", class: "padknop" + (o === nu && s !== "dicht" ? " nu" : ""), disabled: s === "dicht", onclick: () => App.naar(o.id) },
        h("span", {}, o.nr && h("b", {}, o.nr + " "), o.titel), h("span", {}, `${o.min} min`), h("span", { class: "stand" }, s === "klaar" && Object.values(S().nog).includes(o.id) ? icoon("vraag") : s === "klaar" ? icoon("juist") : s === "dicht" ? icoon("slot") : "", { klaar: "Klaar", bezig: "Bezig", "nog niet": "Nog niet begonnen", dicht: "Nog niet open" }[s], s === "klaar" && Object.values(S().nog).includes(o.id) && [" · ", nogTeHerhalen()])));
    };
    leeg(App.hoofd, h("h1", {}, "Jouw pad"), p("Een onderdeel gaat open als het vorige klaar is. Teruggaan kan altijd. De minuten zijn een richtlijn."),
      nu && nu.id !== "week" && h("div", { class: "knoppen verder" }, maakKnop("knop", App.verder, `Ga verder met ${naamVan(nu)}`)),
      (S().klaar.quiz || KIJK) && kaart({ titel: S().antw["stap5.uitgelegd"]?.v === "later" ? "Bijna klaar: leg het nog uit aan iemand." : "Alles is klaar", klas: "gekozen" }, p("Knap gedaan! Bewaar je werk nu een laatste keer en stuur het door in Classroom."), lijst(["Klik op **Bewaar mijn werk**.", "Open de opdracht in Google Classroom.", "Voeg het bestand **leerpad-btw.json** toe en lever het in."], "ol"), maakKnop("knop", () => App.download(), "Bewaar mijn werk")),
      nogUitleggen(),
      h("div", { class: "padvak" }, h("div", {}, [1, 2].map((l) => h("details", { class: "les", open: KIJK || l === (nu ? Math.min(nu.les, LESSEN) : LESSEN) }, h("summary", { class: "leskop" }, h("h2", {}, "Les " + l), h("span", {}, `${lesKlaar(l) ? "Klaar · " : ""}${ONDERDELEN.reduce((t, o) => t + (o.les === l ? o.min : 0), 0)} min`)), eerstHerhalen(l), h("ul", { class: "padlijst" }, ONDERDELEN.filter((o) => o.les === l).map(kaartje))))), KIJK ? h("div", {}, [1, 2].map((l) => mijnTicket(null, l))) : mijnTicket()),
      (S().klaar.quiz || KIJK) && h("section", { class: "kaart" }, h("h2", {}, "Een week later"), p("Kom over een week terug voor vijf vragen."), h("ul", { class: "padlijst" }, kaartje(deel("week")))));
  },

  onderdeel(o, schermId) {
    const c = S().check[o.snel], snel = !!o.snel && schermId === "snel" && !S().klaar[o.snel] && (!c?.hist.length || !!c.snel), eig = snel ? deel(o.snel) : o, lijstje = eig.schermen(), vrij = KIJK || !!S().klaar[o.id], magNaar = (j) => vrij || o.schermen().slice(0, j).every((s) => s.klaar());
    let i = snel ? lijstje.length - 1 : lijstje.findIndex((s) => s.id === schermId);
    if (i < 0) i = Math.min(S().scherm[o.id] || 0, lijstje.length - 1);
    if (!snel) { while (i > 0 && !magNaar(i)) i--; S().scherm[o.id] = i; }
    S().plek = o.id; Werk.bewaar();
    const s = lijstje[i];
    /* Zonder hulp: het stappenplan is dicht, en de tariefwijzer ook, tenzij de vraag net gaat over opzoeken (s.wijzer). */
    const tekenHulp = () => { App.hulpUit = !!s.zonderHulp && !S().klaar[eig.id]; App.wijzerUit = (App.hulpUit || !!s.wijzerStreng) && !s.wijzer?.(); App.balk(); };
    tekenHulp(); App.bijWijzer = s.bijWijzer;
    const kop = h("div", { class: "voortgang klein" }), bollen = h("ol", { class: "stappen", "aria-label": "Schermen van dit onderdeel" }), melding = h("p", { class: "melding", role: "status" });
    const tekenKop = () => { const nu = o.schermen(), n = nu.length, j = nu.findIndex((x) => x.id === s.id), min = Math.max(1, Math.round((o.min * (n - j)) / n));
      leeg(kop, h("span", {}, vet(s.soort), ` · nog ongeveer ${min} min`), o.snel && !S().klaar[o.id] && !S().check[o.snel]?.hist.length && s.id !== "check" && maakKnop("tekstknop", () => App.naar(o.id, "snel"), "Ken je deze stap al? Test het meteen"));
      leeg(bollen, nu.map((x, k) => h("li", {}, h("button", { type: "button", title: x.titel, "aria-label": `Scherm ${k + 1}: ${x.titel}`, disabled: !magNaar(k), "aria-current": k === j ? "step" : null, onclick: () => App.naar(o.id, x.id) }, k + 1)))); bollen.hidden = n < 2; };
    if (!snel) tekenKop();
    const inhoud = h("div", {}, !snel && i === 0 && App.doelballon(o), s.maak(snel));
    /* Volgende verschijnt pas als het scherm klaar is. Tot dan toont de andere knop wat er nog ontbreekt. */
    const af = () => vrij || eig.schermen().find((x) => x.id === s.id).klaar(snel);
    /* Oefening per oefening: zolang "Volgende oefening" er staat, is er geen tweede knop "Volgende". */
    const bezig = () => [...inhoud.querySelectorAll("[data-bezig]")].some((x) => !x.closest("[data-mag]") && (!vrij || x.querySelector(".wissel .knop:not([hidden])")));
    const volgende = () => {
      if (snel) { if (!KIJK) S().klaar[o.id] = S().klaar[eig.id] = true; Werk.bewaar(); return App.ga("klaar/" + eig.id); }
      /* Net opnieuw geoefend na een foute check: meteen terug naar de check, met een nieuwe vraag. */
      const terug = Object.entries(S().check).find(([, x]) => x.her === `${o.id}/${s.id}`);
      if (terug?.[1].daarna) { terug[1].her = terug[1].daarna; delete terug[1].daarna; Werk.bewaar(); return App.ga("o/" + terug[1].her); }
      if (terug) { delete terug[1].her; if (!KIJK && terug[0] !== o.id) S().klaar[o.id] = true; Werk.bewaar(); return App.naar(terug[0], "check"); }
      const nu = o.schermen(), j = nu.findIndex((x) => x.id === s.id); // opnieuw opgevraagd: keuzes op dit scherm kunnen de lijst wijzigen
      if (j < nu.length - 1) return App.naar(o.id, nu[j + 1].id);
      if (!KIJK) S().klaar[o.id] = true;
      Werk.bewaar();
      if (opTicket(o.id).length) App.ga("klaar/" + o.id); else App.verderNa(o);
    };
    const wat = () => {
      const mist = s.mist?.();
      if (mist) { melding.textContent = mist; inhoud.querySelector(".verteld input:not(:checked)")?.focus(); return; }
      const zin = (typeof s.als === "function" ? s.als(snel) : s.als) || "";
      if (wijsLeeg(inhoud)) { melding.textContent = "Vul dit nog in. " + zin; return; }
      const knop = [".knop:not(.tweede)", ".knop"].map((k) => [...inhoud.querySelectorAll(k)].find((x) => !x.disabled && x.checkVisibility() && !x.closest("[data-mag], details:not([open])"))).find(Boolean);
      melding.textContent = knop ? `Klik nog op “${knop.textContent}”. ${zin}` : zin; knop?.focus();
    };
    const verder = maakKnop("knop", volgende, (!snel && i === lijstje.length - 1 && s.volgende) || "Volgende"), help = maakKnop("tekstknop", wat, "Wat moet ik nog doen?");
    /* Bij de routekeuze gaat de leerling verder met de startknop van een route. */
    const tekenKnoppen = () => { const ok = af() && !bezig(); verder.hidden = !ok || !!s.kiestRoute; help.hidden = ok || vrij; };
    inhoud.addEventListener("voortgang", () => { if (!snel) tekenKop(); tekenHulp(); melding.textContent = ""; tekenKnoppen(); });
    inhoud.addEventListener("input", () => setTimeout(() => { tekenHulp(); tekenKnoppen(); }));
    /* Na een deel zonder eigen slotscherm: zeg dat er een nieuw deel begint, want de bolletjes starten opnieuw bij 1. */
    const vorig = ONDERDELEN[ONDERDELEN.indexOf(o) - 1], begin = !snel && i === 0 && !S().klaar[o.id], nieuwDeel = begin && vorig?.les === o.les && !opTicket(vorig.id).length;
    /* "Als je iets niet weet" staat enkel bij de voorspelling. */
    const troost = s.id === "voorspel";
    leeg(App.hoofd, nieuwDeel && h("p", { class: "nieuwdeelmelding" }, icoon("juist"), h("span", {}, `“${naamVan(vorig)}” is klaar. `, vet("Nu begint een nieuw deel."))),
      h("div", { class: "boven" }, h("h1", {}, snel ? `Stap ${Inhoud.ticket.find((r) => r.stap === eig.id).nr}: test jezelf` : naamVan(o)), !snel && bollen), !snel && kop, begin && o === eersteVan(o.les) && eerstHerhalen(o.les), App.hulpUit && !s.wijzer && h("p", { class: "klein" }, "Hier werk je even zonder hulp."), inhoud, troost && h("p", { class: "klein" }, "Als je iets niet weet, is dat oké. Je leert het hier in dit pad!"), melding,
      snel ? h("div", { class: "navigatie" }, maakKnop("tekstknop", () => App.naar(o.id, 0), "Liever eerst de stap doorlopen"), verder)
        : h("div", { class: "navigatie" }, i > 0 ? maakKnop("tekstknop", () => App.naar(o.id, lijstje[i - 1].id), "Vorige") : h("span"), help, verder));
    tekenKnoppen();
  },

  /* Bij het begin van een stap: enkel het doel van deze stap. */
  doelballon(o) {
    const d = Inhoud.doelen.find((x) => x.stappen.includes(o.id)); if (!d) return d;
    /* Hoort het doel bij twee stappen, dan is het pas na de tweede gehaald. */
    return mascotte([p(o.id === d.stappen.at(-1) ? "**Dit kun je na deze stap:**" : `**Dit kun je na stap ${d.stappen.map((x) => deel(x).nr).join(" en ")}:**`), doelTekst(d)]);
  },
  verderNa(o) { const k = ONDERDELEN[ONDERDELEN.indexOf(o) + 1]; if (k && k.les === o.les) App.naar(k.id, k.schermen()[0].id); else App.ga(o.les <= LESSEN ? "lesklaar/" + o.les : "pad"); },
  klaar(o) {
    const n = opTicket(o.id).length;
    leeg(App.hoofd, h("h1", {}, `Stap ${opTicket(o.id)[0].nr} is klaar!`), h("div", { class: "klaarvak" }, mascotte([p(`**Goed gewerkt.** Er ${n === 1 ? "staat een nieuwe regel" : `staan ${n} nieuwe regels`} op je ticket.`)]), mijnTicket(o.id)),
      h("div", { class: "navigatie" }, h("span"), maakKnop("knop", () => App.verderNa(o), "Volgende")));
  },
  /* Het einde van een les: een beeld en de raad om te pauzeren. */
  lesklaar(les) {
    const slot = les === LESSEN, later = slot && S().antw["stap5.uitgelegd"]?.v === "later";
    leeg(App.hoofd, h("h1", {}, later ? "Bijna klaar: leg het nog uit aan iemand." : slot ? "Het leerpad is klaar!" : `Les ${les} is klaar!`), kaart({ klas: "welkom" }, tekening("pauze"), h("div", { class: "gedicht" }, p(later ? "**Knap gedaan, je hebt alle oefeningen afgewerkt!**" : slot ? "**Knap gedaan, je hebt het hele leerpad afgewerkt!**" : "**Knap gedaan, dit deel is af!**"),
        p(!slot ? `Neem nu een pauze. Start best pas over een week met les ${les + 1}: zo onthoud je het beter.` : later ? "Leg het nog uit aan iemand in het vragenmoment. Klik op “Volgende”: op je pad staat wat je nog moet vertellen. Bewaar daarna je werk en lever het in. Test jezelf over een week nog eens met vijf vragen." : "Klik op “Volgende” om je werk te bewaren en in te leveren. Test jezelf over een week nog eens met vijf vragen."))),
      h("div", { class: "navigatie" }, h("span"), maakKnop("knop", () => (!slot ? App.naar(eersteVan(les + 1).id) : App.ga("pad")), !slot ? `Start les ${les + 1}` : "Volgende")));
  },

  herhaal(les) {
    leeg(App.hoofd, h("h1", {}, "Herhalen"),
      herhaalGekozen(les).map(([k, naam]) => [h("h2", {}, naam), herhaalBlok(HERHAALSTAP[k], herhaalOefeningen(`herhaal${les}.${k}`, k))]),
      h("div", { class: "navigatie" }, h("span"), maakKnop("knop", () => { const o = eersteVan(les + 1); if (App.open(o)) App.naar(o.id); else App.verder(); }, "Volgende")));
  },

  overzicht() {
    const ruit = (q, a) => h("div", { style: "margin-bottom:.7rem" }, h("strong", {}, q), h("div", { style: "white-space:pre-wrap" }, a));
    const van = (o) => {
      const regels = [], voor = (id) => { const x = id.split(".")[0]; return ({ gok: "start", voorspel: "voorspel", tb1: "terugblik1", fr2: "fris2", slot: "quiz", stap4a: "stap4", stap4b: "stap4" })[x] || (x.startsWith("nieuws") ? "start" : x); };
      for (const [id, a] of Object.entries(S().antw)) if (!a.stil && voor(id) === o.id && a.v.trim()) regels.push(ruit(a.q || "", a.t || a.v));
      for (const [id, a] of Object.entries(S().oef)) if (voor(id) === o.id && a.t) regels.push(ruit(a.q || "", a.t + (a.s === "juist" ? " (juist)" : a.s === "getoond" ? " (oplossing bekeken)" : " (nog bezig)")));
      for (const [id, a] of Object.entries(S().toets)) if (!id.startsWith("start.") && voor(id) === o.id && a.t) regels.push(ruit(a.q || "", a.t + (toetsJuist(id) ? " (juist)" : " (nog eens bekijken)") + (a.zeker ? `. Zekerheid: ${ZEKER[a.zeker].toLowerCase()}` : "")));
      for (const b of Object.values(S().check[o.id]?.beurt || {})) regels.push(ruit(`Test jezelf: ${b.q}`, b.t + (b.uit === "juist" ? " (juist)" : " (nog eens bekijken)")));
      const r = S().route[o.id], st = S().toets["start." + o.id];
      if (!regels.length && !S().klaar[o.id]) return null;
      return kaart({ titel: naamVan(o), lees: false }, h("p", {}, h("strong", {}, S().klaar[o.id] ? "Klaar" : "Bezig"), S().nog[o.id] && [", ", nogTeHerhalen()], r && `. Route: ${Inhoud.routes[r].naam}`, st?.zeker && `. Zekerheid bij de startvraag: ${ZEKER[st.zeker].toLowerCase()}`),
        o.id === "quiz" && Object.keys(S().toets).some((id) => id.startsWith("quiz.")) && h("ul", {}, ["Competent", "In ontwikkeling", "Starter"].map((n) => h("li", {}, `${n}: ${niveauGehaald(n) ? "gehaald" : "nog niet gehaald"}`))), regels);
    };
    const blokken = ONDERDELEN.map(van).filter(Boolean);
    leeg(App.hoofd, h("h1", {}, "Mijn overzicht"), S().context && kaart({ lees: false }, h("p", {}, "Gekozen nieuws: ", h("strong", {}, A().titel)), h("p", {}, "Klaar: ", ONDERDELEN.filter((o) => S().klaar[o.id]).map(naamVan).join(", ") || "nog niets")),
      blokken.length ? blokken : p("Hier komen je antwoorden, je routes en hoe zeker je was."));
  },

  /* ---------- Balk: pad, hulp en meer ---------- */
  balk() {
    const plan = document.getElementById("k-plan"); plan.disabled = App.hulpUit; plan.textContent = App.hulpUit ? "Stappenplan (even niet: hier werk je zonder hulp)" : "Stappenplan";
    const woorden = document.getElementById("k-woorden"); woorden.disabled = App.hulpUit; woorden.textContent = App.hulpUit ? "Woordenlijst (even niet: hier werk je zonder hulp)" : "Woordenlijst";
    const wijzer = document.getElementById("k-wijzer"); wijzer.disabled = App.wijzerUit; wijzer.textContent = App.wijzerUit ? "Tariefwijzer (even niet: haal het uit je hoofd)" : "Tariefwijzer";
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
    const g = h("div", { class: "greep", title: "Versleep dit venster" }, h("h2", {}, titel), maakKnop("tekstknop", naarHoek, "Verplaats"), sluitknop);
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
  /* "stap4" = zodra de stap open is, "stap4/wie" = zodra de leerling op dat scherm mag. */
  magWoord(plek) { const [id, scherm] = plek.split("/"), o = deel(id), s = scherm ? o.schermen() : []; return App.open(o) && (!!S().klaar[id] || s.slice(0, Math.max(0, s.findIndex((x) => x.id === scherm))).every((x) => x.klaar())); },
  woordenlijst: () => App.venster("v-woorden", "Woordenlijst", h("table", { class: "woorden" }, h("thead", {}, h("tr", {}, h("th", {}, "Woord"), h("th", {}, "Uitleg"))), h("tbody", {}, Object.entries(Inhoud.woorden).filter(([w]) => KIJK || !Inhoud.woordVanaf[w] || App.magWoord(Inhoud.woordVanaf[w])).map(([w, [u, vb]]) => h("tr", {}, h("th", { scope: "row" }, w), h("td", {}, u + ".", vb && h("span", { class: "vb" }, "Bijvoorbeeld: ", rijk(vb), ".")))))), false, "breedvenster"),
  tariefwijzer: () => App.venster("v-wijzer", "Tariefwijzer", wijzerTabel(), false, "breedvenster"),
  dicteren: () => App.venster("v-dicteer", "Dicteren: spreek je antwoord in", DICTEER.map((t) => p(t))),
  /* Eén stappenplan tegelijk: dat van de stap waar je zit, of het plan dat je kiest. */
  stappenplan() {
    const doos = h("div", {}), toon = (n, focus) => {
      const x = planVan(n);
      leeg(doos, x ? [h("h3", { tabindex: "-1" }, x.titel), x.intro && p(x.intro), h("ol", { class: "grootplan" }, x.stappen.map((t) => h("li", {}, h("span", {}, rijk(t))))), x.slot && p(x.slot), maakKnop("knop tweede", () => toon(null, true), "Kies een ander stappenplan")]
        : [h("h3", { tabindex: "-1" }, "Wat wil je doen?"), h("div", { class: "plankeuze" }, Object.entries(Inhoud.plannen).map(([k, pl]) => maakKnop("knop tweede", () => toon(k, true), pl.titel)))]);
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
    Tijd.tik(); Werk.bewaar();
    const naam = "leerpad-btw.json", tekst = JSON.stringify({ ...S(), appVersie: VERSIE, datum: new Date().toISOString() }, null, 1);
    if (!window.showSaveFilePicker) return download(naam, tekst);
    try {
      App.bewaarplek ||= await showSaveFilePicker({ id: "leerpad-btw", suggestedName: naam, startIn: "downloads", types: [{ description: "Leerpad btw", accept: { "application/json": [".json"] } }] });
      const w = await App.bewaarplek.createWritable();
      await w.write(tekst); await w.close();
      App.zeg("Je werk is bewaard", `Alles staat in het bestand **${App.bewaarplek.name}**.`);
    } catch (e) { App.bewaarplek = null; if (e.name !== "AbortError") download(naam, tekst); }
  },
  zeg(titel, tekst, knoppen = []) { const d = App.venster("v-zeg", titel, [p(tekst), h("div", { class: "knoppen" }, knoppen.map(([t, doe], i) => maakKnop("knop" + (i ? " tweede" : ""), () => { d.close(); doe(); }, t)))]); },
  kiesBestand() { const f = document.getElementById("bestand"); f.value = ""; f.click(); },
  async openBestand(bestand) {
    let nieuw = null;
    try { if (bestand.size < 5e6) nieuw = Werk.keur(JSON.parse(await bestand.text())); } catch { /* geen geldig bestand */ }
    if (!nieuw) return App.zeg("Dit lukt niet", "Dit is geen bestand van dit leerpad. Zoek een bestand dat begint met leerpad-btw.");
    const zet = () => { Tijd.naar(null); App.bewaarplek = null; Werk.s = nieuw; // ander werk: nooit over het vorige bestand schrijven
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
  klik("k-woorden", App.woordenlijst); klik("k-plan", App.stappenplan); klik("k-wijzer", () => { App.bijWijzer?.(); App.tariefwijzer(); }); klik("k-dicteer", App.dicteren);
  /* De menu's Hulp en Meer sluiten na een keuze, een klik ernaast of Escape. */
  const menus = [...document.querySelectorAll("details.menu")], dicht = (m) => { m.open = false; };
  document.addEventListener("click", (e) => menus.forEach((m) => { if (!m.contains(e.target) || e.target.closest(".menulijst")) dicht(m); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menus.filter((m) => m.open).forEach((m) => { dicht(m); m.querySelector("summary").focus(); }); });
  document.getElementById("bestand").addEventListener("change", (e) => e.target.files[0] && App.openBestand(e.target.files[0]));
  addEventListener("hashchange", () => App.teken());
  addEventListener("pagehide", Stem.stop);
  /* Zelfde leerpad in een ander tabblad gewijzigd: neem het nieuwste werk over. */
  addEventListener("storage", (e) => { if (e.key === Werk.SLEUTEL && !KIJK) { Tijd.deel = null; Werk.laad(); App.teken(); } });
  for (const soort of ["pointerdown", "pointermove", "keydown", "scroll"]) document.addEventListener(soort, () => Tijd.tik(), { capture: true, passive: true });
  App.teken();
  if (!KIJK && Werk.heeftWerk()) Werk.bewaar(); else if (!KIJK) { try { localStorage.setItem(Werk.SLEUTEL + ".test", "1"); localStorage.removeItem(Werk.SLEUTEL + ".test"); } catch { Werk.kanBewaren = false; } document.getElementById("bewaarmelding").hidden = Werk.kanBewaren; }
})();
