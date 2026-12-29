/* Ingebouwde startwaarden. Gebruikt als instellingen.json ontbreekt of fout is.
   Zelfde inhoud als instellingen.json: test/test.js controleert dat. */
(function (wortel, waarde) {
  if (typeof module === "object" && module.exports) module.exports = waarde;
  else wortel.STARTWAARDEN = waarde;
})(typeof self !== "undefined" ? self : this,
{
  "versie": 1,
  "artikels": {
    "hotel": {
      "titel": "Btw-tarief voor hotels en campings verdubbelde op 1 maart 2026 van 6 naar 12%",
      "kort": "Slaap je in een hotel of op een camping? Sinds 1 maart 2026 betaal je daar 12% btw op.\nVroeger was dat 6%.\nVeel hotels zijn bezorgd: misschien boeken er minder mensen.",
      "bron": "VRT NWS",
      "datum": "2026-03-01",
      "link": "https://www.vrt.be/vrtnws/nl/2026/02/25/stijging-btw-hotels-campings-b-b-s-6-procent-12-procent/",
      "aanmelden": false,
      "filmpje": false,
      "woorden": {
        "sector": "alle ondernemingen die hetzelfde soort werk doen",
        "incasseren": "hier: het verlies zelf dragen",
        "prijsgevoelig": "snel afhaken als iets duurder wordt",
        "prijsvoordeel": "goedkoper zijn dan een ander"
      },
      "extraZin": "",
      "label": "We rekenen met 12%. Dit nieuwe tarief geldt sinds 1 maart 2026.",
      "afloop": "Ingevoerd op 1 maart 2026, van 6% naar 12%.",
      "luistertip": "Liever luisteren? Klik op de pagina van VRT op Artikel luisteren."
    },
    "pukkelpop": {
      "titel": "Pukkelpop verkocht tickets met 2 prijzen. Niemand wist nog hoeveel btw erbij kwam.",
      "kort": "Pukkelpop verkocht in februari 2026 tickets met 2 prijzen.\nEen dagticket kostte € 134 met 6% btw, of € 142 met 12% btw.\nHet festival wist nog niet welk tarief er zou komen.",
      "bron": "VRT NWS",
      "datum": "2026-02-11",
      "link": "https://www.vrt.be/vrtnws/nl/2026/02/10/pukkelpop-ticketprijs-stijgt-en-dubbel-tarief-afhankelijk-van-bt/",
      "aanmelden": false,
      "filmpje": false,
      "woorden": {
        "communiceren": "laten weten",
        "op de helling staan": "niet meer zeker zijn",
        "juridische basis": "steun in de wet",
        "ongeacht": "wat er ook gebeurt"
      },
      "extraZin": "",
      "label": "We rekenen met 6%. De verhoging naar 12% uit het nieuws ging niet door voor festivaltickets. Enkel een losse camping staat sinds 1 maart 2026 op 12%.",
      "afloop": "Niet ingevoerd voor festivaltickets. Die staan nog op 6%.",
      "luistertip": "Liever luisteren? Klik op de pagina van VRT op Artikel luisteren."
    },
    "game": {
      "titel": "Er is een voorstel om het btw-tarief van 21% te verhogen naar 22%",
      "kort": "Op veel spullen betaal je 21% btw. Een game is daar een voorbeeld van.\nIn februari 2026 kwam er een voorstel om dat tarief te verhogen naar 22%.\nNiet alle partijen in de regering waren het daarmee eens.",
      "bron": "VRT NWS",
      "datum": "2026-02-25",
      "link": "https://www.vrt.be/vrtnws/nl/2026/02/25/btw-hervorming-voorstel-van-peel-mr-vooruit/",
      "aanmelden": false,
      "filmpje": false,
      "woorden": {
        "begroting": "het plan van de overheid met alle inkomsten en uitgaven",
        "harmoniseren": "gelijk maken",
        "veto": "een nee dat het hele plan tegenhoudt",
        "consumptie": "alles wat mensen kopen en gebruiken"
      },
      "extraZin": "Dit artikel gaat vooral over politiek. Zoek de zin over 21 en 22 procent.",
      "label": "We rekenen met 21%. De verhoging naar 22% was in december 2026 enkel een voorstel.",
      "afloop": "In december 2026 was er nog niets beslist. Op een game betaal je nog altijd 21%.",
      "luistertip": "Liever luisteren? Klik op de pagina van VRT op Artikel luisteren."
    }
  },
  "tariefwijzer": {
    "standVanZaken": "december 2026",
    "tarieven": {
      "0": [
        "Krant",
        "Nieuwsweekblad (algemeen nieuws, minstens 48 keer per jaar)"
      ],
      "6": [
        "Brood",
        "Groenten en fruit",
        "Melk",
        "Fles frisdrank uit de supermarkt",
        "Frieten of pizza om mee te nemen",
        "Boek",
        "Maandblad",
        "Ticket voor een concert, festival of bioscoop",
        "Treinticket",
        "Geneesmiddelen",
        "Fiets of schoenen laten herstellen (werkuren)"
      ],
      "12": [
        "Eten op restaurant of in de frituur, met bediening",
        "Hotelovernachting",
        "Camping"
      ],
      "21": [
        "Kleding",
        "Schoenen",
        "Smartphone",
        "Game",
        "Meubels",
        "Fiets",
        "Fietshelm",
        "Koffer",
        "Kapper",
        "Cola of ander drankje bij je maaltijd ter plaatse",
        "Bier en wijn"
      ]
    }
  },
  "unizoOpdracht": {
    "tonen": true,
    "link": "https://www.unizo.be/advies/welke-btw-tarieven-moet-u-toepassen"
  },
  "terzake": {
    "link": "https://www.vrt.be/vrtnws/nl/kijk/2026/02/26/is-het-nu-6-12-of-21-procent-btw-terzake-test-politici-op-kenn?autoplay=false"
  }
}
);
