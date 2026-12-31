/* De schermen van stap 1 tot 3. */
"use strict";

/* Stap 1: het eerste eigen voorbeeld, bij het oefenen. Met zinsstarter en overleg. */
const CRITERIA = ["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"];
const eersteVoorbeeld = () => [kaart({ titel: "Kies een onderneming die je zelf kent" }, p("Liefst uit je buurt, en niet uit je gekozen nieuws.\nWat koopt de onderneming aan? Wat doet de onderneming ermee? Waarom wil jij daarvoor betalen?"),
  open({ id: "stap1.eigen0", q: "Jouw voorbeeld", hulp: "… koopt …, … dat, en daarom betaal ik graag meer." })),
  kaart({ titel: "Overleg", klas: "uitleg" }, p("Lees je voorbeeld voor aan iemand. Is iets niet duidelijk? Pas het aan. Is er niemand vrij? Kijk dan zelf na:"), lijst(CRITERIA))];
/* Een eigen voorbeeld bij Test jezelf: zonder starter en zonder overleg. Eerst schrijven, dan zelf nakijken met de drie criteria. Aanpassen mag altijd. */
const critId = (id, i) => `${id}.crit${i}`;
const voorbeeldAf = (id) => !!antwoord(id) && CRITERIA.every((_, i) => S().antw[critId(id, i)]?.v);
function eigenVoorbeeld(id, titel, vraag) {
  const doos = h("div", {}), melding = h("p", { class: "melding", role: "status" }), bezig = () => CRITERIA.some((_, i) => S().antw[critId(id, i)]);
  const veld = open({ id, q: vraag, weetniet: false });
  const toon = () => { const tip = h("div", { role: "status" }), nietAf = () => leeg(tip, CRITERIA.some((_, i) => S().antw[critId(id, i)]?.v === "nee") && p("Pas je voorbeeld hierboven gerust nog aan."));
    leeg(doos, CRITERIA.map((q, i) => opties("crit", q, [["ja", "Ja"], ["nee", "Nog niet"]], S().antw[critId(id, i)]?.v, (v) => { S().antw[critId(id, i)] = { v, stil: true }; nietAf(); meld(doos); })), tip); nietAf(); };
  const knop = h("div", { class: "knoppen" }, maakKnop("knop tweede", () => { if (!antwoord(id)) { melding.textContent = "Schrijf eerst zelf een voorbeeld."; veld.querySelector("textarea").focus(); return; } knop.hidden = true; melding.textContent = ""; toon(); doos.querySelector("input").focus(); }, "Kijk je voorbeeld na"));
  if (KIJK || bezig()) { knop.hidden = true; toon(); }
  return kaart({ titel }, veld, knop, melding, doos);
}

/* Stapcheck van 2a en 2b samen. Vraag 2 is pas juist als het tarief én de prijs kloppen. */
const checkStap2 = () => schermCheck("stap2b", () => [
  { k: "tarieven", versies: [0, 1, 2].map(() => ({ vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN, uitwerking: () => p("De vier btw-tarieven zijn **0%, 6%, 12% en 21%**.") })) },
  { k: "prijs", versies: G.check2.map((x) => ({ vraag: x.vraag, tip: (v) => Reken.fouten.tariefprijs(Reken.leesBedrag(v.t) / 100, Reken.leesBedrag(v.i), x),
    velden: [{ k: "t", label: "Tarief", eenheid: "%", kort: true, antw: x.tarief * 100 }, { k: "i", label: "Je betaalt", kort: true, antw: inclVan(x.prijs, x.tarief) }],
    opmaak: (e) => h("div", { class: "schema" }, h("div", {}, h("span", { class: "links" }, "Tarief ="), e.t), h("div", {}, h("span", { class: "links" }, "Je betaalt"), e.i)),
    uitwerking: () => [p(`Btw-tarief = **${x.tarief}%**`), schema(mk.btw("", x.prijs, x.tarief).oplossing)] })) }],
  (beurt) => beurt.tarieven?.uit === "fout" || (beurt.prijs?.uit === "fout" && Reken.leesBedrag(beurt.prijs.v.t) !== G.check2[S().check.stap2b.versie].tarief * 100) ? ["stap2a", "tarieven"] : ["stap2b", "oefenen"],
  { wijzer: () => S().check.stap2b?.juist.tarieven !== undefined || !!S().check.stap2b?.beurt.tarieven });

/* Stap 2a: de leerling kiest de geschreven uitleg of het filmpje. De tabel met de tarieven staat er altijd onder. */
const UITLEGKEUZE = "stap2a.vorm";
function uitlegOfFilmpje() {
  const doos = h("div", { role: "status" }), lees = () => kaart({ titel: "Wat betekent btw?", klas: "uitleg" }, p("Btw betekent **belasting op de [[toegevoegde waarde]]**."),
    p("Je betaalt btw op bijna alles wat je koopt: een reep chocolade, een smartphone, appels, een fiets, een busticket ..."), p("Dat geld is voor de overheid. Die betaalt er scholen, wegen en ziekenhuizen mee."),
    p("Het gewone tarief is 21%. Voor sommige producten en diensten is het 0%, 6% of 12%. In deze stap leer je welk tarief waarvoor geldt. Daarna leer je de btw berekenen."), p("Waarom heet het een belasting op de toegevoegde waarde? Dat ontdek je in stap 4."));
  const toon = () => { const v = S().antw[UITLEGKEUZE]?.v; leeg(doos, KIJK ? [lees(), filmpje()] : v === "film" ? filmpje() : v === "lees" ? lees() : ""); };
  const kies = kaart({}, opties("vorm", "Wat is btw? Kies hoe je het wilt ontdekken.", [["lees", "Ik lees de uitleg"], ["film", "Ik bekijk het filmpje"]], S().antw[UITLEGKEUZE]?.v, (v) => { S().antw[UITLEGKEUZE] = { v, stil: true }; toon(); meld(kies); }));
  toon();
  return [kies, doos, kaart({ titel: "De vier tarieven" }, tariefTabel())];
}
/* Staat boven de routekeuze van stap 2b. Na een foute startvraag staat het open. */
const procentenOpfrissen = (fout) => h("details", { class: "opfris", "data-mag": "", open: fout || KIJK }, h("summary", {}, "Procenten opfrissen"), p("Zo reken je een procent uit: **bedrag * procent / 100**."), formule([["Voorbeeld: 6% van € 200", "€ 200 * 6 / 100 = **€ 12**"], ["Of", "€ 200 * 0,06 = **€ 12**"]]), oefening(procentOefening()));

/* Een factuur waar enkel het totaal en het tarief op staan: zoek het bedrag en de btw. */
const zoekVelden = (f) => { const x = { totaal: inclVan(f.excl, f.tarief), tarief: f.tarief }; return [
  { k: "excl", label: "Bedrag", kort: true, antw: f.excl, fout: (w) => Reken.fouten.factuurexcl(w, x) }, { k: "btw", label: "Btw", kort: true, antw: btwVan(f.excl, f.tarief), fout: (w) => Reken.fouten.factuurbtw(w, x) }]; };
const zoekOplossing = (f) => { const t = inclVan(f.excl, f.tarief); return [`Bedrag = ${euro(t)} / ${Reken.getal(100 + f.tarief)} = **${euro(f.excl)}**`, `Btw = ${euro(t)} − ${euro(f.excl)} = **${euro(t - f.excl)}**`]; };
const herstelOplossing = (x) => { const b = btwVan(x.excl, x.tarief); return [x.mis, `Btw = ${euro(x.excl)} * ${Reken.getal(x.tarief)} = **${euro(b)}**`, `Te betalen = ${euro(x.excl)} + ${euro(b)} = **${euro(x.excl + b)}**`]; };
/* Wat zag de leerling over het hoofd? */
const herstelFout = (x) => (r) => herstelMis(x).includes("btw") && r?.btw === undefined ? `Reken de btw na. Hoeveel is ${x.tarief}% van ${euro(x.excl)}?` : r?.btw !== undefined ? Reken.fouten.btwbedrag(Reken.leesBedrag(r.btw), x) || (r.incl === undefined && x.fouteBtw ? "De btw verandert. Klopt het bedrag bij Te betalen dan nog?" : null) : null;
/* Stapcheck van 3a en 3b samen. Vraag 1 en 2 gaan over dezelfde factuur. */
const checkStap3 = () => schermCheck("stap3b", () => [
  { k: "bedragen", versies: G.check3.map((f) => ({ vraag: "Vul de ontbrekende bedragen in.", velden: zoekVelden(f), opmaak: (e) => factuur(f, { cel: (k) => e[k] }), uitwerking: () => schema(zoekOplossing(f)) })) },
  { k: "begrippen", versies: G.check3.map((f) => ({ vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f)], opmaak: (e) => e.plaats, uitwerking: () => factuurMetUitleg(f) })) },
  { k: "fout", versies: G.check3fout.map((x) => ({ vraag: "In deze tweede factuur zit een fout. Duid ze aan en verbeter ze.", velden: [{ k: "her", soort: "herstel", factuur: x, fout: herstelFout(x) }], opmaak: (e) => e.her, uitwerking: () => lijst(herstelOplossing(x), "ol") })) }],
  (beurt) => [beurt.bedragen?.uit === "fout" ? "stap3a" : "stap3b", "oefenen"]);

const LES1 = [
  { id: "stap1", schermen: () => [
    denkScherm("stap1.denk", () => ({ q: C().denk1, opties: [["waarde", C().denkwaarde], ["btw", "Omdat er btw op zit"], ["zomaar", "Omdat een onderneming zomaar elke prijs vraagt"]], juist: "waarde", na: "Klanten betalen meer als een onderneming iets toevoegt. Hoe dat heet, lees je op het volgende scherm." })),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", klaar: altijd, maak: () => kaart({ titel: "Waarom betaal je meer?", klas: "uitleg" }, p("De onderneming doet iets waardoor het product meer waard wordt voor jou. " + C().doet), p("Die extra waarde heet de **toegevoegde waarde**."),
      h("h2", {}, "Zo bereken je dat"), p("**Toegevoegde waarde = verkoopprijs − aankoopprijs**"), waardeSom(C().stap1, C().som), h("p", { class: "klein tussenkop" }, `Dit is een vereenvoudigd voorbeeld. We doen alsof ${C().alsof}.`)) },
    schermStart("stap1", G.start1.vraag, [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: G.start1.verkoop - G.start1.aankoop }], `toegevoegde waarde = verkoopprijs − aankoopprijs = ${euro(G.start1.verkoop)} − ${euro(G.start1.aankoop)} = ${euro(G.start1.verkoop - G.start1.aankoop)}`),
    schermOefenen("stap1", () => { const r = R("stap1"), x = C().stap1, n = G.naaister1, o = G.omgekeerd1; return [
      r === "samen" && voorbeelden[1],
      r === "samen" && stuk(mk.waarde("stap1.naaister", n, { titel: "Half ingevuld", vraag: `Een naaister koopt stof voor ${euro(n.aankoop)} en verkoopt een jurk voor ${euro(n.verkoop)}. Vul aan.`, opmaak: (e) => h("div", { class: "somrij" }, h("span", {}, euro(n.verkoop)), "−", e.a, "=", e.w),
        velden: [{ k: "a", label: "Aankoopprijs", kort: true, antw: n.aankoop }, { k: "w", label: "Toegevoegde waarde", kort: true, antw: n.verkoop - n.aankoop, fout: (w) => Reken.fouten.waarde(w, n) }] })),
      r === "kracht" && stuk({ id: "stap1.omgekeerd", plan: 1, titel: "Omgekeerd probleem", vraag: `Een onderneming voegt ${euro(o.waarde)} waarde toe en verkoopt voor ${euro(o.verkoop)}. Voor hoeveel kocht de onderneming aan?`, velden: [{ k: "a", label: "Aankoopprijs", kleur: "groen", antw: o.verkoop - o.waarde }], oplossing: [`Verkoopprijs − aankoopprijs = toegevoegde waarde`, `${euro(o.verkoop)} − aankoopprijs = ${euro(o.waarde)}`, `Aankoopprijs: ${euro(o.verkoop)} − ${euro(o.waarde)} = **${euro(o.verkoop - o.waarde)}**`] }),
      reeksStuk(mk.waarde(`stap1.${productNaam()}`, x, { titel: C().naam, hints: r === "duwtje" ? ["Welke prijs betaalt de onderneming? Welke prijs betaalt de klant?", "Toegevoegde waarde = verkoopprijs − aankoopprijs"] : null }), G.extra1.map((e, i) => mk.waarde(`stap1.extra${i}`, e)), "stap1"),
      { maak: eersteVoorbeeld, klaar: () => !!antwoord("stap1.eigen0") }].filter(Boolean); }),
    schermCheck("stap1", () => [{ k: "som", versies: G.check1.map((x) => ({ vraag: x.vraag, velden: mk.waarde("", x).velden, uitwerking: () => lijst(mk.waarde("", x).oplossing, "ol") })) }], () => ["stap1", "oefenen"], {
      als: "Klaar als de berekening is nagekeken en je je voorbeeld zelf hebt nagekeken.",
      erbij: (snel) => snel ? [eigenVoorbeeld("stap1.eigen0", "Een voorbeeld van toegevoegde waarde", "Kies een onderneming die je zelf kent."), eigenVoorbeeld("stap1.eigen1", "Een tweede voorbeeld van toegevoegde waarde", "Kies een andere onderneming.")]
        : eigenVoorbeeld("stap1.eigen1", "Een tweede voorbeeld van toegevoegde waarde", "Kies een andere onderneming dan bij het oefenen."),
      bijAf: () => voorbeeldAf("stap1.eigen1") && (!S().check.stap1?.snel || voorbeeldAf("stap1.eigen0")) })] },

  { id: "stap2a", schermen: () => [
    denkScherm("stap2a.denk", { q: "Je koopt een brood en een smartphone. Wat heeft het laagste btw-tarief, denk je?", opties: [["brood", "Het brood"], ["smartphone", "De smartphone"], ["gelijk", "Allebei hetzelfde"]], juist: "brood", na: "Het brood. Wat je echt nodig hebt (= basisbehoefte), zoals brood, krijgt vaak een laag tarief." }),
    { id: "btw", soort: "Lees", titel: "Wat is btw?", als: "Klaar als je de uitleg of het filmpje hebt gekozen.", klaar: () => !!S().antw[UITLEGKEUZE]?.v, maak: uitlegOfFilmpje },
    { id: "tarieven", soort: "Oefen", titel: "Vul de mandjes", als: "Klaar als elk product juist ligt.", klaar: () => oefAf("stap2a.mand"), maak: () => [achtereen({ maak: () => kaart({ titel: "Vul de mandjes" }, oefening({ ...opzoekOefening("stap2a.mand", G.mandjes2), bijFout: null }), tariefwijzer()), klaar: () => oefAf("stap2a.mand") },
      () => kaart({ titel: "Wat valt je op?", klas: "uitleg" }, p("Het tarief hangt af van wat je koopt. Zelfs hetzelfde eten kan een ander tarief krijgen: ter plaatse eten of meenemen maakt een verschil.")))] }] },

  { id: "stap2b", schermen: () => [
    denkScherm("stap2b.denk", { intro: "Een winkel wil € 50 ontvangen voor een rugzak, zonder btw. Het tarief is 21%.", q: "Hoeveel betaal jij aan de kassa?", opties: [["minder", "Minder dan € 50"], ["precies", "Precies € 50"], ["meer", "Meer dan € 50"]], juist: "meer", na: "Meer. De btw komt boven op de prijs." }),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, b = btwVan(prijs, t); return [kaart({ klas: "uitleg", titel: "De btw komt boven op de prijs" },
      p(`Een concertticket kost ${euro(prijs)} excl. ${t}% btw.`), blokken(prijs, b, true), schema([`Btw-bedrag = ${euro(prijs)} * ${Reken.getal(t)} = **${euro(b)}**`, `Prijs incl. btw = ${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`]),
      p("**Excl.** = exclusief, zonder btw.\n**Incl.** = inclusief, met btw."), p(`Het bedrag waarop je de btw berekent, heet de **[[maatstaf van heffing]]**. Hier is dat ${euro(prijs)}, de prijs excl. btw.`), p("De prijzen in stap 1 waren zonder btw.", "klein")),
      kaart({ titel: "Wat doet het tarief met de prijs?" }, tariefVergelijker(), p("Dezelfde prijs voor de winkel, maar jij betaalt als klant niet evenveel."))]; } },
    schermStart("stap2b", G.start2.vraag, [{ k: "b", label: "Btw-bedrag", kleur: "rood", antw: btwVan(G.start2.prijs, 6) }], `btw-bedrag = prijs excl. btw * btw-tarief = ${euro(G.start2.prijs)} * 0,06 = ${euro(btwVan(G.start2.prijs, 6))}`, "stap1", procentenOpfrissen),
    schermStapel("stap2b", () => { const r = R("stap2b"), t = C().tarief, x = C().stap2, id = productNaam(), z = G.zoektarief2; return [
      A().label && (() => p(A().label, "klein")),
      r === "samen" && voorbeelden[2],
      r === "kracht" && kaartStuk({ id: "stap2b.zoektarief", plan: 2, algemeen: "Hoeveel btw zit er in de prijs incl. btw?", vraag: `Een product kost ${euro(z.excl)} excl. btw en ${euro(z.incl)} incl. btw. Welk tarief is dit?`, velden: [{ k: "t", label: "Btw-tarief", eenheid: "%", antw: z.tarief * 100 }], oplossing: [`Btw-bedrag = ${euro(z.incl)} − ${euro(z.excl)} = ${euro(z.incl - z.excl)}`, `Btw-tarief = ${euro(z.incl - z.excl)} / ${euro(z.excl)} * 100 = **${z.tarief}%**`] }),
      /* Een volgende oefening komt enkel als de vorige niet meteen juist was. */
      (() => { const hints = r === "duwtje" ? [() => lijst(Inhoud.plannen[2].stappen.slice(1))] : null, alle = [r === "samen" && mk.btw(`stap2b.half.${id}`, x.half, t, { titel: C().naam, vraag: zinPrijs(x.half) }, { gegeven: 1 }),
        mk.btw(`stap2b.zelf.${id}`, x.zelf, t, { ...(r !== "samen" && { titel: C().naam }), vraag: zinPrijs(x.zelf), hints }), ...x.extra.map((e, i) => mk.btw(`stap2b.extra${i}.${id}`, e, t, { vraag: zinPrijs(e), hints }))].filter(Boolean);
        return reeksOnderStuk(alle[0], alle.slice(1), "stap2b"); })(),
      kasticketScherm].filter(Boolean); }),
    checkStap2()] },

  { id: "stap3a", schermen: () => { const a = G.actie3; return [
    denkScherm("stap3a.denk", { intro: "Een winkel heeft een actie: **“Vandaag betalen wij je 21% btw!”**\nJe koopt iets van € 121 incl. btw. Je betaalt dus enkel de prijs zonder btw.", q: "Krijg je dan 21% korting?", opties: [["ja", "Ja, precies 21%"], ["minder", "Nee, minder dan 21%"], ["meer", "Nee, meer dan 21%"]], juist: "minder",
      na: "Minder. Je betaalt € 100 in plaats van € 121. Dat is maar **17,4%** korting." }, "Een winkelactie"),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, incl = inclVan(prijs, t); return kaart({ titel: "Waarom niet gewoon 21% eraf?", klas: "uitleg" }, p(`21% van € 121 is ${euro(btwVan(a.incl, a.tarief))}. Dat is te veel. De 21% werd berekend op de prijs **zonder** btw: € 100.\nDe prijs met btw is dus 121%. Daarom deel je door 1,21.`),
      h("h2", {}, rijk(`Een concertticket kost ${euro(incl)} incl. ${t}% btw`)), p(`De prijs incl. btw is ${100 + t}%. Daarom deel je door ${Reken.getal(100 + t)}.`), formule([["Prijs excl. btw", `${euro(incl)} / ${Reken.getal(100 + t)} = **${euro(prijs)}**`], ["Btw-bedrag", `${euro(incl)} − ${euro(prijs)} = **${euro(incl - prijs)}**`]])); } },
    schermStart("stap3a", G.start3.vraag, [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(G.start3.totaal, G.start3.tarief) }], "prijs excl. btw = prijs incl. btw / (1 + btw-tarief) = € 31,80 / 1,06 = € 30", "stap2b"),
    schermOefenen("stap3a", () => { const r = R("stap3a"), t = C().tarief, x = C().stap3, id = productNaam(), z = G.zwembril3; return [
      r === "samen" && (() => { const k = voorbeelden[3](); k.append(terugTabel()); return k; }),
      r === "samen" && stuk(mk.terug("stap3a.zwembril", z.totaal, 21, { titel: "Half ingevuld", vraag: `Een zwembril kost ${euro(z.totaal)} incl. 21% btw.\nBereken de prijs excl. btw.` }, { gegeven: 1, tot: 2 })),
      r === "kracht" && stuk({ id: "stap3a.delers", plan: 3, titel: "Stel zelf de tabel op", vraag: "Vul voor elk tarief in door welk getal je deelt, en wat de prijs excl. btw is.",
        velden: Object.entries(G.tabel3).flatMap(([q, prijs]) => [{ k: "d" + q, label: `Delen door, bij ${q}%`, eenheid: "/", kort: true, antw: 100 + Number(q), fout: (w) => w === (100 + Number(q)) * 100 ? `De prijs incl. btw is ${100 + Number(q)}%. Hoe schrijf je dat als kommagetal?` : null }, { k: "x" + q, label: `Prijs excl. ${q}% btw`, kort: true, antw: exclVan(prijs, Number(q)) }]),
        opmaak: terugTabel,
        oplossing: Object.entries(G.tabel3).map(([q, prijs]) => `${q}%: ${euro(prijs)} / ${Reken.getal(100 + Number(q))} = **${euro(exclVan(prijs, Number(q)))}**`) }),
      reeksStuk(mk.terug(`stap3a.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinTerug(x.zelf), hints: r === "duwtje" ? ["Hoeveel procent is de prijs mét btw?", () => terugTabel()] : null }), x.extra.map((e, i) => mk.terug(`stap3a.extra${i || ""}.${id}`, e, t, { vraag: zinTerug(e) })), "stap3a")].filter(Boolean); })]; } },

  { id: "stap3b", schermen: () => [
    denkScherm("stap3b.denk", { intro: "Koop jij iets, dan krijg je een kasticket. Koopt een winkel iets aan, dan krijgt die een ander document: de factuur.", q: "Welke bedragen verwacht je daarop?", opties: [["een", "Enkel de prijs met btw"], ["twee", "Enkel de prijs zonder btw"], ["drie", "De prijs zonder btw, de btw en de prijs met btw"]], juist: "drie", na: "Alle drie. Zo ziet de winkel precies hoeveel btw er betaald is." }),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", klaar: altijd, maak: () => kaart({ titel: "Wat is een factuur?", klas: "uitleg" }, p("Koopt een onderneming iets van een andere onderneming, dan krijgt de koper een [[factuur]]. Daarop staat hoeveel btw de koper betaalt."), p("De [[maatstaf van heffing]] is het bedrag waarop de btw berekend wordt. In dit leerpad is dat altijd het bedrag excl. btw."), factuurMetUitleg(G.skatefactuur)) },
    schermStart("stap3b", "Op een factuur staat € 100 en daaronder 21% btw, € 21. Welk bedrag betaalt de koper?", [{ k: "i", label: "De koper betaalt", kleur: "blauw", antw: 12100 }], "bedrag incl. btw = bedrag excl. btw + btw = € 100 + € 21 = € 121", "stap3a"),
    schermOefenen("stap3b", () => { const r = R("stap3b"), f = C().factuur, id = productNaam(), x = G.foutefactuur, b = btwVan(x.excl, x.tarief);
      const opl = [`Bedrag excl. btw en maatstaf van heffing: allebei bij **${euro(f.excl)}**`, `Btw-bedrag: bij **${euro(btwVan(f.excl, f.tarief))}**`, `Bedrag incl. btw: bij **${euro(inclVan(f.excl, f.tarief))}**`];
      const eerste = r === "kracht"
        ? { id: "stap3b.fout", plan: 4, titel: "Er zit een fout in deze factuur", vraag: "Zoek ze en verbeter ze. Vul de juiste bedragen in.", beeld: () => factuur(x), velden: [{ k: "btw", label: "Juist btw-bedrag", kleur: "rood", antw: b, fout: (w) => w === x.tarief * 100 && b !== x.tarief * 100 ? Reken.fouten.btwbedrag(w, x) : null }, { k: "incl", label: "Juist te betalen", kleur: "blauw", antw: x.excl + b }], oplossing: [`Maatstaf van heffing: ${euro(x.excl)}`, `Btw: 21% van ${euro(x.excl)} = **${euro(b)}**`, `Te betalen: ${euro(x.excl)} + ${euro(b)} = **${euro(x.excl + b)}**`] }
        : { id: `stap3b.plaats.${id}.${r}`, plan: 4, titel: "De factuur van jouw context", q: "Zet de vier begrippen op de factuur", vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f), ...(r === "duwtje" ? [{ k: "klopt", soort: "keuze", label: "Reken de btw na. Klopt ze?", opties: ["Ja", "Nee"], antw: "Ja" }] : [])], opmaak: (e) => h("div", {}, e.plaats, e.klopt),
          oplossing: [...opl, ...(r === "duwtje" ? [`De btw klopt: ${f.tarief}% van ${euro(f.excl)} is ${euro(btwVan(f.excl, f.tarief))}`] : [])] };
      return [reeksStuk(eerste, G.extra4.map((e, i) => mk.factuur(`stap3b.extra${i}`, e)), "stap3b"),
        r === "kracht" && openStuk({ id: "stap3b.uitleg", q: "Wat ging er mis bij die foute factuur?", model: "De btw werd berekend op € 121 in plaats van op € 100. Juist: € 21 en € 121." }),
        { maak: () => h("div", {}, r === "kracht" && factuur(f), open({ id: "stap3b.waarom21", q: C().vraag21, model: C().waarom21 })), klaar: openKlaar("stap3b.waarom21", true) }].filter(Boolean); }),
    checkStap3()] },
];
