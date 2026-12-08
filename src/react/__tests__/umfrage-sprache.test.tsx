import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FormularDefinition, Locale } from '../../core';
import { UmfrageBuilder, vorschlaege } from '../umfrage';
import type { Woerter } from '../umfrage';

const basis = (): FormularDefinition => ({
    fields: [
        { name: 'f1', label: 'Q1', type: 'radio', options: ['Yes', 'No'] },
        { name: 'f2', label: 'Q2', type: 'textarea' },
    ],
    layout: [
        { type: 'group', id: 'g1', title: 'B', children: [{ type: 'row', columns: [['f2']] }] },
        { type: 'row', columns: [['f1']] },
    ],
    flow: [{ id: 'x', from: 's1', to: 's2' }] as never,
});

const zeichne = (props: { locale?: Locale; woerter?: Woerter } = {}) =>
    render(<UmfrageBuilder definition={basis()} onChange={vi.fn()} {...props} />);

describe('UmfrageBuilder — Sprache', () => {
    it('spricht mit locale="en" Englisch', () => {
        zeichne({ locale: 'en' });

        expect(screen.getByText('Question 1 of 2')).toBeTruthy();
        expect(screen.getAllByRole('button', { name: 'Duplicate' }).length).toBe(2);
        expect(screen.getByRole('button', { name: '+ Add question' })).toBeTruthy();
        expect(screen.getByPlaceholderText('Untitled block')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Dissolve block (questions remain)' })).toBeTruthy();
        expect(screen.getByText(/These questions follow a branch/)).toBeTruthy();
        expect(screen.getAllByRole('option', { name: 'One answer' }).length).toBeGreaterThan(0);
        expect(screen.getByPlaceholderText('Answer 1')).toBeTruthy();

        fireEvent.click(screen.getAllByRole('button', { name: 'Advanced' })[0]!);
        expect(screen.getByText('Data key')).toBeTruthy();

        fireEvent.click(screen.getAllByRole('button', { name: 'When to show?' })[0]!);
        expect(screen.getByText(/A block at the very top cannot depend on anything/)).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: '+ Add question' }));
        expect(screen.getByText('What kind of question?')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'More types' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    });

    it('setzt uebergebene Woerter in die englischen Saetze', () => {
        zeichne({ locale: 'en', woerter: { einzahl: 'Field', mehrzahl: 'Fields' } });

        expect(screen.getByText('Field 2 of 2')).toBeTruthy();
        expect(screen.getByRole('button', { name: '+ Add field' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Move field 2 up' })).toBeTruthy();
    });

    it('bleibt ohne Angabe deutsch (Gegenprobe)', () => {
        zeichne();

        expect(screen.getByText('Frage 1 von 2')).toBeTruthy();
        expect(screen.getAllByRole('button', { name: 'Duplizieren' }).length).toBe(2);
        expect(screen.getByRole('button', { name: '+ Frage hinzufügen' })).toBeTruthy();
        expect(screen.getByPlaceholderText('Block ohne Titel')).toBeTruthy();
        expect(screen.getByText(/Diese fragen folgen einer Verzweigung/)).toBeTruthy();
        expect(screen.queryByText(/Question/)).toBeNull();

        fireEvent.click(screen.getAllByRole('button', { name: 'Wann zeigen?' })[0]!);
        expect(screen.getByText(/Ein Block ganz oben kann von nichts abhängen/)).toBeTruthy();
    });
});

describe('vorschlaege — Sprache', () => {
    it('liefert die Typen auf Englisch, die eigenen unveraendert', () => {
        const liste = vorschlaege([{ wert: 'termin', label: 'Appointment' }], 'en');

        expect(liste.find((v) => v.wert === 'scale')?.label).toBe('Rating');
        expect(liste.find((v) => v.wert === 'termin')?.label).toBe('Appointment');
    });

    it('bleibt ohne Angabe deutsch', () => {
        expect(vorschlaege().find((v) => v.wert === 'scale')?.label).toBe('Bewertung');
    });
});
