// Typeface catalog for Type Playground.
// Every face is served by Adobe Fonts web kit "yqv5mhk" at weight 400, normal style.
// Classifications follow the course-supplied list verbatim (do not reclassify).
// History / applications copy is reviewed local text (no runtime AI). Facts are limited
// to designer, foundry, model and release year as published by the foundry
// (fonts.adobe.com detail pages) and standard type-history references.

export const PALETTE = [
  { name: "Crimson", hex: "#F40220" },
  { name: "Tangerine", hex: "#FF7B30" },
  { name: "Blueprint", hex: "#0019FF" },
  { name: "Flamingo", hex: "#FF5AA9" },
  { name: "Herbs", hex: "#09A953" },
  { name: "Saffron", hex: "#ECB617" },
];

export const FACES = [
  {
    css: "adobe-jenson-pro",
    name: "Adobe Jenson Pro",
    classification: "Humanist",
    source: "https://fonts.adobe.com/fonts/adobe-jenson",
    history:
      "Robert Slimbach drew Adobe Jenson for Adobe in 1996. The roman is modelled on the type Nicolas Jenson cut in Venice around 1470, one of the first romans to settle the proportions of the printed lowercase. The italic follows the chancery hands of Ludovico degli Arrighi. Its slanted e crossbar and low stroke contrast still show the broad-nibbed pen.",
    applications:
      "Book text, literary and historical editions, menus and invitations that want warmth. Its small x-height and textured colour reward generous sizes; avoid very small screen text.",
  },
  {
    css: "adobe-garamond-pro",
    name: "Adobe Garamond Pro",
    classification: "Garalde",
    source: "https://fonts.adobe.com/fonts/adobe-garamond",
    history:
      "Robert Slimbach released Adobe Garamond in 1989 after studying sixteenth-century types at the Plantin-Moretus Museum in Antwerp. The romans follow Claude Garamond, the Parisian punchcutter, and the italics follow Robert Granjon. Garalde forms keep an oblique axis but show more contrast and sharper serifs than Venetian humanist types.",
    applications:
      "Long-form reading: novels, academic books, journals and annual reports. Elegant in display at large sizes; pair with a quiet sans for captions and interfaces.",
  },
  {
    css: "adobe-caslon-pro",
    name: "Adobe Caslon Pro",
    classification: "Transitional",
    source: "https://fonts.adobe.com/fonts/adobe-caslon",
    history:
      "Carol Twombly designed Adobe Caslon in 1990 from specimen pages printed by William Caslon between 1734 and 1770. Caslon's English types were sturdy and practical, and they were widely used in Britain and the American colonies. This course list files Adobe Caslon under Transitional, between old-style and modern models.",
    applications:
      "Magazines, books and editorial headlines where a familiar, readable serif is needed. Works across text and display sizes in print.",
  },
  {
    css: "filosofia",
    name: "Filosofia",
    classification: "Didone",
    source: "https://fonts.adobe.com/fonts/filosofia",
    history:
      "Zuzana Licko designed Filosofia for Emigre in 1996 as her interpretation of the types of Giambattista Bodoni. Didone faces have a vertical axis, extreme contrast between thick and thin strokes and flat hairline serifs. Filosofia moderates that contrast in its regular cut so it survives at smaller sizes.",
    applications:
      "Fashion and culture headlines, posters, packaging and short display lines. Keep body copy short; high-contrast Didones tire the eye in long text.",
  },
  {
    css: "chaparral-pro",
    name: "Chaparral Pro",
    classification: "Slab-serif",
    source: "https://fonts.adobe.com/fonts/chaparral",
    history:
      "Carol Twombly designed Chaparral for Adobe in 1997. It joins the heavy, squared serifs of nineteenth-century slab types to the proportions of sixteenth-century book lettering, giving a slab that is open and readable rather than mechanical.",
    applications:
      "Signage, reports, websites and book text that need a sturdy, friendly voice. Its even strokes hold up on screens and in mid-size headlines.",
  },
  {
    css: "myriad-pro",
    name: "Myriad Pro",
    classification: "Lineale Humanist",
    source: "https://fonts.adobe.com/fonts/myriad",
    history:
      "Robert Slimbach and Carol Twombly designed Myriad for Adobe in 1992. As a humanist sans it borrows open apertures and calligraphic proportions from roman type rather than geometry, and it was long used in Adobe's own interfaces and identity.",
    applications:
      "Interfaces, wayfinding, corporate identity, packaging and instructions. Clear at small sizes and comfortable for short body text.",
  },
  {
    css: "news-gothic-std",
    name: "News Gothic Std",
    classification: "Lineale Grotesque",
    source: "https://fonts.adobe.com/fonts/news-gothic",
    history:
      "Morris Fuller Benton designed News Gothic for American Type Founders in 1908. It belongs to the early American gothics, simple sans serifs made for newspapers and commercial printing, and remained a standard newspaper face through the twentieth century.",
    applications:
      "Newspapers, headlines, data tables, forms and transport signage. Economical width suits dense information.",
  },
  {
    css: "neue-haas-unica",
    name: "Neue Haas Unica",
    classification: "Lineale Neo-grotesque",
    source: "https://fonts.adobe.com/fonts/neue-haas-unica",
    history:
      "Haas Unica was designed by Team '77 (André Gürtler, Christian Mengelt and Erich Gschwind) and released by the Haas foundry in 1980 to unite qualities of Helvetica and Univers. Toshi Omagari revived it for Monotype as Neue Haas Unica in 2015.",
    applications:
      "Identity systems, editorial design, interfaces and signage where a neutral, rational sans is needed. Comfortable for short text and captions.",
  },
  {
    css: "futura-pt",
    name: "Futura PT",
    classification: "Lineale Geometric",
    source: "https://fonts.adobe.com/fonts/futura-pt",
    history:
      "Paul Renner designed Futura for the Bauer Type Foundry in 1927, building letters from circles, triangles and straight lines in the spirit of the New Typography. Futura PT is ParaType's digital version of the family.",
    applications:
      "Logos, posters, headlines, fashion and architecture graphics. Best for display and short lines; the geometric lowercase is less comfortable in long text.",
  },
];

// Glyphs scattered in the game: letters, digits, punctuation (ASCII only, present in every face).
export const GAME_GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?&@#%*()[]{}/<>+=~:;.,'\"-_$";

export const SPECIMEN = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  punct: "! \" # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \\ ] ^ _ { | } ~",
};
