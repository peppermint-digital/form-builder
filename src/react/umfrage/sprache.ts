import type { Vergleich, Wirkung } from '../../core';
import { bereich } from '../sprache';
import type { Woerter } from './fragekarte';

/**
 * Die festen Texte des gefuehrten Aufbaus.
 *
 * Saetze mit `woerter` sind Funktionen: Das Deutsche dekliniert nach dem
 * Geschlecht („die Frage", „das Feld"), das Englische setzt das Wort klein in
 * den Satz. Eine gemeinsame Schablone mit Luecke wuerde beides falsch machen.
 */
export const umfrageTexte = bereich(
    {
        vorgabeWoerter: { einzahl: 'Frage', mehrzahl: 'Fragen' } as Woerter,

        // builder.tsx
        blockLeer: (w: Woerter) =>
            `Noch leer. Schieb ${w.mehrzahl} über die Auswahl unter einer Frage hierher.`,
        hinweisVerzweigung: (w: Woerter) =>
            `Diese${w.einzahl === 'Frage' ? '' : 's'} ${w.mehrzahl.toLowerCase()} folgen einer Verzweigung: Je nach Antwort geht es anders weiter. `,
        hinweisBedingungen: 'Einige Teile werden nur bei bestimmten Antworten gezeigt. ',
        hinweisNichtDarstellbar:
            'Das lässt sich hier nicht darstellen — in der Struktur schon. Änderungen an dieser Stelle lassen die Verzweigung unberührt.',
        nochKeine: (w: Woerter) => `Noch keine ${w.mehrzahl}.`,
        neuerBlock: 'Neuer Block',
        blockAnlegen: (w: Woerter) => `+ Block (mehrere ${w.mehrzahl} unter einer Bedingung)`,
        hinzufuegen: (w: Woerter) => `+ ${w.einzahl} hinzufügen`,
        wasFuerEine: (w: Woerter) => `Was für eine ${w.einzahl}?`,
        abbrechen: 'Abbrechen',
        mehrArten: 'Mehr Arten',

        // fragekarte.tsx
        nummer: (w: Woerter, nummer: number, anzahl: number) =>
            `${w.einzahl} ${nummer} von ${anzahl}`,
        nachOben: (w: Woerter, nummer: number) => `${w.einzahl} ${nummer} nach oben`,
        nachUnten: (w: Woerter, nummer: number) => `${w.einzahl} ${nummer} nach unten`,
        duplizieren: 'Duplizieren',
        loeschen: 'Löschen',
        eingeben: (w: Woerter) => `${w.einzahl} eingeben …`,
        artDerAntwort: 'Art der Antwort',
        pflicht: 'Pflicht',
        stufen: 'Stufen',
        darstellung: 'Darstellung',
        zahlen: 'Zahlen',
        sterne: 'Sterne',
        smilies: 'Smilies',
        npsHinweis:
            'Feste Skala von 0 bis 10. Wer 9 oder 10 gibt, zählt als Promotor, wer 0 bis 6 gibt, als Detraktor — daran hängt die Auswertung.',
        wannZeigen: 'Wann zeigen?',
        weniger: 'Weniger',
        erweitert: 'Erweitert',
        hinweisUnter: (w: Woerter) => `Hinweis unter der ${w.einzahl}`,
        platzhalter: 'Platzhalter im Feld',
        gehoertZumBlock: 'Gehört zum Block',
        keinem: '— keinem —',
        blockRegelHinweis: (w: Woerter) =>
            `Alle ${w.mehrzahl} eines Blocks hängen an DESSEN Bedingung — eine Regel statt einer je ${w.einzahl}.`,
        datenschluessel: 'Datenschlüssel',
        datenschluesselHinweis:
            'Unter diesem Namen liegen die Antworten. Ändern macht alle bereits gegebenen Antworten unauffindbar — ohne dass sichtbar etwas kaputtgeht.',

        // block.tsx
        blockOhneTitel: 'Block ohne Titel',
        blockTitel: 'Titel des Blocks',
        blockAufloesen: (w: Woerter) => `Block auflösen (${w.mehrzahl} bleiben)`,

        // bedingungen.tsx
        vergleiche: {
            is: 'ist gleich',
            is_not: 'ist nicht',
            contains: 'enthält',
            not_contains: 'enthält nicht',
            filled: 'ist beantwortet',
            empty: 'ist nicht beantwortet',
            gt: 'ist größer als',
            lt: 'ist kleiner als',
        } as Record<Vergleich, string>,
        wirkungen: {
            show: 'zeigen',
            hide: 'ausblenden',
            require: 'zur Pflicht machen',
            optional: 'freiwillig machen',
        } as Record<Wirkung, string>,
        blockGanzOben: 'Ein Block ganz oben kann von nichts abhängen — es ist noch nichts beantwortet.',
        ersteFrage: (w: Woerter) =>
            `Die erste ${w.einzahl} kann von nichts abhängen — es ist noch nichts beantwortet.`,
        immerGezeigt: 'Wird immer gezeigt.',
        bedingungAnlegen: '+ Bedingung',
        zeigenVerborgen: (w: Woerter, istBlock: boolean) =>
            `Sobald es eine „zeigen"-Bedingung gibt, ist ${istBlock ? 'der Block' : `die ${w.einzahl}`} verborgen, bis eine davon zutrifft.`,
        wirkung: 'Wirkung',
        wenn: 'wenn',
        verknuepfung: 'Verknüpfung',
        alleZutreffen: 'alle zutreffen',
        einesZutrifft: 'eines zutrifft',
        bedingungLoeschen: 'Bedingung löschen',
        frage: 'Frage',
        stehtNichtDavor: (feld: string) => `${feld} (steht nicht davor)`,
        vergleich: 'Vergleich',
        wert: 'Wert',
        waehlen: '— wählen —',
        pruefungEntfernen: 'Prüfung entfernen',
        nochEinePruefung: '+ und noch eine Prüfung',

        // optionsliste.tsx
        mehrereEineJeZeile: 'Mehrere auf einmal — eine je Zeile',
        uebernehmen: 'Übernehmen',
        antwort: (n: number) => `Antwort ${n}`,
        antwortNachOben: (n: number) => `Antwort ${n} nach oben`,
        antwortNachUnten: (n: number) => `Antwort ${n} nach unten`,
        antwortEntfernen: (n: number) => `Antwort ${n} entfernen`,
        antwortAnlegen: '+ Antwort',
        mehrereAufEinmal: 'Mehrere auf einmal',
    },
    {
        vorgabeWoerter: { einzahl: 'Question', mehrzahl: 'Questions' },

        blockLeer: (w) =>
            `Still empty. Move ${w.mehrzahl.toLowerCase()} here using the selection below a question.`,
        hinweisVerzweigung: (w) =>
            `These ${w.mehrzahl.toLowerCase()} follow a branch: what comes next depends on the answer. `,
        hinweisBedingungen: 'Some parts are only shown for certain answers. ',
        hinweisNichtDarstellbar:
            'This cannot be shown here — but it can in the structure view. Changes made here leave the branching untouched.',
        nochKeine: (w) => `No ${w.mehrzahl.toLowerCase()} yet.`,
        neuerBlock: 'New block',
        blockAnlegen: (w) => `+ Block (several ${w.mehrzahl.toLowerCase()} under one condition)`,
        hinzufuegen: (w) => `+ Add ${w.einzahl.toLowerCase()}`,
        wasFuerEine: (w) => `What kind of ${w.einzahl.toLowerCase()}?`,
        abbrechen: 'Cancel',
        mehrArten: 'More types',

        nummer: (w, nummer, anzahl) => `${w.einzahl} ${nummer} of ${anzahl}`,
        nachOben: (w, nummer) => `Move ${w.einzahl.toLowerCase()} ${nummer} up`,
        nachUnten: (w, nummer) => `Move ${w.einzahl.toLowerCase()} ${nummer} down`,
        duplizieren: 'Duplicate',
        loeschen: 'Delete',
        eingeben: (w) => `Enter ${w.einzahl.toLowerCase()} …`,
        artDerAntwort: 'Answer type',
        pflicht: 'Required',
        stufen: 'Levels',
        darstellung: 'Appearance',
        zahlen: 'Numbers',
        sterne: 'Stars',
        smilies: 'Smileys',
        npsHinweis:
            'Fixed scale from 0 to 10. A 9 or 10 counts as a promoter, 0 to 6 as a detractor — the analysis depends on it.',
        wannZeigen: 'When to show?',
        weniger: 'Less',
        erweitert: 'Advanced',
        hinweisUnter: (w) => `Hint below the ${w.einzahl.toLowerCase()}`,
        platzhalter: 'Placeholder in the field',
        gehoertZumBlock: 'Belongs to block',
        keinem: '— none —',
        blockRegelHinweis: (w) =>
            `All ${w.mehrzahl.toLowerCase()} in a block depend on ITS condition — one rule instead of one per ${w.einzahl.toLowerCase()}.`,
        datenschluessel: 'Data key',
        datenschluesselHinweis:
            'The answers are stored under this name. Changing it makes all answers already given impossible to find — without anything visibly breaking.',

        blockOhneTitel: 'Untitled block',
        blockTitel: 'Block title',
        blockAufloesen: (w) => `Dissolve block (${w.mehrzahl.toLowerCase()} remain)`,

        vergleiche: {
            is: 'is',
            is_not: 'is not',
            contains: 'contains',
            not_contains: 'does not contain',
            filled: 'is answered',
            empty: 'is not answered',
            gt: 'is greater than',
            lt: 'is less than',
        },
        wirkungen: {
            show: 'show',
            hide: 'hide',
            require: 'make required',
            optional: 'make optional',
        },
        blockGanzOben: 'A block at the very top cannot depend on anything — nothing has been answered yet.',
        ersteFrage: (w) =>
            `The first ${w.einzahl.toLowerCase()} cannot depend on anything — nothing has been answered yet.`,
        immerGezeigt: 'Always shown.',
        bedingungAnlegen: '+ Condition',
        zeigenVerborgen: (w, istBlock) =>
            `As soon as there is a "show" condition, the ${istBlock ? 'block' : w.einzahl.toLowerCase()} stays hidden until one of them applies.`,
        wirkung: 'Effect',
        wenn: 'if',
        verknuepfung: 'Combination',
        alleZutreffen: 'all apply',
        einesZutrifft: 'any applies',
        bedingungLoeschen: 'Delete condition',
        frage: 'Question',
        stehtNichtDavor: (feld) => `${feld} (not before this one)`,
        vergleich: 'Comparison',
        wert: 'Value',
        waehlen: '— select —',
        pruefungEntfernen: 'Remove check',
        nochEinePruefung: '+ add another check',

        mehrereEineJeZeile: 'Several at once — one per line',
        uebernehmen: 'Apply',
        antwort: (n) => `Answer ${n}`,
        antwortNachOben: (n) => `Move answer ${n} up`,
        antwortNachUnten: (n) => `Move answer ${n} down`,
        antwortEntfernen: (n) => `Remove answer ${n}`,
        antwortAnlegen: '+ Answer',
        mehrereAufEinmal: 'Several at once',
    },
);

/**
 * Die Fragetypen auf Englisch — dieselben Werte in derselben Reihenfolge wie
 * `TYPVORSCHLAEGE`. Das deutsche Original bleibt die exportierte Konstante.
 */
export const TYPVORSCHLAEGE_EN: Record<
    string,
    { label: string; wofuer: string; beispiel: string }
> = {
    radio: {
        label: 'One answer',
        wofuer: 'Exactly one option from a list.',
        beispiel: '○ Yes   ○ No   ○ Maybe',
    },
    checkboxes: {
        label: 'Multiple answers',
        wofuer: 'Check any number of options.',
        beispiel: '☑ Workshop A   ☑ Workshop B   ☐ Workshop C',
    },
    scale: {
        label: 'Rating',
        wofuer: 'A score on a scale — numbers, stars or smileys.',
        beispiel: '★ ★ ★ ★ ☆',
    },
    textarea: {
        label: 'Free text',
        wofuer: 'Whatever does not fit in a list.',
        beispiel: '"The room was too warm."',
    },
    nps: {
        label: 'Recommendation (NPS)',
        wofuer: 'The standard recommendation question, 0 to 10.',
        beispiel: '0 1 2 3 4 5 6 7 8 9 10',
    },
    select: {
        label: 'Dropdown',
        wofuer: 'Like "One answer", but collapsed — for long lists.',
        beispiel: '[ Please select ▾ ]',
    },
    text: {
        label: 'Short text',
        wofuer: 'One line, such as a name.',
        beispiel: '[ Mary Miller ]',
    },
    checkbox: {
        label: 'Consent',
        wofuer: 'A single box to check.',
        beispiel: "☑ I'll come again",
    },
    email: {
        label: 'Email',
        wofuer: 'An address, checked for validity.',
        beispiel: '[ mary@example.com ]',
    },
    tel: {
        label: 'Phone',
        wofuer: 'A phone number.',
        beispiel: '[ (555) 123-4567 ]',
    },
    number: {
        label: 'Number',
        wofuer: 'A quantity or an amount.',
        beispiel: '[ 42 ]',
    },
    date: {
        label: 'Date',
        wofuer: 'A day from the calendar.',
        beispiel: '[ Dec 24, 2026 ]',
    },
};
