import { describe, expect, it } from 'vitest';

import {
    definitionBereinigen,
    feldAendern,
    feldDuplizieren,
    rahmenAendern,
} from '../bearbeiten';
import {
    anzeigeVon,
    layoutAufloesen,
    optionenMitBestandswert,
    optionenMitBestandswerten,
} from '../definition';
import { sichtbarkeit } from '../sichtbarkeit';
import type { FormularDefinition, FormularFeld, LayoutGruppe } from '../types';

/**
 * Anzeige ≠ Wert (#11118).
 *
 * Eine Option kann anders BESCHRIFTET sein als ihr gespeicherter Wert: Ein
 * englischer Gast sieht „Yes", gespeichert wird weiter „Ja". Gespeicherte
 * Antworten, `in:`-Validierung und Bedingungen hängen am Wert — die
 * Beschriftung darf an keiner dieser Stellen auftauchen.
 */
const jaNein = (rest: Partial<FormularFeld> = {}): FormularFeld => ({
    name: 'teilnahme',
    label: 'Teilnahme',
    type: 'radio',
    options: ['Ja', 'Nein'],
    ...rest,
});

const englisch = { Ja: 'Yes', Nein: 'No' };

describe('optionLabels in den Anzeige-Optionen', () => {
    it('zeigt die Beschriftung und behaelt den Wert', () => {
        expect(optionenMitBestandswert(jaNein({ optionLabels: englisch }), '')).toEqual([
            { wert: 'Ja', label: 'Yes' },
            { wert: 'Nein', label: 'No' },
        ]);
    });

    it('ist ohne Angabe genau wie bisher: Beschriftung = Wert', () => {
        expect(optionenMitBestandswert(jaNein(), 'Ja')).toEqual([
            { wert: 'Ja', label: 'Ja' },
            { wert: 'Nein', label: 'Nein' },
        ]);
    });

    it('nimmt den Wert, wo ein Eintrag fehlt oder leer ist', () => {
        const feld = jaNein({ optionLabels: { Ja: 'Yes', Nein: '  ' } });

        expect(optionenMitBestandswert(feld, '').map((o) => o.label)).toEqual([
            'Yes',
            'Nein',
        ]);
        expect(
            optionenMitBestandswert(jaNein({ optionLabels: { Ja: 'Yes' } }), '').map(
                (o) => o.label,
            ),
        ).toEqual(['Yes', 'Nein']);
    });

    it('greift nicht in den Prototyp — eine Option „constructor" bleibt Text', () => {
        const feld = jaNein({ options: ['constructor', 'toString'], optionLabels: {} });

        expect(optionenMitBestandswert(feld, '').map((o) => o.label)).toEqual([
            'constructor',
            'toString',
        ]);
    });

    it('versteht die Liste, die PHP aus den Schluesseln „0", „1" macht', () => {
        // PHP schreibt `['0' => 'Null', '1' => 'Eins']` als JSON-Liste.
        const feld = jaNein({
            options: ['0', '1'],
            optionLabels: ['Null', 'Eins'] as unknown as Record<string, string>,
        });

        expect(optionenMitBestandswert(feld, '').map((o) => o.label)).toEqual([
            'Null',
            'Eins',
        ]);
    });

    it('laesst den Bestandswert-Hinweis unveraendert', () => {
        const feld = jaNein({ optionLabels: englisch });

        expect(optionenMitBestandswert(feld, 'Vielleicht', '(no longer available)')).toEqual([
            { wert: 'Ja', label: 'Yes' },
            { wert: 'Nein', label: 'No' },
            { wert: 'Vielleicht', label: 'Vielleicht (no longer available)', bestandswert: true },
        ]);
    });

    it('gilt genauso fuer die Mehrfachauswahl', () => {
        const feld = jaNein({ type: 'checkboxes', optionLabels: englisch });

        expect(optionenMitBestandswerten(feld, ['Ja', 'Alt'], '(weg)')).toEqual([
            { wert: 'Ja', label: 'Yes' },
            { wert: 'Nein', label: 'No' },
            { wert: 'Alt', label: 'Alt (weg)', bestandswert: true },
        ]);
    });

    it('anzeigeVon faellt bei fehlender Zuordnung auf den Wert zurueck', () => {
        expect(anzeigeVon(undefined, 'Ja')).toBe('Ja');
        expect(anzeigeVon(null, 'Ja')).toBe('Ja');
        expect(anzeigeVon(englisch, 'Ja')).toBe('Yes');
    });
});

describe('Bedingungen haengen am Wert, nicht an der Beschriftung', () => {
    const definition = (optionLabels?: Record<string, string>): FormularDefinition => ({
        fields: [
            jaNein(optionLabels ? { optionLabels } : {}),
            { name: 'hotel', label: 'Hotel', type: 'text' },
        ],
        conditions: [
            {
                id: 'r1',
                target: { kind: 'field', ref: 'hotel' },
                effect: 'show',
                match: 'all',
                tests: [{ field: 'teilnahme', op: 'is', value: 'Ja' }],
            },
        ],
    });

    it('trifft mit dem gespeicherten Wert — mit und ohne Beschriftung gleich', () => {
        for (const labels of [undefined, englisch]) {
            expect(sichtbarkeit(definition(labels), { teilnahme: 'Ja' }).sichtbareFelder.has('hotel')).toBe(true);
            // Die Beschriftung als Antwort ist KEIN Treffer: gespeichert
            // wird nie „Yes".
            expect(sichtbarkeit(definition(labels), { teilnahme: 'Yes' }).sichtbareFelder.has('hotel')).toBe(false);
        }
    });
});

describe('spaltenLabels einer Matrix', () => {
    const gruppe = (matrix: LayoutGruppe['matrix']): FormularDefinition => ({
        fields: [jaNein({ name: 'a' }), jaNein({ name: 'b' })],
        layout: [
            {
                type: 'group',
                id: 'g1',
                ...(matrix ? { matrix } : {}),
                children: [
                    { type: 'row', columns: [['a']] },
                    { type: 'row', columns: [['b']] },
                ],
            },
        ],
    });

    it('reicht sie durch die Aufloesung', () => {
        const [aufgeloest] = layoutAufloesen(
            gruppe({ spalten: ['Ja', 'Nein'], spaltenLabels: englisch }),
        );

        expect(aufgeloest).toMatchObject({
            matrix: { spalten: ['Ja', 'Nein'], spaltenLabels: englisch },
        });
    });

    it('setzt ohne Angabe keinen Schluessel — wie bisher', () => {
        const [aufgeloest] = layoutAufloesen(gruppe({ spalten: ['Ja', 'Nein'] }));

        expect((aufgeloest as { matrix: unknown }).matrix).toEqual({ spalten: ['Ja', 'Nein'] });
    });
});

/**
 * Die Editoren pflegen die Beschriftungen NICHT — die Anwendung tut es. Sie
 * duerfen sie aber beim Bearbeiten auch nicht wegwerfen.
 */
describe('Editor-Handgriffe verlieren nichts', () => {
    const mitLabels = (): FormularDefinition => ({
        fields: [jaNein({ optionLabels: englisch })],
        layout: [
            {
                type: 'group',
                id: 'g1',
                matrix: { spalten: ['Ja', 'Nein'], spaltenLabels: englisch },
                children: [{ type: 'row', columns: [['teilnahme']] }],
            },
        ],
    });

    it('feldAendern behaelt optionLabels, auch wenn die Optionen sich aendern', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', {
            label: 'Kommst du?',
            options: ['Ja', 'Nein', 'Vielleicht'],
        });

        expect(danach.fields[0]!.optionLabels).toEqual(englisch);
    });

    it('feldAendern: eine entfernte Option nimmt ihre Beschriftung mit', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', { options: ['Ja'] });

        expect(danach.fields[0]!.optionLabels).toEqual({ Ja: 'Yes' });
    });

    it('feldAendern: eine umbenannte Option verliert ihre Beschriftung', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', { options: ['Ja', 'Nö'] });

        expect(danach.fields[0]!.optionLabels).toEqual({ Ja: 'Yes' });
    });

    it('feldAendern: bleibt keine Beschriftung, faellt der Schluessel ganz weg', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', { options: ['Vielleicht'] });

        expect('optionLabels' in danach.fields[0]!).toBe(false);
    });

    it('feldAendern: Leerraum aus dem Textfeld zaehlt nicht als Umbenennung', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', { options: ['Ja ', 'Nein', ''] });

        expect(danach.fields[0]!.optionLabels).toEqual(englisch);
    });

    it('feldAendern ohne options laesst optionLabels unangetastet', () => {
        const danach = feldAendern(mitLabels(), 'teilnahme', { required: true });

        expect(danach.fields[0]!.optionLabels).toEqual(englisch);
    });

    it('feldAendern ohne optionLabels setzt auch keine', () => {
        const ohne: FormularDefinition = { fields: [jaNein()] };
        const danach = feldAendern(ohne, 'teilnahme', { options: ['Ja'] });

        expect('optionLabels' in danach.fields[0]!).toBe(false);
    });

    it('rahmenAendern: eine entfernte Spalte nimmt ihre Beschriftung mit', () => {
        const danach = rahmenAendern(mitLabels(), 'g1', { matrix: { spalten: ['Ja', 'Egal'] } });

        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({
            spalten: ['Ja', 'Egal'],
            spaltenLabels: { Ja: 'Yes' },
        });
    });

    it('rahmenAendern: bleibt keine Spaltenbeschriftung, faellt der Schluessel ganz weg', () => {
        const danach = rahmenAendern(mitLabels(), 'g1', { matrix: { spalten: ['Gut', 'Schlecht'] } });

        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({ spalten: ['Gut', 'Schlecht'] });
    });

    it('definitionBereinigen behaelt optionLabels', () => {
        expect(definitionBereinigen(mitLabels()).fields[0]!.optionLabels).toEqual(englisch);
    });

    it('feldDuplizieren nimmt optionLabels mit', () => {
        const danach = feldDuplizieren(mitLabels(), 'teilnahme');

        expect(danach.fields[1]!.optionLabels).toEqual(englisch);
    });

    it('rahmenAendern mit neuen Spalten behaelt spaltenLabels', () => {
        const danach = rahmenAendern(mitLabels(), 'g1', {
            matrix: { spalten: ['Ja', 'Nein', 'Vielleicht'] },
        });

        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({
            spalten: ['Ja', 'Nein', 'Vielleicht'],
            spaltenLabels: englisch,
        });
    });

    it('rahmenAendern mit neuem Titel laesst die Matrix ganz', () => {
        const danach = rahmenAendern(mitLabels(), 'g1', { title: 'Anreise' });

        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({
            spalten: ['Ja', 'Nein'],
            spaltenLabels: englisch,
        });
    });

    it('rahmenAendern mit null nimmt die Matrix weiterhin ganz weg', () => {
        const danach = rahmenAendern(mitLabels(), 'g1', { matrix: null });

        expect('matrix' in (danach.layout![0] as LayoutGruppe)).toBe(false);
    });

    it('rahmenAendern ohne bisherige Matrix setzt nur die Spalten', () => {
        const ohne: FormularDefinition = {
            ...mitLabels(),
            layout: [{ type: 'group', id: 'g1', children: [{ type: 'row', columns: [['teilnahme']] }] }],
        };
        const danach = rahmenAendern(ohne, 'g1', { matrix: { spalten: ['Ja', 'Nein'] } });

        expect((danach.layout![0] as LayoutGruppe).matrix).toEqual({ spalten: ['Ja', 'Nein'] });
    });
});
