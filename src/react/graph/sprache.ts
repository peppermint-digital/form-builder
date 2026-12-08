import type { Bedingungsregel, Locale } from '../../core';
import { bereich } from '../sprache';

/**
 * Die festen Texte des Knoten-Editors.
 *
 * Ein Woerterbuch fuer Komponenten UND fuer die reinen Funktionen in
 * `kanten.ts` und `anordnung.ts`: Die Beschriftung an einer Kante und das
 * Auswahlfeld daneben sollen dieselben Woerter benutzen.
 */
export const graphTexte = bereich(
    {
        wirkung: {
            show: 'zeigen',
            hide: 'verbergen',
            require: 'Pflicht',
            optional: 'freiwillig',
        } satisfies Record<Bedingungsregel['effect'], string>,
        vergleich: {
            is: 'ist',
            is_not: 'ist nicht',
            contains: 'enthält',
            not_contains: 'enthält nicht',
            filled: 'ist ausgefüllt',
            empty: 'ist leer',
            gt: '>',
            lt: '<',
        } as Record<string, string>,
        oder: 'oder',
        und: 'und',
        gruppe: 'Gruppe',
        schritt: 'Schritt',

        // Knoten
        spalteVon: (spalte: number, spalten: number) => `Spalte ${spalte} von ${spalten}`,
        gesperrt: 'gesperrt',
        loeschen: 'Löschen',
        imKreis: 'Hängt im Kreis — wird nicht angewendet',
        ueberDemFormular: 'über dem Formular',
        unterDemFormular: 'unter dem Formular',
        automatisch: 'automatisch',

        // Editor
        neuesFeld: 'Neues Feld',
        neueGruppe: 'Neue Gruppe',
        neuerSchritt: 'Neuer Schritt',
        feldHinzufuegen: 'Feld hinzufügen',
        blockErgaenzen: (block: string) => `${block} ergänzen`,
        festesFeldHinzufuegen: 'Festes Feld hinzufügen',
        festesFeldWaehlen: 'Festes Feld hinzufügen …',
        gruppeHinzufuegen: 'Gruppe hinzufügen',
        schrittHinzufuegen: 'Schritt hinzufügen',
        anordnungZuruecksetzen: 'Anordnung zurücksetzen',
        kreise: (anzahl: number) =>
            anzahl === 1
                ? 'Eine Bedingung hängt im Kreis und wird nicht angewendet.'
                : `${anzahl} Bedingungen hängen im Kreis und werden nicht angewendet.`,
        schliessen: 'Schließen',
        liegtIn: 'Liegt in',
        keinRahmen: 'Formular (kein Rahmen)',
        stehtNeben: 'Steht neben',
        eigeneZeile: 'Eigene Zeile',
        feldEntfernen: 'Feld entfernen',
        titel: 'Titel',
        matrix: 'Als Matrix — Spalten, eine je Zeile',
        matrixBeispiel: 'Sehr gut\nGut\nGeht so\nSchlecht',
        matrixHinweis:
            'Ab zwei Spalten stehen die Fragen dieser Gruppe nebeneinander in einer Tabelle ' +
            'statt untereinander. Jede Frage bleibt eine eigene Antwort — die Spalten sind ' +
            'nur die Darstellung. Damit die Antworten geprüft werden, müssen dieselben Werte ' +
            'auch als Optionen an den Feldern stehen.',
        rahmenAufloesen: 'Rahmen auflösen (Felder bleiben)',

        // Bedingung ueber Auswahlfelder
        wennAusgefuellt: 'Wenn ausgefüllt',
        feldWaehlen: 'Feld wählen',
        zeige: 'zeige',
        zielWaehlen: 'Ziel wählen',
        bedingungAnlegen: 'Bedingung anlegen',
    },
    {
        wirkung: {
            show: 'show',
            hide: 'hide',
            require: 'required',
            optional: 'optional',
        },
        vergleich: {
            is: 'is',
            is_not: 'is not',
            contains: 'contains',
            not_contains: 'does not contain',
            filled: 'is filled in',
            empty: 'is empty',
            gt: '>',
            lt: '<',
        },
        oder: 'or',
        und: 'and',
        gruppe: 'Group',
        schritt: 'Step',

        spalteVon: (spalte: number, spalten: number) => `Column ${spalte} of ${spalten}`,
        gesperrt: 'locked',
        loeschen: 'Delete',
        imKreis: 'Part of a loop — not applied',
        ueberDemFormular: 'above the form',
        unterDemFormular: 'below the form',
        automatisch: 'automatic',

        neuesFeld: 'New field',
        neueGruppe: 'New group',
        neuerSchritt: 'New step',
        feldHinzufuegen: 'Add field',
        blockErgaenzen: (block: string) => `Add ${block}`,
        festesFeldHinzufuegen: 'Add fixed field',
        festesFeldWaehlen: 'Add fixed field …',
        gruppeHinzufuegen: 'Add group',
        schrittHinzufuegen: 'Add step',
        anordnungZuruecksetzen: 'Reset layout',
        kreise: (anzahl: number) =>
            anzahl === 1
                ? 'One condition is part of a loop and is not applied.'
                : `${anzahl} conditions are part of a loop and are not applied.`,
        schliessen: 'Close',
        liegtIn: 'Located in',
        keinRahmen: 'Form (no container)',
        stehtNeben: 'Next to',
        eigeneZeile: 'Own row',
        feldEntfernen: 'Remove field',
        titel: 'Title',
        matrix: 'As a matrix — columns, one per line',
        matrixBeispiel: 'Very good\nGood\nOkay\nPoor',
        matrixHinweis:
            'With two or more columns, the questions in this group appear side by side in a ' +
            'table instead of one below the other. Each question remains its own answer — the ' +
            'columns are only the presentation. For the answers to be validated, the same ' +
            'values must also be set as options on the fields.',
        rahmenAufloesen: 'Remove container (fields remain)',

        wennAusgefuellt: 'If filled in',
        feldWaehlen: 'Choose field',
        zeige: 'show',
        zielWaehlen: 'Choose target',
        bedingungAnlegen: 'Add condition',
    },
);

/**
 * Das Woerterbuch fuer die reinen Funktionen.
 *
 * Unbekanntes faellt auf Deutsch zurueck. Der Grund ist `.map(pruefungText)`:
 * `map` reicht als zweites Argument den Index durch, und eine Anwendung, die
 * das so aufruft, soll weiter deutsche Kanten sehen statt eines Absturzes.
 */
export function graphTexteFuer(locale: Locale | undefined) {
    return locale === 'en' ? graphTexte.en : graphTexte.de;
}
