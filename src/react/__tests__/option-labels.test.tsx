import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FormularDefinition, FormularFeld, LayoutGruppe } from '../../core';
import FormularEditor from '../editor/editor';
import FormularRenderer from '../formular';
import GraphEditor from '../graph/editor';
import { UmfrageBuilder } from '../umfrage';

/**
 * Anzeige ≠ Wert im Renderer (#11118).
 *
 * Ein englischer Gast sieht „Yes" und klickt darauf — gespeichert wird „Ja".
 * Der Prüfgegenstand ist also immer beides: was zu SEHEN ist, und was an
 * `onChange` geht.
 */
const englisch = { Ja: 'Yes', Nein: 'No' };

const feld = (type: FormularFeld['type'], rest: Partial<FormularFeld> = {}): FormularFeld => ({
    name: 'teilnahme',
    label: 'Teilnahme',
    type,
    options: ['Ja', 'Nein'],
    optionLabels: englisch,
    ...rest,
});

const zeichne = (definition: FormularDefinition, werte: Record<string, unknown> = {}) => {
    const onChange = vi.fn();
    const ergebnis = render(
        <FormularRenderer definition={definition} werte={werte as never} onChange={onChange} />,
    );

    return { onChange, ...ergebnis };
};

describe('Renderer: optionLabels', () => {
    it('Auswahlknoepfe zeigen die Beschriftung und speichern den Wert', () => {
        const { onChange } = zeichne({ fields: [feld('radio')] });

        expect(screen.queryByText('Ja')).toBeNull();
        fireEvent.click(screen.getByLabelText('Yes'));

        expect(onChange).toHaveBeenCalledWith('teilnahme', 'Ja');
    });

    it('die Auswahlliste zeigt die Beschriftung, der option-Wert bleibt der Wert', () => {
        const { onChange } = zeichne({ fields: [feld('select')] });

        const eintrag = screen.getByRole('option', { name: 'Yes' }) as HTMLOptionElement;
        expect(eintrag.value).toBe('Ja');

        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Nein' } });
        expect(onChange).toHaveBeenCalledWith('teilnahme', 'Nein');
    });

    it('ein gespeicherter Wert wird mit seiner Beschriftung als gewaehlt gezeigt', () => {
        zeichne({ fields: [feld('radio')] }, { teilnahme: 'Nein' });

        expect((screen.getByLabelText('No') as HTMLInputElement).checked).toBe(true);
    });

    it('die Mehrfachauswahl speichert Werte', () => {
        const { onChange } = zeichne({ fields: [feld('checkboxes')] });

        fireEvent.click(screen.getByLabelText('Yes'));

        expect(onChange).toHaveBeenCalledWith('teilnahme', ['Ja']);
    });

    it('ohne optionLabels steht der Wert da — wie bisher', () => {
        zeichne({ fields: [feld('radio', { optionLabels: undefined })] });

        expect(screen.getByLabelText('Ja')).toBeTruthy();
        expect(screen.queryByLabelText('Yes')).toBeNull();
    });
});

describe('Renderer: Matrix mit spaltenLabels', () => {
    const spalten = ['Sehr gut', 'Schlecht'];
    const zeile = (name: string): FormularFeld => ({
        name,
        label: name,
        type: 'radio',
        options: spalten,
        optionLabels: { 'Sehr gut': 'Very good', Schlecht: 'Poor' },
    });

    const definition = (matrix: LayoutGruppe['matrix']): FormularDefinition => ({
        fields: [zeile('ref_a'), zeile('ref_b')],
        layout: [
            {
                type: 'group',
                id: 'g1',
                matrix,
                children: [
                    { type: 'row', columns: [['ref_a']] },
                    { type: 'row', columns: [['ref_b']] },
                ],
            },
        ],
    });

    it('zeigt die Spaltenkoepfe beschriftet und speichert den Wert', () => {
        const { onChange } = zeichne(
            definition({
                spalten,
                spaltenLabels: { 'Sehr gut': 'Very good', Schlecht: 'Poor' },
            }),
        );

        expect(screen.getByRole('columnheader', { name: 'Very good' })).toBeTruthy();
        expect(screen.queryByRole('columnheader', { name: 'Sehr gut' })).toBeNull();

        // Die Zelle liest die Beschriftung der ZEILE vor (optionLabels).
        fireEvent.click(screen.getByLabelText('ref_a: Poor'));

        expect(onChange).toHaveBeenCalledWith('ref_a', 'Schlecht');
    });

    it('ohne spaltenLabels stehen die Werte im Kopf — wie bisher', () => {
        zeichne(definition({ spalten }));

        expect(screen.getByRole('columnheader', { name: 'Sehr gut' })).toBeTruthy();
    });

    it('eine fehlende Spaltenbeschriftung faellt auf den Wert zurueck', () => {
        zeichne(definition({ spalten, spaltenLabels: { 'Sehr gut': 'Very good' } }));

        expect(screen.getByRole('columnheader', { name: 'Very good' })).toBeTruthy();
        expect(screen.getByRole('columnheader', { name: 'Schlecht' })).toBeTruthy();
    });
});

/**
 * Die Editoren pflegen die Beschriftungen nicht — Connect tut es in einer
 * eigenen Maske. Beim Bearbeiten duerfen sie sie aber nicht verwerfen.
 */
describe('Editoren verlieren optionLabels und spaltenLabels nicht', () => {
    const mitLabels = (): FormularDefinition => ({
        fields: [feld('radio')],
        layout: [{ type: 'row', columns: [['teilnahme']] }],
    });

    it('FormularEditor: Optionen bearbeiten behaelt optionLabels', () => {
        const onChange = vi.fn();
        const { container } = render(
            <FormularEditor definition={mitLabels()} onChange={onChange} />,
        );

        fireEvent.click(screen.getByText('Bearbeiten'));
        const optionen = [...container.querySelectorAll('textarea')].find(
            (t) => t.value === 'Ja\nNein',
        )!;
        fireEvent.change(optionen, { target: { value: 'Ja\nNein\nVielleicht' } });

        const danach = onChange.mock.calls.at(-1)![0] as FormularDefinition;
        expect(danach.fields[0]!.options).toEqual(['Ja', 'Nein', 'Vielleicht']);
        expect(danach.fields[0]!.optionLabels).toEqual(englisch);
    });

    it('UmfrageBuilder: eine Option umbenennen behaelt die anderen, die umbenannte faellt weg', () => {
        const onChange = vi.fn();
        render(<UmfrageBuilder definition={mitLabels()} onChange={onChange} />);

        fireEvent.change(screen.getByDisplayValue('Nein'), { target: { value: 'Nö' } });

        const danach = onChange.mock.calls.at(-1)![0] as FormularDefinition;
        expect(danach.fields[0]!.options).toEqual(['Ja', 'Nö']);
        // „No" gehoerte zu „Nein" — an „Nö" haengt es nicht.
        expect(danach.fields[0]!.optionLabels).toEqual({ Ja: 'Yes' });
    });

    it('GraphEditor: Matrix-Spalten aendern behaelt spaltenLabels', () => {
        const onChange = vi.fn();
        const definition: FormularDefinition = {
            fields: [feld('radio')],
            layout: [
                {
                    type: 'group',
                    id: 'g1',
                    title: 'Bewertung',
                    matrix: { spalten: ['Ja', 'Nein'], spaltenLabels: englisch },
                    children: [{ type: 'row', columns: [['teilnahme']] }],
                },
            ],
        };
        const { container } = render(<GraphEditor definition={definition} onChange={onChange} />);

        fireEvent.click(
            within(container.querySelector('.react-flow') as HTMLElement).getByText('Bewertung'),
        );
        fireEvent.change(screen.getByDisplayValue(/Ja\s+Nein/), {
            target: { value: 'Ja\nNein\nVielleicht' },
        });

        const danach = onChange.mock.calls.at(-1)![0] as FormularDefinition;
        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({
            spalten: ['Ja', 'Nein', 'Vielleicht'],
            spaltenLabels: englisch,
        });
        expect(danach.fields[0]!.optionLabels).toEqual(englisch);
    });

    it('GraphEditor: eine Matrix-Spalte entfernen nimmt ihre Beschriftung mit', () => {
        const onChange = vi.fn();
        const definition: FormularDefinition = {
            fields: [feld('radio')],
            layout: [
                {
                    type: 'group',
                    id: 'g1',
                    title: 'Bewertung',
                    matrix: { spalten: ['Ja', 'Nein', 'Egal'], spaltenLabels: { ...englisch, Egal: 'Whatever' } },
                    children: [{ type: 'row', columns: [['teilnahme']] }],
                },
            ],
        };
        const { container } = render(<GraphEditor definition={definition} onChange={onChange} />);

        fireEvent.click(
            within(container.querySelector('.react-flow') as HTMLElement).getByText('Bewertung'),
        );
        fireEvent.change(screen.getByDisplayValue(/Ja\s+Nein\s+Egal/), {
            target: { value: 'Ja\nNein' },
        });

        const danach = onChange.mock.calls.at(-1)![0] as FormularDefinition;
        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({
            spalten: ['Ja', 'Nein'],
            spaltenLabels: englisch,
        });
    });
});
