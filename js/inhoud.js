/* Alle teksten en bedragen van het leerpad, per context. Bron: leerpad.md.
   Bedragen in eurocent. Afgeleide bedragen (btw, totaal, ...) rekent de app zelf uit.
   **vet** en [[vakwoord]] of [[vakwoord|zoals het in de zin staat]] zijn opmaak. */
(function (wortel, maak) {
  const m = maak();
  if (typeof module === "object" && module.exports) module.exports = m;
  else wortel.Inhoud = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const contexten = {
    frietjes: {
      naam: "Frietjes", tarief: 6, product: "Afhaalfrietjes",
      beeld: { tussen: "→", vakken: [{ boven: "nu", groot: "6% btw" }, { boven: "plan", groot: "12% btw", plan: true }] },
      denk1: "De frituur koopt voor € 20 voorgesneden frieten. Ze verkoopt ze gebakken voor € 50. Waarom wil jij meer betalen dan € 20?",
      doet: "De frituur koopt voorgesneden frieten, bakt ze krokant en schept ze in een zakje, zodat jij ze meteen warm kunt meenemen.", som: ["de voorgesneden frieten", "de frietjes"],
      stap1: { verkoop: 5000, aankoop: 2000, was: "waren de voorgesneden frieten", vraag: "Een frituur koopt voorgesneden frieten voor € 20 en verkoopt de frietjes voor een totaal van € 50. Bereken de toegevoegde waarde." },
      opzoeken: [["Frieten afhalen", 6, "Frieten of pizza om mee te nemen"], ["Frieten eten in de zaak, met bediening", 12, "Eten op restaurant of in de frituur, met bediening"], ["Cola bij je maaltijd ter plaatse", 21, "Cola of ander drankje bij je maaltijd ter plaatse"], ["Krant", 0, "Krant"]],
      wat2: "Een bestelling frietjes kost",
      stap2: { voorbeeld: 5000, half: 4000, zelf: 3000, extra: [7000, 8000] },
      stap3: { zelf: 6360, extra: 9540 },
      factuur: { verkoper: "Frietfabriek", koper: "Frituur", lijn: "Voorgesneden frieten", excl: 2000, tarief: 6 },
      keten: [{ naam: "Aardappel\u00adboer", tarief: 6, verkoop: 1000 }, { naam: "Frietfabriek", tarief: 6, verkoop: 2000 }, { naam: "Frituur", tarief: 6, verkoop: 5000 }],
      ketenTitel: "Frietjes",
      extra5: { vraag: "Klopt de regel uit het sneakervoorbeeld ook hier? (De regel: tarief maal toegevoegde waarde is het bedrag dat naar de overheid gaat.)", model: "Ja, want elke schakel heeft hetzelfde tarief." },
      onderneming: "de frituur",
      model6: (b) => [`De frituur betaalt ${b.betaald} btw bij de aankoop. Die mag ze aftrekken. Van haar klanten ontvangt ze ${b.ontvangen} btw. Daarvan stort ze ${b.door} door. Haar btw-potje is dan leeg, dus btw is voor haar geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de frietjes niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { nu: 5300, straks: 5600, zelfdeExcl: 4732, was: 5000 },
    },
    hotel: {
      naam: "Hotel", tarief: 12, product: "Hotelovernachting",
      beeld: { tussen: "→", vakken: [{ boven: "vroeger", groot: "6% btw" }, { boven: "sinds 1 maart 2026", groot: "12% btw" }] },
      denk1: "Een hotel huurt voor € 40 lakens, handdoeken en badjassen. Een gast betaalt € 100 voor een nacht. Waarom wil die gast meer betalen dan € 40?",
      doet: "Het hotel richt de kamers in, huurt lakens, handdoeken en badjassen en maakt je kamer klaar, zodat jij een andere plaats kunt bezoeken.", som: ["het linnen", "de overnachting"],
      stap1: { verkoop: 10000, aankoop: 4000, was: "was het gehuurde linnen", vraag: "Een hotel huurt lakens, handdoeken en badjassen voor € 40 en verkoopt 1 nacht voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Hotelovernachting", 12, "Hotelovernachting"], ["Diner in het hotelrestaurant", 12, "Eten op restaurant of in de frituur, met bediening"], ["Koffer kopen voor je reis", 21, "Koffer"], ["Krant", 0, "Krant"]],
      wat2: "Een overnachting kost",
      stap2: { voorbeeld: 10000, half: 20000, zelf: 15000, extra: [9000, 25000] },
      stap3: { zelf: 8960, extra: 13440 },
      factuur: { verkoper: "Linnenverhuurder", koper: "Hotel", lijn: "Huur van linnen", excl: 4000, tarief: 21 },
      keten: [{ naam: "Linnen\u00adfabrikant", tarief: 21, verkoop: 2000 }, { naam: "Linnen\u00adverhuurder", tarief: 21, verkoop: 4000 }, { naam: "Hotel", tarief: 12, verkoop: 10000 }],
      ketenTitel: "Hotel: 1 nacht",
      extra5: { vraag: "De laatste schakel stort minder door dan haar tarief maal haar toegevoegde waarde. Hoe komt dat?", model: "Ze betaalde 21% op haar aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van linnen, geen overnachting.",
      onderneming: "het hotel",
      model6: (b) => [`Het hotel betaalt ${b.betaald} btw bij de aankoop. Die mag het aftrekken. Van zijn klanten ontvangt het ${b.ontvangen} btw. Daarvan stort het ${b.door} door. Het btw-potje is dan leeg, dus btw is voor het hotel geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de overnachting niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { nu: 10600, straks: 11200, zelfdeExcl: 9464, was: 10000, noot: "vóór 1 maart 2026" },
    },
    pukkelpop: {
      naam: "Pukkelpop", tarief: 6, product: "Festivalticket",
      beeld: { tussen: "of", vakken: [{ boven: "dagticket", prijs: 13400, onder: "met 6% btw" }, { boven: "dagticket", prijs: 14200, onder: "met 12% btw" }] },
      denk1: "Een festival huurt een geluidsinstallatie. Dat kost € 20 per bezoeker. Een ticket kost € 100. Waarom wil jij meer betalen dan € 20?",
      doet: "Het festival huurt een geluidsinstallatie, boekt de artiesten, bouwt een podium en voorziet sanitair en EHBO, zodat jij kunt genieten van je favoriete artiesten.", som: ["de geluidsinstallatie", "het ticket"],
      stap1: { verkoop: 10000, aankoop: 2000, was: "was de gehuurde geluidsinstallatie", vraag: "Een festival huurt een geluidsinstallatie voor € 20 per bezoeker en verkoopt 1 ticket voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Festivalticket", 6, "Ticket voor een concert, festival of bioscoop"], ["Losse festivalcamping", 12, "Camping"], ["Festival-T-shirt", 21, "Kleding"], ["Krant", 0, "Krant"]],
      wat2: "Een festivalticket kost",
      stap2: { voorbeeld: 10000, half: 11000, zelf: 12000, extra: [13000, 14000] },
      stap3: { zelf: 7420, extra: 15900 },
      factuur: { verkoper: "Verhuurder van geluidsinstallaties", koper: "Festivalorganisator", lijn: "Huur van een geluidsinstallatie", excl: 2000, tarief: 21 },
      keten: [{ naam: "Luidspreker\u00adfabrikant", tarief: 21, verkoop: 1000 }, { naam: "Verhuurder geluid", tarief: 21, verkoop: 2000 }, { naam: "Festival\u00adorganisator", tarief: 6, verkoop: 10000 }],
      ketenTitel: "Pukkelpop: 1 ticket",
      extra5: { vraag: "De laatste schakel stort minder door dan haar tarief maal haar toegevoegde waarde. Hoe komt dat?", model: "Ze betaalde 21% op haar aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van een geluidsinstallatie, geen ticket.",
      onderneming: "de festivalorganisator",
      model6: (b) => [`De festivalorganisator betaalt ${b.betaald} btw bij de aankoop. Die mag ze aftrekken. Van haar klanten ontvangt ze ${b.ontvangen} btw. Daarvan stort ze ${b.door} door. Haar btw-potje is dan leeg, dus btw is voor haar geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt het ticket niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { echt: [{ incl: 13400, tarief: 6, excl: 12642 }, { incl: 14200, tarief: 12, excl: 12679 }] },
    },
  };

  const sneakers = [{ naam: "Materiaal\u00admaker", tarief: 21, verkoop: 2000 }, { naam: "Sneaker\u00adfabrikant", tarief: 21, verkoop: 5000 }, { naam: "Schoen\u00adwinkel", tarief: 21, verkoop: 10000 }];

  const routes = {
    samen: { naam: "Samen op weg", wie: "Dit is nieuw voor mij", wat: "Een uitgewerkt voorbeeld, daarna een half ingevulde oefening, daarna zelf" },
    duwtje: { naam: "Met een duwtje", wie: "Ik snap het ongeveer", wat: "Meteen oefenen, met hints die je zelf openklikt" },
    kracht: { naam: "Op eigen kracht", wie: "Ik wil het zelf uitzoeken", wat: "Een probleem zonder stappenplan, met een extra denkvraag" },
  };

  /* Bijlage C */
  const plannen = {
    1: { titel: "Toegevoegde waarde", vraag: "Wat betaalt de klant, en wat betaalde de onderneming zelf?", stappen: ["Zoek wat de klant betaalt: de verkoopprijs.", "Zoek wat de onderneming zelf betaalde: de aankoopprijs.", "Verkoopprijs − aankoopprijs."] },
    2: { titel: "Btw berekenen", vraag: "Welke prijs is hier 100%?", stappen: ["De prijs zonder btw is 100%.", "Deel door 100. Dat is 1%.", "Doe maal het tarief (6, 12 of 21). Dat is de btw.", "Tel de btw op bij de prijs zonder btw."] },
    3: { titel: "Terugrekenen", vraag: "Hoeveel procent is de prijs mét btw?", stappen: ["De prijs met btw is 106%, 112% of 121%.", "Deel door 106, 112 of 121. Dat is 1%.", "Doe maal 100. Dat is de prijs zonder btw."] },
    4: { titel: "Factuur", vraag: "Op welk bedrag is de btw berekend?", stappen: ["Zoek het bedrag zonder btw. Dat is ook de maatstaf van heffing.", "Zoek het tarief (%) en het btw-bedrag (€).", "Tel op. Dat is het bedrag met btw."] },
    5: { titel: "Doorstorten", vraag: "Van wie ontvangt deze onderneming btw? Aan wie betaalt ze btw?", stappen: ["Welke btw kreeg de onderneming van haar klant?", "Welke btw betaalde ze aan haar leverancier?", "Ontvangen btw − betaalde btw."] },
    6: { titel: "Kassa", vraag: "Welk deel van dit bedrag is btw?", stappen: ["Elk bedrag splits je: zonder btw naar het eigen geld, btw naar het potje.", "Aankoop: haal af. Verkoop: tel op.", "Stort het potje door. Wat blijft over?"] },
  };

  /* Bijlage B */
  const woorden = {
    "aftrekken": ["De btw die je betaalde, van de ontvangen btw afhalen", "€ 15 ontvangen, € 6 betaald: je stort € 9 door"],
    "bedrijfskolom": ["Alle ondernemingen na elkaar, van grondstof tot klant", "Aardappelboer, frietfabriek, frituur"],
    "btw": ["Belasting op de toegevoegde waarde", null],
    "consument": ["Wie iets koopt om het zelf te gebruiken", "Jij, als je frietjes koopt"],
    "doorstorten": ["Geld dat je kreeg, doorgeven aan de overheid", "De winkel geeft de btw door"],
    "drager van de btw": ["Wie de btw echt betaalt en niet terugkrijgt", "De consument"],
    "exclusief btw": ["Zonder btw", "€ 100"],
    "inclusief btw": ["Met btw", "€ 121"],
    "factuur": ["Document met wat er verkocht is, de prijs en de btw", "De frietfabriek geeft er een aan de frituur"],
    "indirecte belasting": ["Belasting die je via iemand anders betaalt", "Btw, via de winkel"],
    "maatstaf van heffing": ["Het bedrag waarop je de btw berekent", "21% van € 100"],
    "toegevoegde waarde": ["Verkoopprijs min aankoopprijs, zonder btw", "€ 50 − € 20 = € 30"],
  };

  const niveaus = [
    ["Gevorderd", "Zoals In ontwikkeling, en je bewijst het met bedragen uit je eigen kassa, legt uit waarom het niet voor iedereen hetzelfde is, en kunt een extra vraag beantwoorden."],
    ["In ontwikkeling", "Je zegt juist voor wie btw een kost is, en legt uit wat er gebeurt met de btw die de onderneming betaalt én met de btw die ze ontvangt."],
    ["Starter", "Je zegt juist voor wie btw een kost is, en voor wie niet."],
  ];

  /* Hier let je op bij je uitleg in stap 6 */
  const controle = [
    "Ik zei wat er gebeurt met de btw die de onderneming **betaalt**.",
    "Ik zei wat er gebeurt met de btw die de onderneming **ontvangt**.",
    "Ik zei waarom dat bij de **consument** anders is.",
    "Ik gebruikte minstens één bedrag uit mijn eigen voorbeeld.",
  ];

  const quizniveaus = [
    ["Gevorderd", "vraag 10 en 11", "je volgt het geld in de kassa en bewijst met bedragen voor wie btw een kost is."],
    ["In ontwikkeling", "vraag 7 tot 9", "je rekent terug, berekent wat de winkel doorstort en legt uit hoe ze waarde toevoegt."],
    ["Starter", "vraag 1 tot 6", "je kent de tarieven, berekent btw, leest een factuur en weet voor wie btw een kost is."],
  ];

  const doelen = [
    { kan: ["2 voorbeelden geven van toegevoegde waarde", "de toegevoegde waarde berekenen"], zodat: "zodat je snapt waarom iets meer kost dan de grondstoffen" },
    { kan: ["de 4 btw-tarieven benoemen", "de btw-tarieven opzoeken van goederen en diensten", "de btw berekenen", "terugrekenen van een prijs met btw naar een prijs zonder btw"], zodat: "zodat je elk kasticket kunt narekenen" },
    { kan: ["op een factuur de verschillende bedragen uitleggen"], zodat: "zodat je straks zelf facturen kunt verwerken" },
    { kan: ["berekenen hoeveel btw een onderneming doorstort", "uitleggen voor wie btw een kost is, en voor wie niet"], zodat: "zodat je weet wie de impact draagt van btw-wijzigingen" },
  ];

  const tarieven = [
    [0, "Enkele uitzonderingen", "Kranten en nieuwsweekbladen"],
    [6, "Vooral basisproducten", "Voeding, boeken, afhaalmaaltijden, concerttickets"],
    [12, "Een kleine tussengroep", "Eten op restaurant, hotel, camping"],
    [21, "Al de rest", "Kleding, smartphones, meubels"],
  ];

  /* Gemeenschappelijke oefeningen */
  const samen = {
    start1: { vraag: "Een kapper koopt shampoo voor € 5 en vraagt € 30 voor een wasbeurt met knipbeurt. Hoeveel waarde voegt de kapper toe?", verkoop: 3000, aankoop: 500 },
    bakker1: { verkoop: 6000, aankoop: 1500 },
    naaister1: { verkoop: 9000, aankoop: 3000, was: "was de stof" },
    omgekeerd1: { verkoop: 12000, waarde: 7000 },
    check1: [
      { vraag: "Een schrijnwerker koopt hout voor € 80 en verkoopt een tafel voor € 200. Bereken de toegevoegde waarde.", verkoop: 20000, aankoop: 8000, was: "was het hout" },
      { vraag: "Een bloemist koopt bloemen voor € 25 en verkoopt de boeketten voor € 70. Bereken de toegevoegde waarde.", verkoop: 7000, aankoop: 2500, was: "waren de bloemen" }],
    extra1: [
      { vraag: "Een pizzeria koopt ingrediënten voor € 30 en verkoopt de pizza’s voor € 80. Bereken de toegevoegde waarde.", verkoop: 8000, aankoop: 3000, was: "waren de ingrediënten" },
      { vraag: "Een juwelier koopt zilver voor € 60 en verkoopt ringen voor € 150. Bereken de toegevoegde waarde.", verkoop: 15000, aankoop: 6000, was: "was het zilver" }],
    start2: { vraag: "Hoeveel is 6% van € 200?", prijs: 20000, tarief: 6 },
    regel3: { prijs: 30000, tarief: 21 },
    sneakers2: { vraag: "Sneakers kosten € 60 excl. 21% btw. Bereken de btw en de prijs incl. btw.", prijs: 6000, tarief: 21, wat: "de prijs van de sneakers" },
    check2: [
      { vraag: "Een boek kost € 20 excl. 6% btw. Hoeveel betaal je?", prijs: 2000, tarief: 6, wat: "het boek" },
      { vraag: "Een rugzak kost € 80 excl. 21% btw. Hoeveel betaal je?", prijs: 8000, tarief: 21, wat: "de rugzak" }],
    zwembril3: { totaal: 2420, tarief: 21 },
    check3: [
      { vraag: "Een pet kost € 48,40 incl. 21% btw. Wat is de prijs excl. btw?", totaal: 4840, tarief: 21 },
      { vraag: "Een jas kost € 145,20 incl. 21% btw. Wat is de prijs excl. btw?", totaal: 14520, tarief: 21 }],
    sneakerfactuur: { verkoper: "Sneakerfabrikant", koper: "Schoenwinkel", lijn: "1 paar sneakers", excl: 5000, tarief: 21 },
    foutefactuur: { excl: 10000, tarief: 21, fouteBtw: 2541, foutTotaal: 12541 },
    check4: [
      { verkoper: "Meubelfabriek", koper: "Meubelwinkel", lijn: "Meubels", excl: 15000, tarief: 21 },
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "Boeken", excl: 30000, tarief: 6 }],
    extra4: [
      { verkoper: "Bakkerij", koper: "Hotel", lijn: "Brood", excl: 20000, tarief: 6 },
      { verkoper: "Lampenfabriek", koper: "Winkel", lijn: "Lampen", excl: 40000, tarief: 21 }],
    start5: { vraag: "Een winkel ontvangt € 30 btw van haar klanten en betaalde € 12 btw aan haar leverancier. Hoeveel btw stort ze door?", ontvangen: 3000, betaald: 1200 },
    check5: [
      { vraag: "Een bakker betaalt € 6 btw bij de aankoop en ontvangt € 15 btw van klanten.", door: "Hoeveel stort de bakker door?", droeg: "Wie droeg de € 15?", ontvangen: 1500, betaald: 600, wie: "de bakker" },
      { vraag: "Een kledingwinkel betaalt € 12,60 btw bij de aankoop en ontvangt € 21 btw van klanten.", door: "Hoeveel stort ze door?", droeg: "Wie droeg de € 21?", ontvangen: 2100, betaald: 1260, wie: "de kledingwinkel" }],
    extra5: [
      { vraag: "Een kapsalon betaalt € 8 btw en ontvangt € 20 btw. Hoeveel stort ze door?", ontvangen: 2000, betaald: 800, wie: "de kapsalon" },
      { vraag: "Een speelgoedwinkel betaalt € 25 btw en ontvangt € 60 btw. Hoeveel stort ze door?", ontvangen: 6000, betaald: 2500, wie: "de speelgoedwinkel" }],
    start6: { vraag: "Een onderneming verkoopt iets voor € 100 + € 21 btw. Ze kocht er niets voor aan. Hoeveel van die € 121 is echt van de onderneming?", antwoord: 10000 },
    kassastart: { voorbeeld: 20000, eigen: 10000 },
    lamp: { prijs: 7000, tarief: 21 },
    fris2: { verkoop: 10000, aankoop: 4500, jas: 5000 },
    fris3: { totaal: 6050, factuur: [8000, 1680, 9680] },
    fiets: { aankoop: 20000, verkoop: 30000, tarief: 21, helm: 3630, kassa: 50000 },
    week: { sleutelhanger: 1210, betaald: 1000, ontvangen: 2500 },
  };

  return { contexten, sneakers, routes, plannen, woorden, niveaus, controle, quizniveaus, doelen, tarieven, samen };
});
