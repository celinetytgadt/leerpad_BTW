/* De schermen van stap 1 tot 3. */
"use strict";

/* Stap 1: het eerste eigen voorbeeld, bij het oefenen. Met zinsstarter en overleg. */
const CRITERIA = ["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"];
const eersteVoorbeeld = () => [kaart({ titel: "Kies een onderneming die je zelf kent" }, p("Liefst uit je buurt, en niet uit je gekozen nieuws.\nWat koopt de onderneming aan? Wat doet de onderneming ermee? Waarom wil jij daarvoor betalen?"),
  open({ id: "stap1.eigen0", q: "Jouw voorbeeld", hulp: "… koopt … Daarmee maakt of doet de onderneming … Daarom betaal ik graag meer." })),
  kaart({ titel: "Overleg", klas: "uitleg" }, p("Lees je voorbeeld voor aan iemand. Is iets niet duidelijk? Pas het aan. Is er niemand vrij? Kijk dan zelf na:"), lijst(CRITERIA))];
/* Een eigen voorbeeld bij Test jezelf: zonder starter en zonder overleg. Klaar als er tekst staat en de drie vinkjes aangeduid zijn. */
const VINKZIN = "Pas je voorbeeld aan tot je de drie vinkjes kunt zetten.";
const voorbeeldAf = (id) => !!antwoord(id) && (S().antw[id + ".vink"]?.v || "").split(",").filter(Boolean).length === CRITERIA.length;
const eigenVoorbeeld = (id, titel, vraag) => kaart({ titel }, open({ id, q: vraag, criteria: CRITERIA }));

/* Stapcheck van 2a en 2b samen. Vraag 2 is pas juist als het tarief én de prijs kloppen. Is enkel vraag 3 fout, dan leest de leerling "Wat is btw?" opnieuw. */
const checkStap2 = () => schermCheck("stap2b", () => [
  { k: "tarieven", versies: [0, 1, 2].map(() => ({ vraag: "Som de vier btw-tarieven op.", noot: "Is deze vraag ingevuld? Dan kun je onder Hulp de tariefwijzer openen voor de volgende vraag. Daarna verander je deze vraag niet meer.", velden: VIER_TARIEVEN, uitwerking: () => p("De vier btw-tarieven zijn **0%, 6%, 12% en 21%**.") })) },
  { k: "prijs", versies: G.check2.map((x) => ({ vraag: x.vraag, tip: (v) => Reken.fouten.tariefprijs(Reken.leesBedrag(v.t) / 100, Reken.leesBedrag(v.i), x),
    velden: [{ k: "t", label: "Tarief", eenheid: "%", kort: true, antw: x.tarief * 100 }, { k: "i", label: "Je betaalt", kort: true, antw: inclVan(x.prijs, x.tarief) }],
    opmaak: (e) => h("div", { class: "schema" }, h("div", {}, h("span", { class: "links" }, "Tarief ="), e.t), h("div", {}, h("span", { class: "links" }, "Je betaalt"), e.i)),
    uitwerking: () => [p(`Btw-tarief = **${x.tarief}%**`), schema(mk.btw("", x.prijs, x.tarief).oplossing)] })) },
  { k: "indirect", versies: G.indirect2.map((x) => ({ q: x.vraag, velden: [{ k: "b", soort: "keuze", label: x.vraag, opties: x.opties, antw: x.juist, onder: x.opties.length > 2 }], uitwerking: () => p(x.uitleg) })) }],
  (beurt) => beurt.tarieven?.uit !== "fout" && beurt.prijs?.uit !== "fout" ? ["stap2a", "btw", true] : beurt.tarieven?.uit === "fout" || (beurt.prijs?.uit === "fout" && Reken.leesBedrag(beurt.prijs.v.t) !== G.check2[S().check.stap2b.versie].tarief * 100) ? ["stap2a", "tarieven"] : ["stap2b", "oefenen"],
  /* De tariefwijzer verklapt vraag 1. Ze gaat pas open als vraag 1 ingevuld is, en zet die vraag dan vast. */
  { wijzer: () => { const c = S().check.stap2b; return !!c && (c.juist.tarieven !== undefined || !!c.beurt.tarieven || Veld.geldig(VIER_TARIEVEN[0], c.klad.tarieven?.v)); },
    bijWijzer: () => { const c = S().check.stap2b; if (KIJK || !c || c.uit || c.vast || !c.klad.tarieven) return; c.vast = ["tarieven"]; Werk.bewaar(); App.teken(); } });

/* Stap 2a: de leerling kiest de geschreven uitleg of het filmpje. De tabel met de tarieven staat er altijd onder. */
const UITLEGKEUZE = "stap2a.vorm";
/* Voor iedereen, welke vorm de leerling ook koos. Ook bij een fout in het opfrissen van les 2. */
const indirectUitleg = () => kaart({ titel: "Een indirecte belasting", klas: "uitleg" }, p("Jij betaalt btw niet rechtstreeks aan de overheid, maar via de winkel. Daarom is btw een **[[indirecte belasting]]**."), p("De personenbelasting betaal je wel rechtstreeks aan de overheid. Dat is een **[[directe belasting]]**."));
function uitlegOfFilmpje() {
  const doos = h("div", { role: "status" }), lees = () => kaart({ titel: "Wat betekent btw?", klas: "uitleg" }, p("Btw betekent **belasting over de [[toegevoegde waarde]]**."),
    p("Je betaalt btw op bijna alles wat je koopt: een reep chocolade, een smartphone, appels, een fiets, een busticket ..."), p("Dat geld is voor de overheid. Die betaalt er scholen, wegen en ziekenhuizen mee."),
    p("Het gewone tarief is 21%. Voor sommige producten en diensten is het 0%, 6% of 12%. In deze stap leer je welk tarief waarvoor geldt. Daarna leer je de btw berekenen."), p("Waarom heet het een belasting over de toegevoegde waarde? Dat ontdek je in stap 4."));
  const toon = () => { const v = S().antw[UITLEGKEUZE]?.v; leeg(doos, KIJK ? [lees(), filmpje()] : v === "film" ? filmpje() : v === "lees" ? lees() : ""); };
  const kies = kaart({}, opties("vorm", "Wat is btw? Kies hoe je het wilt ontdekken.", [["lees", "Ik lees de uitleg"], ["film", "Ik bekijk het filmpje"]], S().antw[UITLEGKEUZE]?.v, (v) => { S().antw[UITLEGKEUZE] = { v, stil: true }; toon(); meld(kies); }));
  toon();
  return [kies, doos, indirectUitleg(), kaart({ titel: "De vier tarieven" }, tariefTabel())];
}
/* Staat boven de routekeuze van stap 2b. Na een foute startvraag staat het open. */
const procentenOpfrissen = (fout) => h("details", { class: "opfris", "data-mag": "", open: fout || KIJK }, h("summary", {}, "Procenten opfrissen"), p("Zo reken je een procent uit: **bedrag * procent / 100**."), formule([["Voorbeeld: 6% van € 200", "€ 200 * 6 / 100 = **€ 12**"], ["Of", "€ 200 * 0,06 = **€ 12**"]]), oefening(procentOefening()));

/* Een factuur waar enkel het totaal en het tarief op staan: zoek het bedrag en de btw. */
const zoekVelden = (f) => { const x = { totaal: inclVan(f.excl, f.tarief), tarief: f.tarief }; return [
  { k: "excl", label: "Bedrag excl. btw", kort: true, antw: f.excl, fout: (w) => Reken.fouten.factuurexcl(w, x) }, { k: "btw", label: "Btw-bedrag", kort: true, antw: btwVan(f.excl, f.tarief), fout: (w) => Reken.fouten.factuurbtw(w, x) }]; };
const zoekOplossing = (f) => { const t = inclVan(f.excl, f.tarief); return [`Bedrag excl. btw = ${euro(t)} / ${Reken.getal(100 + f.tarief)} = **${euro(f.excl)}**`, `Btw-bedrag = ${euro(t)} − ${euro(f.excl)} = **${euro(t - f.excl)}**`]; };
const herstelOplossing = (x) => { const b = btwVan(x.excl, x.tarief); return [x.mis, `Btw-bedrag = ${euro(x.excl)} * ${Reken.getal(x.tarief)} = **${euro(b)}**`, `Bedrag incl. btw (bij Te betalen) = ${euro(x.excl)} + ${euro(b)} = **${euro(x.excl + b)}**`]; };
/* Wat zag de leerling over het hoofd? */
const herstelFout = (x) => (r) => !herstelMis(x).includes("btw") && r?.btw !== undefined ? "De btw klopt al. Kijk nog eens naar de andere bedragen." : herstelMis(x).includes("btw") && r?.btw === undefined ? `Reken de btw na. Hoeveel is ${x.tarief}% van ${euro(x.excl)}?` : r?.btw !== undefined ? Reken.fouten.btwbedrag(Reken.leesBedrag(r.btw), x) || (r.incl === undefined && x.fouteBtw ? "De btw verandert. Klopt het bedrag incl. btw (bij Te betalen) dan nog?" : null) : null;
const FOUTZOEK = "Deze factuur klopt niet. Duid elk fout bedrag aan en verbeter het.";
/* Stapcheck van 3a en 3b samen. Elke vraag heeft een eigen factuur. */
const checkStap3 = () => schermCheck("stap3b", () => [
  { k: "bedragen", versies: G.check3.map((f) => ({ vraag: "Vul de ontbrekende bedragen in.", velden: zoekVelden(f), opmaak: (e) => factuur(f, { cel: (k) => e[k] }), uitwerking: () => schema(zoekOplossing(f)) })) },
  { k: "begrippen", versies: G.check3begrip.map((f) => ({ vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f)], opmaak: (e) => e.plaats, uitwerking: () => factuurMetUitleg(f) })) },
  { k: "fout", versies: G.check3fout.map((x) => ({ vraag: FOUTZOEK, velden: [{ k: "her", soort: "herstel", factuur: x, fout: herstelFout(x) }], opmaak: (e) => e.her, uitwerking: () => lijst(herstelOplossing(x), "ol") })) }],
  (beurt) => [beurt.bedragen?.uit === "fout" ? "stap3a" : "stap3b", "oefenen"]);

/* ---------- Stap 3b: oefenen op facturen ---------- */
const MEERHULP = { kracht: "duwtje", duwtje: "samen" }, MINDERHULP = { samen: "duwtje", duwtje: "kracht" };
/* De app stelt een andere route voor. Geantwoord = de naam van de nieuwe route, of "nee". nieuw() kijkt pas naar het resultaat als de leerling hier aankomt. */
function voorstelStuk(nr, nieuwNa, meerNa) {
  const k = "stap3b.voorstel" + nr;
  return { klaar: () => KIJK || !!S().een[k] || !nieuwNa(), maak: () => {
    const al = S().een[k], nieuw = nieuwNa(), meer = meerNa();
    if (KIJK || (!al && !nieuw)) return null;
    if (al) return al !== "nee" && p(`Je werkt vanaf hier verder met “${Inhoud.routes[al].naam}”.`, "klein");
    const naam = Inhoud.routes[nieuw].naam, kies = (v) => { S().een[k] = v; if (v !== "nee") S().route.stap3b = v; Werk.bewaar(); App.teken(".na-voorstel"); };
    return h("section", { class: "kaart gekozen" }, p(meer ? `Wil je wat meer hulp bij de volgende oefening? Dan past “${naam}” bij jou.` : `Dit lukt je vlot. Probeer de volgende oefening eens met “${naam}”.`),
      h("div", { class: "knoppen" }, maakKnop("knop", () => kies(nieuw), "Ja, wissel"), maakKnop("knop tweede", () => kies("nee"), "Nee, ik blijf bij mijn route")));
  } };
}
const leesbaar = (f) => `Je leest enkel nog het bedrag incl. btw (bij Te betalen), ${euro(inclVan(f.excl, f.tarief))}, en het tarief, ${f.tarief}%. Welke bedragen stonden er?`;
/* Oefening 2: enkel het bedrag incl. btw en het tarief zijn leesbaar. Bij Samen op weg staat de berekening er al. */
function vlekOefening(id, f, route, vraag) {
  const o = S().oef[id], r = (o?.s && o.r) || route, t = inclVan(f.excl, f.tarief);
  return { id, route: r, plan: 3, vraag: vraag || `Nog een factuur met een vlek. ${leesbaar(f)}`, velden: zoekVelden(f), oplossing: zoekOplossing(f), hints: r === "duwtje" ? ["Hoeveel procent is het bedrag incl. btw?"] : null,
    opmaak: (e) => r !== "samen" ? factuur(f, { cel: (k) => e[k] }) : h("div", {}, factuur(f, { cel: (k) => k !== "incl" && vlek() }), schema(zoekOplossing(f), [e.excl, e.btw], [`${euro(t)} / ${Reken.getal(100 + f.tarief)} =`, `${euro(t)} − bedrag excl. btw =`])) };
}
function factuurStukken() {
  const route = R("stap3b"), f = C().factuur, o1 = `stap3b.o1.${productNaam()}`, v = G.vlek3, juist = (id) => eersteKeer(id), af = (id) => oefAf(id), tt = G.tweetarieven3;
  const r3 = af("stap3b.o3.samen") ? "samen" : af("stap3b.o3.kracht") ? "kracht" : route, x = r3 === "kracht" ? G.foutefactuur : G.fout3, o3 = r3 === "kracht" ? "stap3b.o3.kracht" : "stap3b.o3.samen";
  const reeks2 = [vlekOefening("stap3b.o2", v, route, `Op deze factuur is een vlek gekomen. ${leesbaar(v)}`), ...G.extra4.map((e, i) => vlekOefening("stap3b.o2extra" + i, e, route))], af2 = () => reeksKlaar(reeks2.map((o) => o.id));
  const btwPer = Object.fromEntries(tt.lijnen.map(([, e, t]) => [t, btwVan(e, t)])), som = tt.lijnen.reduce((s, [, e, t]) => s + e + btwVan(e, t), 0);
  return [
    kaartStuk(mk.lezen(o1, f, { titel: "Oefening 1: lezen", planTekst: "Zoek eerst het bedrag excl. btw. Op dat bedrag bereken je de btw. Dat is de maatstaf van heffing." })),
    openStuk({ id: "stap3b.waarom21", q: C().vraag21, model: C().waarom21 }),
    voorstelStuk(1, () => af(o1) && !juist(o1) && MEERHULP[route], altijd),
    ((s) => ({ klaar: s.klaar, maak: () => [h("h2", { class: "na-voorstel", tabindex: "-1" }, "Oefening 2: aanvullen"), s.maak()] }))(reeksOnderStuk(reeks2[0], reeks2.slice(1), "stap3b")),
    voorstelStuk(2, () => af2() && (juist("stap3b.o2") ? juist(o1) && MINDERHULP[route] : MEERHULP[route]), () => !juist("stap3b.o2")),
    kaartStuk({ id: o3, plan: 4, titel: "Oefening 3: controleren", vraag: FOUTZOEK, beeld: r3 === "samen" ? () => p("Reken elk bedrag na, van boven naar onder.") : null, hints: r3 === "duwtje" ? ["Reken elk bedrag na, van boven naar onder."] : null,
      velden: [{ k: "her", soort: "herstel", factuur: x, fout: herstelFout(x) }], opmaak: (e) => e.her, oplossing: herstelOplossing(x) }),
    r3 === "kracht" && kaartStuk({ id: "stap3b.tweetarieven", plan: 2, titel: "Extra: twee tarieven", vraag: "Op deze factuur staan twee tarieven. Bereken het btw-bedrag per tarief en het bedrag incl. btw (bij Te betalen).", algemeen: "Reken de btw per lijn uit. Welk tarief hoort bij welk bedrag?",
      velden: [...tt.lijnen.map(([naam, e, t]) => ({ k: "b" + t, label: `Btw ${t}%, ${naam.toLowerCase()}`, kort: true, antw: btwPer[t], fout: (w) => Reken.fouten.btwbedrag(w, { tarief: t }) })), { k: "t", label: "Bedrag incl. btw", kort: true, antw: som }], opmaak: (e) => factuurTwee(tt, e),
      oplossing: [...tt.lijnen.map(([naam, e, t]) => `${naam}: ${euro(e)} * ${Reken.getal(t)} = **${euro(btwPer[t])}**`), `Bedrag incl. btw (bij Te betalen): ${tt.lijnen.flatMap(([, e, t]) => [euro(e), euro(btwPer[t])]).join(" + ")} = **${euro(som)}**`] })].filter(Boolean);
}

const LES1 = [
  { id: "stap1", schermen: () => [
    denkScherm("stap1.denk", () => ({ intro: "Alle prijzen in deze stap zijn zonder btw.", q: C().denk1, opties: [["waarde", C().denkwaarde], ["btw", "Omdat er btw op zit"], ["zomaar", "Omdat een onderneming zomaar elke prijs vraagt"]], juist: "waarde", na: "Een [[consument]] betaalt meer als een onderneming iets toevoegt. Hoe dat heet, lees je op het volgende scherm." })),
    { id: "uitleg", soort: "Uitleg", titel: "Uitleg", klaar: altijd, maak: () => kaart({ titel: "Waarom betaal je meer?", klas: "uitleg" }, p("De onderneming doet iets waardoor het product meer waard wordt voor jou. " + C().doet), p("Die extra waarde heet de **toegevoegde waarde**."),
      h("h2", {}, "Zo bereken je dat"), p("**Toegevoegde waarde = verkoopprijs − aankoopprijs**"), waardeSom(C().stap1, C().som), h("p", { class: "klein tussenkop" }, `Dit is een vereenvoudigd voorbeeld. We doen alsof ${C().alsof}.`)) },
    schermStart("stap1", G.start1.vraag, [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: G.start1.verkoop - G.start1.aankoop }], `toegevoegde waarde = verkoopprijs − aankoopprijs = ${euro(G.start1.verkoop)} − ${euro(G.start1.aankoop)} = ${euro(G.start1.verkoop - G.start1.aankoop)}`),
    schermOefenen("stap1", () => { const r = R("stap1"), x = C().stap1, n = G.naaister1, o = G.omgekeerd1, hints = r === "duwtje" ? ["Welke prijs betaalt de onderneming? Welke prijs betaalt de consument?", "Toegevoegde waarde = verkoopprijs − aankoopprijs"] : null; return [
      r === "samen" && voorbeelden[1],
      r === "samen" && stuk(mk.waarde("stap1.naaister", n, { titel: "Half ingevuld", vraag: `Een naaister koopt stof voor ${euro(n.aankoop)} en verkoopt een jurk voor ${euro(n.verkoop)}. Vul aan.`, opmaak: (e) => h("div", { class: "somrij" }, h("span", {}, euro(n.verkoop)), "−", e.a, "=", e.w),
        velden: [{ k: "a", label: "Aankoopprijs", kort: true, antw: n.aankoop }, { k: "w", label: "Toegevoegde waarde", kort: true, antw: n.verkoop - n.aankoop, fout: (w) => Reken.fouten.waarde(w, n) }] })),
      r === "kracht" && stuk({ id: "stap1.omgekeerd", plan: 1, titel: "Omgekeerd probleem", vraag: `Een onderneming voegt ${euro(o.waarde)} waarde toe en verkoopt voor ${euro(o.verkoop)}. Voor hoeveel kocht de onderneming aan?`, velden: [{ k: "a", label: "Aankoopprijs", kleur: "groen", antw: o.verkoop - o.waarde }], oplossing: [`Verkoopprijs − aankoopprijs = toegevoegde waarde`, `${euro(o.verkoop)} − aankoopprijs = ${euro(o.waarde)}`, `Aankoopprijs: ${euro(o.verkoop)} − ${euro(o.waarde)} = **${euro(o.verkoop - o.waarde)}**`] }),
      reeksStuk(mk.waarde(`stap1.${productNaam()}`, x, { titel: C().naam, hints }), G.extra1.map((e, i) => mk.waarde(`stap1.extra${i}`, e, { hints })), "stap1"),
      { maak: eersteVoorbeeld, klaar: () => !!antwoord("stap1.eigen0") }].filter(Boolean); }),
    schermCheck("stap1", () => [{ k: "som", versies: G.check1.map((x) => ({ vraag: x.vraag, velden: mk.waarde("", x).velden, uitwerking: () => lijst(mk.waarde("", x).oplossing, "ol") })) }], () => ["stap1", "oefenen"], {
      als: (snel) => checkAf("stap1") && ["stap1.eigen1", snel && "stap1.eigen0"].some((x) => x && antwoord(x) && !voorbeeldAf(x)) ? VINKZIN : "Klaar als de berekening is nagekeken en je de drie vinkjes bij je voorbeeld hebt gezet.",
      erbij: (snel) => snel ? [eigenVoorbeeld("stap1.eigen0", "Een voorbeeld van toegevoegde waarde", "Kies een onderneming die je zelf kent."), eigenVoorbeeld("stap1.eigen1", "Een tweede voorbeeld van toegevoegde waarde", "Kies een andere onderneming.")]
        : eigenVoorbeeld("stap1.eigen1", "Een tweede voorbeeld van toegevoegde waarde", "Kies een andere onderneming dan bij het oefenen."),
      bijAf: (snel) => voorbeeldAf("stap1.eigen1") && (!snel || voorbeeldAf("stap1.eigen0")) })] },

  { id: "stap2a", schermen: () => [
    denkScherm("stap2a.denk", { q: "Je koopt een brood en een smartphone. Wat heeft het laagste btw-tarief, denk je?", opties: [["brood", "Het brood"], ["smartphone", "De smartphone"], ["gelijk", "Allebei hetzelfde"]], juist: "brood", na: "Het brood. Wat je echt nodig hebt (= basisbehoefte), zoals brood, krijgt vaak een laag tarief." }),
    { id: "btw", soort: "Uitleg", titel: "Wat is btw?", als: "Klaar als je de uitleg of het filmpje hebt gekozen.", klaar: () => !!S().antw[UITLEGKEUZE]?.v, maak: uitlegOfFilmpje },
    { id: "tarieven", soort: "Oefen", titel: "Vul de mandjes", als: "Klaar als elk product juist ligt.", klaar: () => oefAf("stap2a.mand"), maak: () => [tariefwijzer(), achtereen({ maak: () => kaart({ titel: "Vul de mandjes" }, oefening({ ...opzoekOefening("stap2a.mand", G.mandjes2), bijFout: null })), klaar: () => oefAf("stap2a.mand") },
      () => kaart({ titel: "Wat valt je op?", klas: "uitleg" }, p("Het tarief hangt af van wat je koopt. Zelfs hetzelfde eten kan een ander tarief krijgen: ter plaatse eten of meenemen maakt een verschil.")))] }] },

  { id: "stap2b", schermen: () => [
    denkScherm("stap2b.denk", { intro: "Een winkel wil € 50 ontvangen voor een rugzak, zonder btw. Het tarief is 21%.", q: "Hoeveel betaal jij aan de kassa?", opties: [["minder", "Minder dan € 50"], ["precies", "Precies € 50"], ["meer", "Meer dan € 50"]], juist: "meer", na: "Meer. De btw komt boven op de prijs." }),
    { id: "uitleg", soort: "Uitleg", titel: "Uitleg", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, b = btwVan(prijs, t); return [kaart({ klas: "uitleg", titel: "De btw komt boven op de prijs" },
      p(`Een concertticket kost ${euro(prijs)} excl. ${t}% btw.`), blokken(prijs, b, true), p("6% is 6 van de 100. Dat schrijf je als 0,06."), schema([`Btw-bedrag = ${euro(prijs)} * ${Reken.getal(t)} = **${euro(b)}**`, `Bedrag incl. btw = ${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`]),
      p("**Excl.** = exclusief, zonder btw.\n**Incl.** = inclusief, met btw."), p(`Het bedrag waarop je de btw berekent, heet de **[[maatstaf van heffing]]**. Hier is dat ${euro(prijs)}, het bedrag excl. btw.`), p("De bedragen in stap 1 waren excl. btw.", "klein")),
      kaart({ titel: "Wat doet het tarief met de prijs?" }, tariefVergelijker(), p("Het bedrag excl. btw blijft gelijk, maar jij betaalt niet altijd evenveel."))]; } },
    schermStart("stap2b", G.start2.vraag, [{ k: "b", label: "Btw-bedrag", kleur: "rood", antw: btwVan(G.start2.prijs, 6) }], `btw-bedrag = bedrag excl. btw * btw-tarief = ${euro(G.start2.prijs)} * 0,06 = ${euro(btwVan(G.start2.prijs, 6))}`, procentenOpfrissen),
    schermStapel("stap2b", () => { const r = R("stap2b"), t = C().tarief, x = C().stap2, id = productNaam(), z = G.zoektarief2, label = A().label && (() => p(A().label, "klein")); return [
      r !== "kracht" && label,
      r === "samen" && voorbeelden[2],
      r === "kracht" && kaartStuk({ id: "stap2b.zoektarief", plan: 2, algemeen: "Hoeveel btw zit er in het bedrag incl. btw?", vraag: `Een product kost ${euro(z.excl)} excl. btw en ${euro(z.incl)} incl. btw. Welk tarief is dit?`, velden: [{ k: "t", label: "Btw-tarief", eenheid: "%", antw: z.tarief * 100 }], oplossing: [`Btw-bedrag = ${euro(z.incl)} − ${euro(z.excl)} = ${euro(z.incl - z.excl)}`, `Btw-tarief = ${euro(z.incl - z.excl)} / ${euro(z.excl)} * 100 = **${z.tarief}%**`] }),
      /* Pas na de vraag "Welk tarief is dit?": bij Hotel verklapt deze zin het antwoord. */
      r === "kracht" && label,
      /* Na de half ingevulde oefening volgt altijd de oefening zonder hulp. De extra oefeningen komen enkel als die niet meteen juist was. */
      r === "samen" && kaartStuk(mk.btw(`stap2b.half.${id}`, x.half, t, { titel: C().naam, vraag: zinPrijs(x.half) }, { gegeven: 1 })),
      (() => { const hints = r === "duwtje" ? [() => lijst(Inhoud.plannen[2].stappen.slice(1))] : null;
        return reeksOnderStuk(mk.btw(`stap2b.zelf.${id}`, x.zelf, t, { titel: r === "samen" ? "Nog een oefening" : C().naam, vraag: zinPrijs(x.zelf), hints }), x.extra.map((e, i) => mk.btw(`stap2b.extra${i}.${id}`, e, t, { vraag: zinPrijs(e), hints })), "stap2b"); })(),
      kasticketScherm].filter(Boolean); }),
    checkStap2()] },

  { id: "stap3a", schermen: () => { const a = G.actie3; return [
    denkScherm("stap3a.denk", { intro: "Een winkel heeft een actie: **“Vandaag betalen wij je 21% btw!”**\nJe koopt iets van € 121 incl. btw. Je betaalt dus enkel het bedrag excl. btw.", q: "Krijg je dan 21% korting?", opties: [["ja", "Ja, precies 21%"], ["minder", "Nee, minder dan 21%"], ["meer", "Nee, meer dan 21%"]], juist: "minder",
      na: "Minder. Je betaalt € 100 in plaats van € 121. Dat is maar **17,4%** korting." }, "Een winkelactie"),
    { id: "uitleg", soort: "Uitleg", titel: "Uitleg", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, incl = inclVan(prijs, t); return kaart({ titel: "Waarom niet gewoon 21% eraf?", klas: "uitleg" }, p(`21% van € 121 is ${euro(btwVan(a.incl, a.tarief))}. Dat is te veel. De 21% werd berekend op het **bedrag excl. btw**: € 100.\nHet bedrag incl. btw is dus 121%. Daarom deel je door 1,21.`),
      h("h2", {}, rijk(`Een concertticket kost ${euro(incl)} incl. ${t}% btw`)), blokken(prijs, incl - prijs), p(`Het bedrag incl. btw is ${100 + t}%. Daarom deel je door ${Reken.getal(100 + t)}.`), formule([["Bedrag excl. btw", `${euro(incl)} / ${Reken.getal(100 + t)} = **${euro(prijs)}**`], ["Btw-bedrag", `${euro(incl)} − ${euro(prijs)} = **${euro(incl - prijs)}**`]])); } },
    schermStart("stap3a", G.start3.vraag, [{ k: "e", label: "Bedrag excl. btw", kleur: "groen", antw: exclVan(G.start3.totaal, G.start3.tarief) }], "bedrag excl. btw = bedrag incl. btw / (1 + btw-tarief) = € 31,80 / 1,06 = € 30"),
    schermStapel("stap3a", () => { const r = R("stap3a"), t = C().tarief, x = C().stap3, id = productNaam(), z = G.zwembril3; return [
      r === "samen" && (() => { const k = voorbeelden[3](); k.append(terugTabel()); return k; }),
      r === "samen" && kaartStuk(mk.terug("stap3a.zwembril", z.totaal, 21, { titel: "Half ingevuld", vraag: `Een zwembril kost ${euro(z.totaal)} incl. 21% btw.\nBereken het bedrag excl. btw.` }, { gegeven: 1, tot: 2 })),
      r === "kracht" && kaartStuk({ id: "stap3a.delers", plan: 3, titel: "Stel zelf de tabel op", vraag: "Vul voor elk tarief in door welk getal je deelt, en wat het bedrag excl. btw is.",
        velden: Object.entries(G.tabel3).flatMap(([q, prijs]) => [{ k: "d" + q, label: `Delen door, bij ${q}%`, eenheid: "/", kort: true, antw: 100 + Number(q), fout: (w) => w === (100 + Number(q)) * 100 ? `Het bedrag incl. btw is ${100 + Number(q)}%. Hoe schrijf je dat als kommagetal?` : null }, { k: "x" + q, label: `Bedrag excl. ${q}% btw`, kort: true, antw: exclVan(prijs, Number(q)) }]),
        opmaak: terugTabel,
        oplossing: Object.entries(G.tabel3).map(([q, prijs]) => `${q}%: ${euro(prijs)} / ${Reken.getal(100 + Number(q))} = **${euro(exclVan(prijs, Number(q)))}**`) }),
      (() => { const controle = (o) => ({ ...o, opmaak: (e) => h("div", {}, o.opmaak(e), p("**Controleer jezelf.** Bereken het btw-bedrag op jouw bedrag excl. btw en tel het erbij op. Kom je opnieuw uit op het bedrag incl. btw?")) }), hints = r === "duwtje" ? ["Hoeveel procent is het bedrag incl. btw?", () => terugTabel()] : null;
        return reeksOnderStuk(controle(mk.terug(`stap3a.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinTerug(x.zelf), hints })), x.extra.map((e, i) => controle(mk.terug(`stap3a.extra${i || ""}.${id}`, e, t, { vraag: zinTerug(e), hints }))), "stap3a"); })()].filter(Boolean); }, { volgende: "Verder naar de facturen" })]; } },

  { id: "stap3b", schermen: () => [
    denkScherm("stap3b.denk", { intro: "Koop jij iets, dan krijg je een kasticket. Koopt een winkel iets aan, dan krijgt die een ander document: de factuur.", q: "Welke bedragen verwacht je daarop?", opties: [["een", "Enkel het bedrag incl. btw"], ["twee", "Enkel het bedrag excl. btw"], ["drie", "Het bedrag excl. btw, het btw-bedrag en het bedrag incl. btw"]], juist: "drie", na: "Alle drie. Zo ziet de winkel precies hoeveel btw er betaald is." }),
    { id: "uitleg", soort: "Uitleg", titel: "Uitleg", klaar: altijd, maak: () => [kaart({ titel: "Wat staat er op een factuur?", klas: "uitleg" }, p("Koopt een onderneming iets van een andere onderneming? Dan krijgt de koper een **[[factuur]]**. Daarop staat precies hoeveel btw de koper betaalt."), factuurMetUitleg(G.skatefactuur),
      p("De **[[maatstaf van heffing]]** ken je al uit stap 2: het bedrag waarop de btw berekend wordt.")),
      kaart({ titel: "Zo controleer je een factuur", klas: "uitleg" }, lijst(Inhoud.plannen[4].stappen, "ol"), p(Inhoud.plannen[4].slot))] },
    schermStapel("stap3b", factuurStukken),
    checkStap3()] },
];
