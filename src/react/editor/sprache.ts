import type { StandardFeldTyp } from '../../core';
import { bereich } from '../sprache';

/** Die festen Texte der Feldmaske. */
export const feldmaskeTexte = bereich(
    {
        typen: {
            text: 'Text (einzeilig)',
            textarea: 'Text (mehrzeilig)',
            email: 'E-Mail',
            tel: 'Telefon',
            number: 'Zahl',
            date: 'Datum',
            select: 'Auswahlliste',
            radio: 'Auswahlknöpfe (eine Antwort)',
            checkboxes: 'Mehrfachauswahl (mehrere Antworten)',
            scale: 'Bewertungsskala',
            nps: 'Weiterempfehlung (NPS, 0–10)',
            checkbox: 'Ankreuzfeld (Zustimmung)',
        } satisfies Record<StandardFeldTyp, string>,
        darstellungen: {
            zahlen: 'Zahlen',
            sterne: 'Sterne',
            smilies: 'Smilies',
        },
        beschriftung: 'Beschriftung',
        feldId: 'Feld-ID',
        art: 'Art',
        platzhalter: 'Platzhalter',
        optionen: 'Optionen — eine je Zeile',
        eintraege: (anzahl: number) => `${anzahl} Einträge:`,
        bearbeiten: 'bearbeiten',
        stufen: 'Stufen',
        stufenHinweis: (min: number, max: number) =>
            `${min} bis ${max}. Für einen NPS sind es 11 (0 bis 10).`,
        darstellung: 'Darstellung',
        beschriftungLinks: 'Beschriftung links',
        beschriftungRechts: 'Beschriftung rechts',
        platzhalterLinks: 'gar nicht zufrieden',
        platzhalterRechts: 'sehr zufrieden',
        npsHinweis:
            'Feste Skala von 0 bis 10 — sie lässt sich nicht ändern. Genau daran hängt die Auswertung: ' +
            'Wer 9 oder 10 gibt, zählt als Promotor, wer 0 bis 6 gibt, als Detraktor. Der Wert eines NPS ' +
            'liegt darin, dass alle dieselbe Skala benutzen.',
        vorbelegenAus: 'Vorbelegen aus',
        keineQuelle: '— keine —',
        quellenHinweis:
            'Der Wert steht beim Öffnen schon da und lässt sich überschreiben. Gespeichert wird, was beim ' +
            'Ausfüllen drinstand — nicht, was später in der Quelle steht.',
        hinweisUnterFeld: 'Hinweis unter dem Feld',
        pflichtfeld: 'Pflichtfeld',
    },
    {
        typen: {
            text: 'Text (single line)',
            textarea: 'Text (multi-line)',
            email: 'Email',
            tel: 'Phone',
            number: 'Number',
            date: 'Date',
            select: 'Dropdown list',
            radio: 'Radio buttons (one answer)',
            checkboxes: 'Multiple choice (several answers)',
            scale: 'Rating scale',
            nps: 'Recommendation (NPS, 0–10)',
            checkbox: 'Checkbox (consent)',
        },
        darstellungen: {
            zahlen: 'Numbers',
            sterne: 'Stars',
            smilies: 'Smileys',
        },
        beschriftung: 'Label',
        feldId: 'Field ID',
        art: 'Type',
        platzhalter: 'Placeholder',
        optionen: 'Options — one per line',
        eintraege: (anzahl: number) => `${anzahl} entries:`,
        bearbeiten: 'edit',
        stufen: 'Scale points',
        stufenHinweis: (min: number, max: number) =>
            `${min} to ${max}. An NPS uses 11 (0 to 10).`,
        darstellung: 'Appearance',
        beschriftungLinks: 'Left label',
        beschriftungRechts: 'Right label',
        platzhalterLinks: 'not satisfied at all',
        platzhalterRechts: 'very satisfied',
        npsHinweis:
            'Fixed scale from 0 to 10 — it cannot be changed. The analysis depends on exactly that: ' +
            'anyone who gives 9 or 10 counts as a promoter, anyone who gives 0 to 6 as a detractor. The value ' +
            'of an NPS lies in everyone using the same scale.',
        vorbelegenAus: 'Prefill from',
        keineQuelle: '— none —',
        quellenHinweis:
            'The value is already there when the form opens and can be overwritten. What gets saved is what ' +
            'was in the field when it was filled in — not what the source says later.',
        hinweisUnterFeld: 'Hint below the field',
        pflichtfeld: 'Required',
    },
);

/** Die festen Texte des Listen-Editors. */
export const editorTexte = bereich(
    {
        neuesFeld: 'Neues Feld',
        entfernen: 'Entfernen',
        gruppe: 'Gruppe',
        schritt: 'Schritt',
        nachOben: (was: string) => `${was} nach oben`,
        nachUnten: (was: string) => `${was} nach unten`,
        verschieben: (was: string) => `${was} verschieben`,
        entfernenVon: (was: string) => `${was} entfernen`,
        gesperrt: 'gesperrt',
        fertig: 'Fertig',
        bearbeiten: 'Bearbeiten',
        anzahlFelder: (anzahl: number) => `${anzahl} ${anzahl === 1 ? 'Feld' : 'Felder'}`,
        feldHinzufuegen: 'Feld hinzufügen',
        blockErgaenzen: (block: string) => `${block} ergänzen`,
        festesFeldHinzufuegen: 'Festes Feld hinzufügen',
        festesFeldAuswahl: 'Festes Feld hinzufügen …',
        leer: 'Noch keine Felder. „Feld hinzufügen" legt das erste an.',
    },
    {
        neuesFeld: 'New field',
        entfernen: 'Remove',
        gruppe: 'Group',
        schritt: 'Step',
        nachOben: (was: string) => `Move ${was} up`,
        nachUnten: (was: string) => `Move ${was} down`,
        verschieben: (was: string) => `Move ${was}`,
        entfernenVon: (was: string) => `Remove ${was}`,
        gesperrt: 'locked',
        fertig: 'Done',
        bearbeiten: 'Edit',
        anzahlFelder: (anzahl: number) => `${anzahl} ${anzahl === 1 ? 'field' : 'fields'}`,
        feldHinzufuegen: 'Add field',
        blockErgaenzen: (block: string) => `Add ${block}`,
        festesFeldHinzufuegen: 'Add fixed field',
        festesFeldAuswahl: 'Add fixed field …',
        leer: 'No fields yet. “Add field” creates the first one.',
    },
);
