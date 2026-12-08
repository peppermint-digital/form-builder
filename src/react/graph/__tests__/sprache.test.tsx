import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { FormularDefinition, FormularFeld } from '../../../core';
import { knotenAusDefinition } from '../anordnung';
import GraphEditor from '../editor';
import { kantenAusDefinition, pruefungText, regelKnoten } from '../kanten';

const feld = (name: string, rest: Partial<FormularFeld> = {}): FormularFeld => ({
    name,
    label: name,
    type: 'text',
    ...rest,
});

/** Zwei Felder, eine Regel mit Pruefung, ein unbenannter Schritt mit Verzweigung. */
const definition: FormularDefinition = {
    fields: [feld('hotel'), feld('zimmer')],
    layout: [
        { type: 'step', id: 's1', children: [{ type: 'row', columns: [['hotel']] }] },
        { type: 'step', id: 's2', children: [{ type: 'row', columns: [['zimmer']] }] },
    ],
    conditions: [
        {
            id: 'r1',
            target: { kind: 'field', ref: 'zimmer' },
            effect: 'show',
            match: 'all',
            tests: [{ field: 'hotel', op: 'is_not', value: 'nein' }],
        },
    ],
    flow: [
        {
            id: 'k1',
            from: 's1',
            to: 's2',
            match: 'any',
            tests: [
                { field: 'hotel', op: 'filled' },
                { field: 'zimmer', op: 'empty' },
            ],
        },
    ],
};

describe('Sprache des Knoten-Editors', () => {
    it('zeigt mit locale="en" englische Knoepfe, Knoten und Leiste', () => {
        const { container } = render(
            <GraphEditor
                definition={definition}
                onChange={() => {}}
                locale="en"
                systemBausteine={[{ id: 'termine', titel: 'Dates', position: 'vorher' }]}
            />,
        );

        expect(screen.getByRole('button', { name: 'Add field' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Add group' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Add step' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Reset layout' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Add condition' })).toBeTruthy();
        expect(screen.getByText('If filled in')).toBeTruthy();

        const flaeche = within(container.querySelector('.react-flow') as HTMLElement);
        expect(flaeche.getByText('show · and')).toBeTruthy();
        expect(flaeche.getByRole('button', { name: 'Delete' })).toBeTruthy();
        expect(flaeche.getByText('above the form')).toBeTruthy();
        expect(flaeche.getByText('automatic')).toBeTruthy();
        // Unbenannte Schritte bekommen den englischen Ersatztitel.
        expect(flaeche.getAllByText('Step').length).toBe(2);

        expect(container.textContent).not.toMatch(/hinzufügen|Schritt|zeigen|automatisch/);
    });

    it('bleibt ohne Angabe deutsch', () => {
        const { container } = render(
            <GraphEditor
                definition={definition}
                onChange={() => {}}
                systemBausteine={[{ id: 'termine', titel: 'Termine', position: 'vorher' }]}
            />,
        );

        expect(screen.getByRole('button', { name: 'Feld hinzufügen' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Anordnung zurücksetzen' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Bedingung anlegen' })).toBeTruthy();

        const flaeche = within(container.querySelector('.react-flow') as HTMLElement);
        expect(flaeche.getByText('zeigen · und')).toBeTruthy();
        expect(flaeche.getByText('über dem Formular')).toBeTruthy();
        expect(flaeche.getAllByText('Schritt').length).toBe(2);
    });
});

describe('Sprache der reinen Graph-Funktionen', () => {
    const pruefung = { field: 'hotel', op: 'is_not' as const, value: 'nein' };

    it('beschriftet Kanten auf Englisch', () => {
        expect(pruefungText(pruefung, 'en')).toBe('hotel is not „nein“');
        expect(pruefungText({ field: 'hotel', op: 'filled' }, 'en')).toBe('hotel is filled in');

        const ablauf = kantenAusDefinition(definition, [], 'en').find((k) => k.id === 'k1');
        expect(ablauf?.beschriftung).toBe('hotel is filled in or zimmer is empty');

        expect(regelKnoten(definition, [], 0, 'en')[0]?.titel).toBe('show · and');
        expect(
            knotenAusDefinition(definition, 'en').filter((k) => k.art === 'schritt').map((k) => k.titel),
        ).toEqual(['Step', 'Step']);
    });

    it('bleibt ohne Angabe deutsch', () => {
        expect(pruefungText(pruefung)).toBe('hotel ist nicht „nein“');

        const ablauf = kantenAusDefinition(definition).find((k) => k.id === 'k1');
        expect(ablauf?.beschriftung).toBe('hotel ist ausgefüllt oder zimmer ist leer');

        expect(regelKnoten(definition, [])[0]?.titel).toBe('zeigen · und');
        expect(
            knotenAusDefinition(definition).filter((k) => k.art === 'schritt').map((k) => k.titel),
        ).toEqual(['Schritt', 'Schritt']);
    });

    it('bleibt beim Aufruf ueber .map() deutsch statt abzustuerzen', () => {
        // `map` reicht den Index als zweites Argument durch.
        expect([pruefung].map(pruefungText as unknown as (p: typeof pruefung, i: number) => string)).toEqual([
            'hotel ist nicht „nein“',
        ]);
    });
});
