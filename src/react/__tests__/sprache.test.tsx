import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FormularDefinition, FormularFeld } from '../../core';
import Feldmaske, { STANDARD_TYPEN } from '../editor/feldmaske';
import FormularEditor from '../editor/editor';
import FormularFeldEingabe from '../feld';
import FormularRenderer from '../formular';

/**
 * Die Sprachoption (#11139).
 *
 * Englische Mitarbeiter arbeiten im englischen Backend; die festen Texte des
 * Pakets muessen dann englisch sein. Ohne Angabe bleibt alles deutsch — das
 * ist die Zusage an jede Anwendung, die die Option nicht kennt.
 */

const feld = (name: string, rest: Partial<FormularFeld> = {}): FormularFeld => ({
    name,
    label: name,
    type: 'text',
    ...rest,
});

const zweiSchritte: FormularDefinition = {
    fields: [feld('a', { required: true }), feld('b'), feld('wahl', { type: 'select', options: ['X'] })],
    layout: [
        { type: 'step', id: 's1', title: 'Eins', children: [{ type: 'row', columns: [['a'], ['wahl']] }] },
        { type: 'step', id: 's2', title: 'Zwei', children: [{ type: 'row', columns: [['b']] }] },
    ],
};

describe('FormularRenderer', () => {
    it('zeigt mit locale="en" Schrittsteuerung, Auswahl-Vorgabe und Pflichtmeldung englisch', () => {
        render(
            <FormularRenderer definition={zweiSchritte} werte={{}} onChange={() => {}} locale="en" />,
        );

        expect(screen.getByText('Step 1 of 2')).toBeDefined();
        expect(screen.getByText('Back')).toBeDefined();
        expect(screen.getByText('Please select')).toBeDefined();

        fireEvent.click(screen.getByText('Next'));

        expect(screen.getByText('Please fill this in.')).toBeDefined();
    });

    it('bleibt ohne Angabe deutsch', () => {
        render(<FormularRenderer definition={zweiSchritte} werte={{}} onChange={() => {}} />);

        expect(screen.getByText('Schritt 1 von 2')).toBeDefined();
        expect(screen.getByText('Zurück')).toBeDefined();
        expect(screen.getByText('Bitte wählen')).toBeDefined();

        fireEvent.click(screen.getByText('Weiter'));

        expect(screen.getByText('Bitte ausfüllen.')).toBeDefined();
    });

    it('laesst eine uebergebene Pflichtmeldung vor der Sprache gelten', () => {
        render(
            <FormularRenderer
                definition={zweiSchritte}
                werte={{}}
                onChange={() => {}}
                locale="en"
                pflichtMeldung="Required!"
            />,
        );

        fireEvent.click(screen.getByText('Next'));

        expect(screen.getByText('Required!')).toBeDefined();
    });

    it('markiert einen Bestandswert in der gewaehlten Sprache', () => {
        render(
            <FormularRenderer
                definition={{ fields: [feld('g', { type: 'select', options: ['A'] })] }}
                werte={{ g: 'Alt' }}
                onChange={() => {}}
                locale="en"
            />,
        );

        expect(screen.getByText('Alt (no longer available)')).toBeDefined();
    });
});

describe('FormularFeldEingabe', () => {
    it('nimmt die Sprache selbst entgegen', () => {
        render(
            <FormularFeldEingabe
                feld={feld('g', { type: 'select', options: ['A'] })}
                wert=""
                onChange={() => {}}
                locale="en"
            />,
        );

        expect(screen.getByText('Please select')).toBeDefined();
    });

    it('erbt die Sprache eines umgebenden Bausteins', () => {
        // Eine Feldmaske im englischen Editor bekommt keine eigene Angabe —
        // sie darf trotzdem nicht deutsch werden.
        render(
            <FormularEditor
                definition={{ fields: [feld('vorname', { label: 'First name' })] }}
                onChange={() => {}}
                locale="en"
            />,
        );

        fireEvent.click(screen.getByText('Edit'));

        expect(screen.getByText('Label')).toBeDefined();
        expect(screen.getByText('Required')).toBeDefined();
    });
});

describe('FormularEditor', () => {
    it('zeigt mit locale="en" Leiste, Knoepfe und Leerzustand englisch', () => {
        const onChange = vi.fn();
        render(<FormularEditor definition={{ fields: [] }} onChange={onChange} locale="en" />);

        expect(screen.getByText('0 fields')).toBeDefined();
        expect(screen.getByText('No fields yet. “Add field” creates the first one.')).toBeDefined();

        fireEvent.click(screen.getByText('Add field'));

        // Die Vorgabe-Beschriftung eines neuen Feldes kommt in der Sprache des
        // Anlegenden — sie ist ein Vorschlag, den er ueberschreibt.
        expect(onChange.mock.calls[0]![0].fields[0].label).toBe('New field');
    });

    it('beschriftet die Knoepfe einer Feldkarte englisch', () => {
        render(
            <FormularEditor
                definition={{ fields: [feld('email', { label: 'Email' })] }}
                onChange={() => {}}
                gesperrteFelder={{ email: 'reason' }}
                locale="en"
            />,
        );

        expect(screen.getByText('1 field')).toBeDefined();
        expect(screen.getByText('locked')).toBeDefined();
        expect(screen.getByLabelText('Move Email up')).toBeDefined();
        expect(screen.getByLabelText('Remove Email')).toBeDefined();
        expect(screen.getByLabelText('Move Email')).toBeDefined();
    });

    it('bleibt ohne Angabe deutsch', () => {
        const onChange = vi.fn();
        render(<FormularEditor definition={{ fields: [] }} onChange={onChange} />);

        expect(screen.getByText('0 Felder')).toBeDefined();

        fireEvent.click(screen.getByText('Feld hinzufügen'));

        expect(onChange.mock.calls[0]![0].fields[0].label).toBe('Neues Feld');
    });
});

describe('Feldmaske', () => {
    const skala = feld('zufrieden', { type: 'scale' });

    it('zeigt mit locale="en" Beschriftungen, Typen und Platzhalter englisch', () => {
        render(<Feldmaske feld={skala} onChange={() => {}} locale="en" />);

        expect(screen.getByText('Field ID')).toBeDefined();
        expect(screen.getByText('Rating scale')).toBeDefined();
        expect(screen.getByText('Stars')).toBeDefined();
        expect(screen.getByText('2 to 11. An NPS uses 11 (0 to 10).')).toBeDefined();
        expect(screen.getByPlaceholderText('very satisfied')).toBeDefined();
    });

    it('bleibt ohne Angabe deutsch', () => {
        render(<Feldmaske feld={skala} onChange={() => {}} />);

        expect(screen.getByText('Feld-ID')).toBeDefined();
        expect(screen.getByText('Bewertungsskala')).toBeDefined();
        expect(screen.getByText('Sterne')).toBeDefined();
        expect(screen.getByText('2 bis 11. Für einen NPS sind es 11 (0 bis 10).')).toBeDefined();
        expect(screen.getByPlaceholderText('sehr zufrieden')).toBeDefined();
    });

    it('laesst die exportierte Typenliste deutsch', () => {
        // Anwendungen haben die Liste uebernommen; sie aendert sich nicht.
        expect(STANDARD_TYPEN.map((t) => t.label)).toEqual([
            'Text (einzeilig)',
            'Text (mehrzeilig)',
            'E-Mail',
            'Telefon',
            'Zahl',
            'Datum',
            'Auswahlliste',
            'Auswahlknöpfe (eine Antwort)',
            'Mehrfachauswahl (mehrere Antworten)',
            'Bewertungsskala',
            'Weiterempfehlung (NPS, 0–10)',
            'Ankreuzfeld (Zustimmung)',
        ]);
    });
});
