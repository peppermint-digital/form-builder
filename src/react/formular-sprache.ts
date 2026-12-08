import { bereich } from './sprache';

/** Die festen Texte des Renderers und seiner Standard-Bausteine. */
export const rendererTexte = bereich(
    {
        pflichtMeldung: 'Bitte ausfüllen.',
        bitteWaehlen: 'Bitte wählen',
        nichtMehrZurAuswahl: '(nicht mehr zur Auswahl)',
        zurueck: 'Zurück',
        weiter: 'Weiter',
        schrittVon: (schritt: number, anzahl: number) => `Schritt ${schritt} von ${anzahl}`,
    },
    {
        pflichtMeldung: 'Please fill this in.',
        bitteWaehlen: 'Please select',
        nichtMehrZurAuswahl: '(no longer available)',
        zurueck: 'Back',
        weiter: 'Next',
        schrittVon: (schritt: number, anzahl: number) => `Step ${schritt} of ${anzahl}`,
    },
);
