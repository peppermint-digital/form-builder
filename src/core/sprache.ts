/**
 * Die Sprachen der Oberflaeche.
 *
 * Gemeint sind nur die FESTEN Texte des Pakets — Knoepfe, Hinweise,
 * Leerzustaende. Was der Anwender selbst eintippt (Beschriftungen, Optionen),
 * bleibt, wie es eingetippt wurde.
 *
 * Vorgabe ist Deutsch: Eine Anwendung, die keine Sprache angibt, sieht genau
 * das, was sie vor der Einfuehrung der Option gesehen hat.
 */
export type Locale = 'de' | 'en';

export const VORGABE_LOCALE: Locale = 'de';
