/* Tekeningen in de huisstijlkleuren. Vaste SVG, zonder invoer van buitenaf. */
"use strict";
const TEKENING = {
  hotel: ["Een tent onder de sterren", "0 0 240 150", `
    <circle cx="120" cy="78" r="66" fill="#e9eaf7"/>
    <path d="M164 24a17 17 0 1 0 14 27 15 15 0 0 1-14-27z" fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#000791"><path d="M66 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M100 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="140" cy="26" r="2.5"/><circle cx="48" cy="66" r="2.5"/><circle cx="196" cy="72" r="2.5"/></g>
    <path d="M20 128h200" stroke="#000791" stroke-width="3" stroke-linecap="round"/>
    <path d="M120 46l62 82H58z" fill="#00d183" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M120 46l26 82H94z" fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M120 46v82l-12 0q10-30 12-82z" fill="#000791"/>
    <path d="M120 46l-5-11M120 46l5-11M58 128l-16 6M182 128l16 6" stroke="#000791" stroke-width="3" stroke-linecap="round"/>`],
  pukkelpop: ["Een zanger op het hoofdpodium van een festival", "0 0 240 150", `
    <path d="M22 122V22h196v100z" fill="#e9eaf7" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 22h196v13H22z" fill="#000791"/><path d="M28 34l8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11" fill="none" stroke="#fff" stroke-width="1.5"/>
    <path d="M62 37L88 106h64l26-69z" fill="#fff" opacity=".75"/><path d="M62 37l70 69H98zM178 37l-70 69h34z" fill="#00d183" opacity=".45"/>
    <g fill="#ff4435" stroke="#000791" stroke-width="2.5"><circle cx="62" cy="40" r="6"/><circle cx="120" cy="40" r="6"/><circle cx="178" cy="40" r="6"/></g>
    <g fill="#fff" stroke="#000791" stroke-width="3"><path d="M30 66h24v40H30zM186 66h24v40h-24z"/><circle cx="42" cy="78" r="5"/><circle cx="42" cy="94" r="8"/><circle cx="198" cy="78" r="5"/><circle cx="198" cy="94" r="8"/></g>
    <path d="M22 106h196v16H22z" fill="#000791"/>
    <g stroke="#000791" stroke-linecap="round" stroke-linejoin="round"><path d="M115 88l-7 18M124 88l8 18" stroke-width="7"/><path d="M111 68h17l-2 23h-13z" fill="#ff4435" stroke-width="3"/><path d="M127 71l17-15" stroke-width="5"/><path d="M112 71l-9 5 6-15" fill="none" stroke-width="5"/><circle cx="119" cy="57" r="9" fill="#fff" stroke-width="3"/><path d="M110 55q3-12 14-8 6 2 5 8-10-5-19 0z" fill="#000791" stroke-width="1"/><path d="M108 60l-6-3" stroke-width="5"/></g>
    <g fill="#000791" stroke="#fff" stroke-width="1.5"><circle cx="34" cy="138" r="10"/><circle cx="62" cy="142" r="10"/><circle cx="92" cy="138" r="10"/><circle cx="121" cy="143" r="10"/><circle cx="150" cy="138" r="10"/><circle cx="180" cy="142" r="10"/><circle cx="208" cy="138" r="10"/></g>
    <path d="M48 138l-4-19M76 140l5-20M106 138l-4-18M136 140l5-20M166 138l-3-18M194 140l4-20" stroke="#000791" stroke-width="5" stroke-linecap="round"/>`],
  game: ["Een spelcontroller voor een scherm", "0 0 240 150", `
    <circle cx="120" cy="76" r="68" fill="#e9eaf7"/>
    <rect x="52" y="14" width="136" height="80" rx="6" fill="#fff" stroke="#000791" stroke-width="3"/><path d="M104 94v10M136 94v10M92 104h56" stroke="#000791" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 80h28V66h24v14h34V56h26v24h8v8H60z" fill="#00d183"/><circle cx="100" cy="52" r="7" fill="#ff4435" stroke="#000791" stroke-width="2.5"/><g fill="#000791"><circle cx="126" cy="38" r="3"/><circle cx="142" cy="34" r="3"/><circle cx="158" cy="38" r="3"/></g>
    <path d="M88 96h64c16 0 24 12 27 30 2 12-12 17-20 7l-9-11H90l-9 11c-8 10-22 5-20-7 3-18 11-30 27-30z" fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M92 104v14M85 111h14" stroke="#000791" stroke-width="5" stroke-linecap="round"/><g stroke="#000791" stroke-width="2"><circle cx="143" cy="114" r="4" fill="#00d183"/><circle cx="155" cy="107" r="4" fill="#ff4435"/></g>`],
  kasticket: ["", "48 10 194 236", `
    <g stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M116 206v28h-14M154 206v28h14" fill="none"/><path d="M84 60l10-9 10 9 10-9 10 9 11-9 10 9 10-9 10 9 11-9 10 9v146l-10 8-11-8-10 8-10-8-10 8-11-8-10 8-10-8-10 8-10-8z" fill="#fff"/><path d="M84 140q-24 4-26 30M186 140q34 2 50-26" fill="none"/><path d="M106 52c-18-6-16-32 6-30 6-16 38-16 44 0 22-2 24 24 6 30z" fill="#fff"/></g>
    <g fill="#000791"><circle cx="118" cy="92" r="6"/><circle cx="152" cy="92" r="6"/></g><path d="M116 108q19 20 38 0" fill="none" stroke="#000791" stroke-width="4" stroke-linecap="round"/>
    <rect x="98" y="136" width="74" height="13" rx="4" fill="#e3faf1" stroke="#00d183" stroke-width="3"/><rect x="98" y="156" width="74" height="13" rx="4" fill="#ffece9" stroke="#ff4435" stroke-width="3"/><rect x="98" y="176" width="74" height="13" rx="4" fill="#e9eaf7" stroke="#000791" stroke-width="3"/>`],
  start: ["Een vrolijk kasticket met een koksmuts draagt een dienblad met de vier btw-tarieven, naast een factuur en muntjes", "0 0 420 270", `
    <ellipse cx="210" cy="150" rx="198" ry="108" fill="#e9eaf7"/><path d="M22 238h376" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <g stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M116 206v28h-14M154 206v28h14" fill="none"/><path d="M84 60l10-9 10 9 10-9 10 9 11-9 10 9 10-9 10 9 11-9 10 9v146l-10 8-11-8-10 8-10-8-10 8-11-8-10 8-10-8-10 8-10-8z" fill="#fff"/><path d="M84 140q-24 4-26 30M186 140q34 2 50-26" fill="none"/><path d="M106 52c-18-6-16-32 6-30 6-16 38-16 44 0 22-2 24 24 6 30z" fill="#fff"/></g>
    <g fill="#000791"><circle cx="118" cy="92" r="6"/><circle cx="152" cy="92" r="6"/></g><path d="M116 108q19 20 38 0" fill="none" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="98" y="136" width="74" height="13" rx="4" fill="#e3faf1" stroke="#00d183" stroke-width="3"/><rect x="98" y="156" width="74" height="13" rx="4" fill="#ffece9" stroke="#ff4435" stroke-width="3"/><rect x="98" y="176" width="74" height="13" rx="4" fill="#e9eaf7" stroke="#000791" stroke-width="3"/><circle cx="223" cy="83" r="19" fill="#fff" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="223" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#000791">0%</text><circle cx="264" cy="83" r="19" fill="#fff" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="264" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#000791">6%</text><circle cx="305" cy="83" r="19" fill="#fff" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="305" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#000791">12%</text><circle cx="346" cy="83" r="19" fill="#fff" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="346" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#000791">21%</text><path d="M202 107h168" stroke="#000791" stroke-width="7" stroke-linecap="round"/><g transform="rotate(6 335 180)"><path d="M298 128h56l18 18v84h-74z" fill="#fff" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M354 128v18h18" fill="none" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="308" y="160" font-size="12" font-weight="700" fill="#000791">FACTUUR</text><g stroke-width="5" stroke-linecap="round"><path d="M309 176h50" stroke="#00d183"/><path d="M309 192h50" stroke="#ff4435"/><path d="M309 208h50" stroke="#000791"/></g></g><circle cx="238" cy="222" r="15" fill="#00d183" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="238" y="229" text-anchor="middle" font-size="19" font-weight="700" fill="#000791">€</text><circle cx="268" cy="222" r="15" fill="#00d183" stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="268" y="229" text-anchor="middle" font-size="19" font-weight="700" fill="#000791">€</text>`],
};
function tekening(naam, klas = "") {
  const [alt, vak, inhoud] = TEKENING[naam], t = document.createElement("template");
  t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vak}" role="img" class="tekening ${klas}">${inhoud}</svg>`;
  const el = t.content.firstChild; if (alt) el.setAttribute("aria-label", alt); else { el.removeAttribute("role"); el.setAttribute("aria-hidden", "true"); }
  return el;
}
/* Het kasticket met de koksmuts zegt iets, in een tekstballon. klein = bij een tip in een oefening. */
const mascotte = (inhoud, klein) => h("div", { class: "mascotte" + (klein ? " kleintje" : "") }, tekening("kasticket"), h("div", { class: "ballon" }, inhoud));
