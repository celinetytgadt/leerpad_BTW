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
    hotel: {
      naam: "Hotel", tarief: 12, product: "Hotelovernachting",
      denkwaarde: "Omdat het hotel er iets van maakt: een kamer die klaar is",
      beeld: { tussen: "→", vakken: [{ boven: "vroeger", groot: "6% btw" }, { boven: "sinds 1 maart 2026", groot: "12% btw" }] },
      denk1: "Een hotel huurt voor € 40 lakens, handdoeken en badjassen. Een gast betaalt € 100 voor een nacht. Waarom wil die gast meer betalen dan € 40?",
      doet: "Het hotel richt de kamers in, huurt lakens, handdoeken en badjassen en maakt je kamer klaar, zodat jij een andere plaats kunt bezoeken.", som: ["het linnen", "de overnachting"],
      stap1: { verkoop: 10000, aankoop: 4000, was: "was het gehuurde linnen", vraag: "Een hotel huurt lakens, handdoeken en badjassen voor € 40 en verkoopt 1 nacht voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Hotelovernachting", 12, "Hotelovernachting"], ["Diner in het hotelrestaurant", 12, "Eten op restaurant of in de frituur, met bediening"], ["Koffer kopen voor je reis", 21, "Koffer"], ["Pizza om mee te nemen naar je kamer", 6, "Frieten of pizza om mee te nemen"], ["Krant", 0, "Krant"]],
      wat2: "Een overnachting kost",
      stap2: { voorbeeld: 10000, half: 20000, zelf: 15000, extra: [9000, 25000] },
      stap3: { zelf: 8960, extra: [13440, 22400] },
      factuur: { verkoper: "Linnenverhuurder", koper: "Hotel", lijn: "Huur van linnen", excl: 4000, tarief: 21 },
      keten: [{ naam: "Linnen\u00adfabri\u00adkant", wie: "de linnenfabrikant", tarief: 21, verkoop: 2000 }, { naam: "Linnen\u00adver\u00adhuur\u00adder", wie: "de linnenverhuurder", tarief: 21, verkoop: 4000 }, { naam: "Hotel", wie: "het hotel", tarief: 12, verkoop: 10000 }],
      kassa: { koop: "Huur linnen", verkoop: "Verkoop overnach\u00adting", doet: ["huurt linnen", "verkoopt een overnachting"] },
      ketenTitel: "Hotel: 1 nacht",
      extra5: { vraag: "De laatste schakel stort minder door dan haar tarief maal haar toegevoegde waarde. Hoe komt dat?", model: "Ze betaalde 21% op haar aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      vraag21: "Waarom staat er 21% op de factuur van de linnenverhuurder, terwijl de klant van het hotel een ander tarief betaalt?",
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van linnen, geen overnachting.",
      onderneming: "het hotel",
      model6: (b) => [`Het hotel betaalt ${b.betaald} btw bij de aankoop. Die mag het aftrekken. Van zijn klanten ontvangt het ${b.ontvangen} btw. Daarvan stort het ${b.door} door. Er blijft geen btw over in de kassa, dus btw is voor het hotel geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de overnachting niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 6, naar: 12, nu: 10600, straks: 11200, zelfdeExcl: 9464, was: 10000, noot: "vóór 1 maart 2026" },
    },
    pukkelpop: {
      naam: "Pukkelpop", tarief: 6, product: "Festivalticket",
      denkwaarde: "Omdat het festival er iets van maakt: artiesten, een podium en sfeer",
      beeld: { tussen: "of", vakken: [{ boven: "dagticket", prijs: 13400, onder: "met 6% btw" }, { boven: "dagticket", prijs: 14200, onder: "met 12% btw" }] },
      denk1: "Een festival huurt een geluidsinstallatie. Dat kost € 20 per bezoeker. Een ticket kost € 100. Waarom wil jij meer betalen dan € 20?",
      doet: "Het festival huurt een geluidsinstallatie, boekt de artiesten, bouwt een podium en voorziet sanitair en EHBO, zodat jij kunt genieten van je favoriete artiesten.", som: ["de geluidsinstallatie", "het ticket"],
      stap1: { verkoop: 10000, aankoop: 2000, was: "was de gehuurde geluidsinstallatie", vraag: "Een festival huurt een geluidsinstallatie voor € 20 per bezoeker en verkoopt 1 ticket voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Festivalticket", 6, "Ticket voor een concert, festival of bioscoop"], ["Losse festivalcamping", 12, "Camping"], ["Hamburger in een restaurant", 12, "Eten op restaurant of in de frituur, met bediening"], ["Hamburger van een foodtruck", 6, "Frieten of pizza om mee te nemen"]],
      wat2: "Een festivalticket kost",
      stap2: { voorbeeld: 10000, half: 11000, zelf: 12000, extra: [13000, 14000] },
      stap3: { zelf: 7420, extra: [15900, 21200] },
      factuur: { verkoper: "Verhuurder van geluidsinstallaties", koper: "Festivalorganisator", lijn: "Huur van een geluidsinstallatie", excl: 2000, tarief: 21 },
      keten: [{ naam: "Luid\u00adspreker\u00adfabri\u00adkant", wie: "de luidsprekerfabrikant", tarief: 21, verkoop: 1000 }, { naam: "Ver\u00adhuur\u00adder geluid", wie: "de verhuurder geluid", tarief: 21, verkoop: 2000 }, { naam: "Festival\u00adorgani\u00adsator", wie: "de festivalorganisator", tarief: 6, verkoop: 10000 }],
      kassa: { koop: "Huur geluids\u00adinstal\u00adlatie", verkoop: "Verkoop ticket", doet: ["huurt een geluidsinstallatie", "verkoopt een festivalticket"] },
      ketenTitel: "Pukkelpop: 1 ticket",
      extra5: { vraag: "De laatste schakel stort minder door dan haar tarief maal haar toegevoegde waarde. Hoe komt dat?", model: "Ze betaalde 21% op haar aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      vraag21: "Waarom staat er 21% op de factuur van de verhuurder van geluidsinstallaties, terwijl de klant van het festival een ander tarief betaalt?",
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van een geluidsinstallatie, geen ticket.",
      onderneming: "de festivalorganisator",
      model6: (b) => [`De festivalorganisator betaalt ${b.betaald} btw bij de aankoop. Die mag ze aftrekken. Van haar klanten ontvangt ze ${b.ontvangen} btw. Daarvan stort ze ${b.door} door. Er blijft geen btw over in de kassa, dus btw is voor haar geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt het ticket niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 6, naar: 12, echt: [{ incl: 13400, tarief: 6, excl: 12642 }, { incl: 14200, tarief: 12, excl: 12679 }] },
    },
    game: {
      naam: "Game", tarief: 21, product: "Game",
      denkwaarde: "Omdat de winkel er iets voor doet: de game ligt klaar en je krijgt advies",
      beeld: { tussen: "→", vakken: [{ boven: "nu", groot: "21% btw" }, { boven: "voorstel", groot: "22% btw", plan: true }] },
      denk1: "Een gamewinkel koopt een game voor € 40. Jij betaalt er € 60 voor. Waarom wil jij meer betalen dan € 40?",
      doet: "De gamewinkel koopt games in, zet ze klaar in de winkel, geeft advies en helpt bij problemen, zodat jij meteen kunt spelen.", som: ["de game", "de game"],
      stap1: { verkoop: 6000, aankoop: 4000, was: "was de game", vraag: "Een gamewinkel koopt een game voor € 40 en verkoopt die voor € 60. Bereken de toegevoegde waarde." },
      opzoeken: [["Game", 21, "Game"], ["Pizza om mee te nemen voor je game-avond", 6, "Frieten of pizza om mee te nemen"], ["Smartphone om op te gamen", 21, "Smartphone"], ["Ticket voor een film over een game", 6, "Ticket voor een concert, festival of bioscoop"], ["Eten op restaurant", 12, "Eten op restaurant of in de frituur, met bediening"]],
      wat2: "Een game kost",
      stap2: { voorbeeld: 3000, half: 5000, zelf: 4000, extra: [7000, 2000] },
      stap3: { zelf: 7260, extra: [9680, 3630] },
      factuur: { verkoper: "Groothandel in games", koper: "Gamewinkel", lijn: "1 game", excl: 4000, tarief: 21 },
      keten: [{ naam: "Game\u00adstudio", wie: "de gamestudio", tarief: 21, verkoop: 3000 }, { naam: "Groot\u00adhandel", wie: "de groothandel", tarief: 21, verkoop: 4000 }, { naam: "Game\u00adwinkel", wie: "de gamewinkel", tarief: 21, verkoop: 6000 }],
      kassa: { koop: "Aankoop game", verkoop: "Verkoop game", doet: ["koopt een game", "verkoopt een game"] },
      ketenTitel: "Game: 1 stuk",
      extra5: { vraag: "Elke schakel stort hier precies 21% van de eigen toegevoegde waarde door. Hoe komt dat?", model: "Elke schakel koopt en verkoopt aan hetzelfde tarief, 21%. Zijn de tarieven verschillend, dan klopt dat niet meer per schakel." },
      vraag21: "Op de factuur van de groothandel staat 21%. Jij betaalt ook 21% als je de game koopt. Is dat toeval?",
      waarom21: "Nee. Het tarief hangt af van wat er verkocht wordt. Hier is dat twee keer een game.",
      onderneming: "de gamewinkel",
      model6: (b) => [`De gamewinkel betaalt ${b.betaald} btw bij de aankoop. Die mag de winkel aftrekken. Van de klanten ontvangt de winkel ${b.ontvangen} btw. Daarvan stort de winkel ${b.door} door. Er blijft geen btw over in de kassa, dus btw is voor de gamewinkel geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de game niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 21, naar: 22, nu: 7260, straks: 7320, zelfdeExcl: 5951, was: 6000, noot: "de prijs van nu" },
    },
  };

  /* Het voorbeeld voor iedereen in stap 5. De houthakker betaalt niets voor het hout. */
  const skateboard = [{ naam: "Hout\u00adhakker", wie: "de houthakker", tarief: 21, verkoop: 2000 }, { naam: "Fabri\u00adkant", wie: "de fabrikant", tarief: 21, verkoop: 5000 }, { naam: "Winkel", wie: "de winkel", tarief: 21, verkoop: 10000 }];
  const skateverhaal = {
    intro: "We volgen het pad van een skateboard: van het hout in een bos tot jij het in de winkel koopt.",
    schakels: ["**De houthakker** heeft een bos vol hout. De houthakker betaalt niets voor dat hout.", "**De fabrikant** koopt het hout van de houthakker voor € 20 excl. btw en maakt er een skateboard van.", "**De winkel** koopt het skateboard van de fabrikant voor € 50 excl. btw en verkoopt het aan consumenten zoals jij.", "**Jij** koopt het skateboard van de winkel voor € 100 excl. btw."],
    tarief: "Het btw-tarief is 21%. We doen alsof dit de enige aankopen zijn.",
  };

  const routes = {
    samen: { naam: "Samen op weg", wie: "Ik wil hier nog meer uitleg over", wat: "Een uitgewerkt voorbeeld, daarna een half ingevulde oefening, daarna zelf" },
    duwtje: { naam: "Met een duwtje", wie: "Ik snap het ongeveer", wat: "Meteen oefenen, met hints die je zelf openklikt" },
    kracht: { naam: "Op eigen kracht", wie: "Ik wil het zelf uitzoeken", wat: "Een probleem zonder stappenplan, met een extra denkvraag" },
  };

  /* Bijlage C */
  const plannen = {
    1: { titel: "Toegevoegde waarde", goed: "Je haalde de aankoopprijs af van de verkoopprijs.", vraag: "Wat betaalt de klant, en wat betaalde de onderneming zelf?", stappen: ["Zoek wat de klant betaalt: de verkoopprijs.", "Zoek wat de onderneming zelf betaalde: de aankoopprijs.", "Verkoopprijs − aankoopprijs."] },
    2: { titel: "Btw berekenen", goed: "Je telde de btw boven op de prijs.", vraag: "Welke prijs is hier 100%?", stappen: ["Zoek de prijs excl. btw.", "Btw-bedrag = prijs excl. btw × btw-tarief ÷ 100.", "Prijs incl. btw = prijs excl. btw + btw-bedrag."] },
    3: { titel: "Terugrekenen", goed: "Je haalde de btw weer uit de prijs.", vraag: "Hoeveel procent is de prijs mét btw?", stappen: ["Zoek de prijs incl. btw.", "Prijs excl. btw = prijs incl. btw ÷ (100 + btw-tarief) × 100.", "Btw-bedrag = prijs incl. btw − prijs excl. btw."] },
    4: { titel: "Factuur", goed: "Je weet welk bedrag waar hoort op een factuur.", vraag: "Op welk bedrag is de btw berekend?", stappen: ["Zoek het bedrag zonder btw. Dat is ook de maatstaf van heffing.", "Zoek het tarief (%) en het btw-bedrag (€).", "Tel op. Dat is het bedrag met btw."] },
    5: { titel: "Doorstorten", goed: "Je haalde de betaalde btw af van de ontvangen btw.", vraag: "Van wie ontvangt deze onderneming btw? Aan wie betaalt deze onderneming btw?", stappen: ["Welke btw kreeg de onderneming van de klant?", "Welke btw betaalde de onderneming aan de leverancier?", "Ontvangen btw − betaalde btw."] },
    6: { titel: "Kassa", goed: "Je volgde het geld in en uit de kassa.", vraag: "Welk deel van dit bedrag is btw?", stappen: ["Aankoop: haal het bedrag incl. btw af van het saldo.", "Verkoop: tel het bedrag incl. btw op bij het saldo.", "Btw naar overheid: haal ontvangen btw − betaalde btw af van het saldo."] },
  };

  /* Bijlage B */
  const woorden = {
    "aftrekken": ["De btw die je betaalde, van de ontvangen btw afhalen", "€ 15 ontvangen, € 6 betaald: je stort € 9 door"],
    "bedrijfskolom": ["Alle ondernemingen na elkaar, van grondstof tot klant", "Houthakker, skateboardfabrikant, winkelier"],
    "btw": ["Belasting op de toegevoegde waarde", null],
    "consument": ["Wie iets koopt om het zelf te gebruiken", "Jij, als je een skateboard koopt"],
    "doorgeefluik": ["Wie geld krijgt en het gewoon doorgeeft", "De winkel geeft de btw door aan de overheid"],
    "doorstorten": ["Geld dat je kreeg, doorgeven aan de overheid", "De winkel geeft de btw door"],
    "drager van de btw": ["Wie de btw echt betaalt en niet terugkrijgt", "De consument"],
    "exclusief btw": ["Zonder btw", "€ 100"],
    "inclusief btw": ["Met btw", "€ 121"],
    "factuur": ["Document met wat er verkocht is, de prijs en de btw", null],
    "indirecte belasting": ["Belasting die je via iemand anders betaalt", "Btw, via de winkel"],
    "leverancier": ["De onderneming waar je iets aankoopt", "De fabrikant is de leverancier van de winkel"],
    "maatstaf van heffing": ["Het bedrag waarop je de btw berekent", "21% van € 100"],
    "saldo": ["Het geld dat op dit moment in de kassa zit", "€ 200 bij de start"],
    "schakel": ["Eén onderneming in de bedrijfskolom", "De winkel"],
    "toegevoegde waarde": ["Verkoopprijs min aankoopprijs, zonder btw", "€ 50 − € 20 = € 30"],
  };

  const niveaus = [
    ["Gevorderd", "Zoals In ontwikkeling, en je bewijst het met bedragen uit je eigen kassa, legt uit waarom het niet voor iedereen hetzelfde is, en kunt een extra vraag beantwoorden."],
    ["In ontwikkeling", "Je zegt juist voor wie btw een kost is, en legt uit wat er gebeurt met de btw die de onderneming betaalt én met de btw die de onderneming ontvangt."],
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
    ["In ontwikkeling", "vraag 7 tot 9", "je rekent terug, berekent wat de winkel doorstort en legt uit hoe de winkel waarde toevoegt."],
    ["Starter", "vraag 1 tot 6", "je kent de tarieven, berekent btw, leest een factuur en weet voor wie btw een kost is."],
  ];

  /* Per stap: wat de leerling daarna kan. Staat in tekstballonnen, per les, en bij het begin van de stap zelf. */
  const doelen = [
    { les: 1, stap: "stap1", kan: ["Ik geef 2 voorbeelden van toegevoegde waarde", "Ik bereken de toegevoegde waarde"], zodat: "Zo snap ik waarom iets meer kost dan de grondstoffen" },
    { les: 1, stap: "stap2", kan: ["Ik noem de 4 btw-tarieven", "Ik zoek het btw-tarief van goederen en diensten op", "Ik bereken de btw"], zodat: "Zo kan ik elk kasticket narekenen" },
    { les: 2, stap: "stap3", kan: ["Ik reken terug van een prijs met btw naar een prijs zonder btw"], zodat: "Zo zie ik of de rekening echt klopt" },
    { les: 2, stap: "stap4", kan: ["Ik leg op een factuur de verschillende bedragen uit"], zodat: "Zo kan ik straks zelf facturen verwerken" },
    { les: 2, stap: "stap5", kan: ["Ik bereken hoeveel btw een onderneming doorstort"], zodat: "Zo weet ik waar het geld naartoe gaat" },
    { les: 3, stap: "stap5b", kan: ["Ik volg de btw in mijn eigen nieuws, van de eerste onderneming tot bij mij"], zodat: "Zo weet ik wie de btw echt betaalt" },
    { les: 3, stap: "stap6", kan: ["Ik leg uit voor wie btw een kost is, en voor wie niet"], zodat: "Zo weet ik wie het voelt als een tarief verandert" },
  ];
  /* Elke stap die klaar is, print een regel op "Mijn ticket". */
  const ticket = {
    stap1: "Ik weet waarom een brood meer kost dan bloem", stap2: "Ik reken btw uit", stap3: "Ik reken terug naar de prijs zonder btw", stap4: "Ik lees een factuur",
    stap5: "Ik volg het geld", stap5b: "Ik weet wie de btw echt betaalt", stap6: "Ik weet van wie het geld in de kassa is", stap7: "Ik begrijp het nieuws over btw",
  };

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
    procent2: { prijs: 20000, tarieven: [10, 1, 6] },
    start2: { vraag: "Hoeveel is 6% van € 400?", prijs: 40000, tarief: 6 },
    zoektarief2: { excl: 5000, incl: 5600, tarief: 12 },
    actie3: { incl: 12100, tarief: 21 },
    ticket2: { 6: 1000, 21: 1000 },
    uitleg2: { prijs: 30000, tarief: 6 },
    start3: { vraag: "Een boek kost € 31,80 incl. 6% btw. Wat is de prijs excl. btw?", totaal: 3180, tarief: 6 },
    check2: [
      { vraag: "Een boek kost € 20 excl. 6% btw. Hoeveel betaal je?", prijs: 2000, tarief: 6, wat: "het boek" },
      { vraag: "Een rugzak kost € 80 excl. 21% btw. Hoeveel betaal je?", prijs: 8000, tarief: 21, wat: "de rugzak" }],
    tabel3: { 6: 10600, 12: 22400, 21: 121000 },
    zwembril3: { totaal: 2420, tarief: 21 },
    check3: [
      { vraag: "Een pet kost € 48,40 incl. 21% btw. Wat is de prijs excl. btw?", totaal: 4840, tarief: 21 },
      { vraag: "Een jas kost € 145,20 incl. 21% btw. Wat is de prijs excl. btw?", totaal: 14520, tarief: 21 }],
    skatefactuur: { verkoper: "Skateboardfabrikant", koper: "Skateboardwinkel", lijn: "1 skateboard", excl: 5000, tarief: 21 },
    foutefactuur: { excl: 10000, tarief: 21, fouteBtw: 2541, foutTotaal: 12541 },
    check4: [
      { verkoper: "Meubelfabriek", koper: "Meubelwinkel", lijn: "Meubels", excl: 15000, tarief: 21 },
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "Boeken", excl: 30000, tarief: 6 }],
    extra4: [
      { verkoper: "Bakkerij", koper: "Hotel", lijn: "Brood", excl: 20000, tarief: 6 },
      { verkoper: "Lampenfabriek", koper: "Winkel", lijn: "Lampen", excl: 40000, tarief: 21 }],
    start5: { vraag: "Een winkel ontvangt € 30 btw van de klanten en betaalde € 12 btw aan de leverancier. Hoeveel btw stort de winkel door?", ontvangen: 3000, betaald: 1200 },
    check5: [
      { vraag: "Een bakker betaalt € 6 btw bij de aankoop en ontvangt € 15 btw van klanten.", door: "Hoeveel stort de bakker door?", droeg: "Wie betaalde die € 15 btw echt?", ontvangen: 1500, betaald: 600, wie: "de bakker" },
      { vraag: "Een kledingwinkel betaalt € 12,60 btw bij de aankoop en ontvangt € 21 btw van klanten.", door: "Hoeveel stort de winkel door?", droeg: "Wie betaalde die € 21 btw echt?", ontvangen: 2100, betaald: 1260, wie: "de kledingwinkel" }],
    extra5: [
      { vraag: "Een kapsalon betaalt € 8 btw en ontvangt € 20 btw. Hoeveel btw stort de kapsalon door?", ontvangen: 2000, betaald: 800, wie: "de kapsalon" },
      { vraag: "Een speelgoedwinkel betaalt € 25 btw en ontvangt € 60 btw. Hoeveel btw stort de winkel door?", ontvangen: 6000, betaald: 2500, wie: "de speelgoedwinkel" }],
    start6: { vraag: "Een onderneming verkoopt iets voor € 100 + € 21 btw. Ze kocht er niets voor aan. Hoeveel van die € 121 is echt van de onderneming? En waarom?", antwoord: 10000,
      waarom: ["Omdat btw een kost is voor de onderneming.", "Omdat ze de btw nog moet doorstorten naar de overheid.", "Omdat de klant de btw later terugkrijgt."], juist: 1 },
    kassastart: { voorbeeld: 20000, eigen: 10000 },
    lamp: { prijs: 7000, tarief: 21 },
    fris2: { verkoop: 10000, aankoop: 4500, jas: 5000 },
    fris3: { totaal: 6050, factuur: [8000, 1680, 9680] },
    fiets: { aankoop: 20000, verkoop: 30000, tarief: 21, helm: 3630, kassa: 50000 },
    week: { sleutelhanger: 1210, betaald: 1000, ontvangen: 2500, factuur: [5000, 1050, 6050] },
  };

  return { contexten, skateboard, skateverhaal, routes, plannen, woorden, niveaus, controle, quizniveaus, doelen, ticket, tarieven, samen };
});
