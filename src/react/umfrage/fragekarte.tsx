import { useState } from 'react';

import { regelnFuerZiel, STUFEN_MAX, STUFEN_MIN, STUFEN_VORGABE } from '../../core';
import type { FormularDefinition, FormularFeld } from '../../core';
import { useTexte } from '../sprache';
import Bedingungen from './bedingungen';
import Optionsliste from './optionsliste';
import { umfrageTexte } from './sprache';
import type { Typvorschlag } from './typwahl';

export interface Woerter {
    /** „Frage" in einer Umfrage, „Feld" in einem Anmeldeformular. */
    einzahl: string;
    mehrzahl: string;
}

interface Props {
    /** Die ganze Definition — die Bedingungen leben dort, nicht am Feld. */
    definition: FormularDefinition;
    feld: FormularFeld;
    /** Alle Fragen VOR dieser. Nur die koennen ueber sie entscheiden. */
    vorgaenger: FormularFeld[];
    onDefinition: (definition: FormularDefinition) => void;
    nummer: number;
    anzahl: number;
    woerter: Woerter;
    typen: Typvorschlag[];
    /** Die Bloecke, in die diese Frage wandern kann. */
    bloecke: Array<{ id: string; titel: string }>;
    /** In welchem Block sie steht — `null`, wenn sie frei steht. */
    aktuellerBlock: string | null;
    onBlock: (id: string | null) => void;
    /** Gesetzt, wenn dieses Feld gesperrt ist — der Text ist die Begründung. */
    sperrgrund?: string;
    onChange: (aenderungen: Partial<FormularFeld>) => void;
    onDuplizieren: () => void;
    onEntfernen: () => void;
    onHoch: () => void;
    onRunter: () => void;
}

const MIT_OPTIONEN = ['select', 'radio', 'checkboxes'];

/**
 * Eine Frage als Karte.
 *
 * Der Unterschied zur `Feldmaske` des Listen-Editors ist keine Optik, sondern
 * eine Rangfolge: Dort stehen Beschriftung und **Feldname** gleichberechtigt
 * nebeneinander. Der Feldname ist aber der Datenschlüssel, unter dem die
 * Antworten liegen — jemand, der eine Feedback-Umfrage baut, hat damit nichts
 * zu tun und soll ihn nicht sehen.
 *
 * Er steht deshalb unter „Erweitert", und er wird **nie automatisch
 * nachgezogen**, wenn sich die Frage ändert: Ein Umbenennen macht alle bereits
 * gespeicherten Antworten unauffindbar, ohne dass sichtbar etwas kaputtgeht.
 */
export default function Fragekarte({
    definition,
    feld,
    vorgaenger,
    onDefinition,
    nummer,
    anzahl,
    woerter,
    typen,
    bloecke,
    aktuellerBlock,
    onBlock,
    sperrgrund,
    onChange,
    onDuplizieren,
    onEntfernen,
    onHoch,
    onRunter,
}: Props) {
    const t = useTexte(umfrageTexte);
    const [erweitert, setErweitert] = useState(false);
    const [logikOffen, setLogikOffen] = useState(false);
    const typ = typen.find((t) => t.wert === feld.type);
    const regeln = regelnFuerZiel(definition, 'field', feld.name);

    return (
        <article className="pm-fb-frage">
            <header className="pm-fb-frage__kopf">
                <span className="pm-fb-frage__nummer">
                    {t.nummer(woerter, nummer, anzahl)}
                </span>

                <span className="pm-fb-frage__werkzeuge">
                    <button
                        type="button"
                        className="pm-fb-knopf pm-fb-knopf--still"
                        aria-label={t.nachOben(woerter, nummer)}
                        disabled={nummer === 1}
                        onClick={onHoch}
                    >
                        ↑
                    </button>
                    <button
                        type="button"
                        className="pm-fb-knopf pm-fb-knopf--still"
                        aria-label={t.nachUnten(woerter, nummer)}
                        disabled={nummer === anzahl}
                        onClick={onRunter}
                    >
                        ↓
                    </button>
                    {/*
                        Duplizieren steht neben Löschen und nicht unter
                        „Erweitert": Es ist der meistgeklickte Handgriff eines
                        Umfrage-Baukastens. Man formuliert eine gute Frage
                        einmal und variiert sie danach fünfmal.
                    */}
                    <button
                        type="button"
                        className="pm-fb-knopf pm-fb-knopf--still"
                        onClick={onDuplizieren}
                    >
                        {t.duplizieren}
                    </button>
                    <button
                        type="button"
                        className="pm-fb-knopf pm-fb-knopf--gefahr"
                        disabled={sperrgrund !== undefined}
                        title={sperrgrund}
                        onClick={onEntfernen}
                    >
                        {t.loeschen}
                    </button>
                </span>
            </header>

            {/*
                Die Begründung einer Sperre gehört sichtbar auf die Karte.

                Vorher stand sie ausschließlich im `title` des Löschen-Knopfs.
                Ein Tooltip setzt einen Mauszeiger voraus; auf dem Telefon gibt
                es keinen. Wer dort auf „Löschen" tippte, sah nichts geschehen
                und hatte keine Möglichkeit herauszufinden, warum (Bug #748).
            */}
            {sperrgrund !== undefined && (
                <p className="pm-fb-sperre">{sperrgrund}</p>
            )}

            {/*
                Die Frage selbst, groß und ohne Beschriftung darüber. Sie IST
                die Überschrift der Karte — ein Label „Beschriftung" davor wäre
                eine Zeile, die nichts sagt.
            */}
            <input
                className="pm-fb-eingabe pm-fb-frage__text"
                value={feld.label}
                placeholder={t.eingeben(woerter)}
                onChange={(e) => onChange({ label: e.target.value })}
            />

            <div className="pm-fb-maske__reihe">
                <label className="pm-fb-maske__feld">
                    <span>{t.artDerAntwort}</span>
                    <select
                        className="pm-fb-eingabe"
                        value={feld.type}
                        onChange={(e) => onChange({ type: e.target.value })}
                    >
                        {typen.map((t) => (
                            <option key={t.wert} value={t.wert}>
                                {t.label}
                            </option>
                        ))}
                    </select>
                    {typ?.wofuer && (
                        <small className="pm-fb-hinweis">{typ.wofuer}</small>
                    )}
                </label>

                <label className="pm-fb-option pm-fb-frage__pflicht">
                    <input
                        type="checkbox"
                        checked={feld.required === true}
                        onChange={(e) => onChange({ required: e.target.checked })}
                    />
                    <span>{t.pflicht}</span>
                </label>
            </div>

            {MIT_OPTIONEN.includes(feld.type) && (
                <Optionsliste
                    optionen={feld.options ?? []}
                    onChange={(options) => onChange({ options })}
                />
            )}

            {feld.type === 'scale' && (
                <div className="pm-fb-maske__reihe">
                    <label className="pm-fb-maske__feld">
                        <span>{t.stufen}</span>
                        <input
                            className="pm-fb-eingabe"
                            type="number"
                            min={STUFEN_MIN}
                            max={STUFEN_MAX}
                            value={feld.stufen ?? STUFEN_VORGABE}
                            onChange={(e) => onChange({ stufen: Number(e.target.value) })}
                        />
                    </label>
                    <label className="pm-fb-maske__feld">
                        <span>{t.darstellung}</span>
                        <select
                            className="pm-fb-eingabe"
                            value={feld.skalaDarstellung ?? 'zahlen'}
                            onChange={(e) =>
                                onChange({
                                    skalaDarstellung: e.target
                                        .value as FormularFeld['skalaDarstellung'],
                                })
                            }
                        >
                            <option value="zahlen">{t.zahlen}</option>
                            <option value="sterne">{t.sterne}</option>
                            <option value="smilies">{t.smilies}</option>
                        </select>
                    </label>
                </div>
            )}

            {feld.type === 'nps' && (
                <p className="pm-fb-hinweis">{t.npsHinweis}</p>
            )}

            <div className="pm-fb-frage__leiste">
                {/*
                    „Wann zeigen?" steht neben „Erweitert" und nicht darin: Es
                    ist eine fachliche Frage, die jemand beim Schreiben der
                    Frage hat — nicht eine Einstellung, die man einmal setzt
                    und vergisst. Die Zahl daneben macht sichtbar, dass es
                    schon eine Regel gibt, ohne dass man aufklappen muss.
                */}
                <button
                    type="button"
                    className="pm-fb-knopf pm-fb-knopf--still"
                    aria-expanded={logikOffen}
                    onClick={() => setLogikOffen(!logikOffen)}
                >
                    {t.wannZeigen}
                    {regeln.length > 0 && ` (${regeln.length})`}
                </button>

                <button
                    type="button"
                    className="pm-fb-knopf pm-fb-knopf--still"
                    aria-expanded={erweitert}
                    onClick={() => setErweitert(!erweitert)}
                >
                    {erweitert ? t.weniger : t.erweitert}
                </button>
            </div>

            {logikOffen && (
                <Bedingungen
                    definition={definition}
                    ziel={{ kind: 'field', ref: feld.name }}
                    vorgaenger={vorgaenger}
                    woerter={woerter}
                    onChange={onDefinition}
                />
            )}

            {erweitert && (
                <div className="pm-fb-frage__erweitert">
                    <label className="pm-fb-maske__feld">
                        <span>{t.hinweisUnter(woerter)}</span>
                        <input
                            className="pm-fb-eingabe"
                            value={feld.hinweis ?? ''}
                            onChange={(e) => onChange({ hinweis: e.target.value })}
                        />
                    </label>

                    <label className="pm-fb-maske__feld">
                        <span>{t.platzhalter}</span>
                        <input
                            className="pm-fb-eingabe"
                            value={feld.placeholder ?? ''}
                            onChange={(e) => onChange({ placeholder: e.target.value })}
                        />
                    </label>

                    {bloecke.length > 0 && (
                        <label className="pm-fb-maske__feld">
                            <span>{t.gehoertZumBlock}</span>
                            <select
                                className="pm-fb-eingabe"
                                // Ausdrueckliche Beschriftung: Der Hinweistext
                                // steht im selben `<label>` und wanderte sonst
                                // in den Namen des Feldes — vorgelesen waere
                                // das ein Absatz statt einer Beschriftung.
                                aria-label={t.gehoertZumBlock}
                                value={aktuellerBlock ?? ''}
                                onChange={(e) => onBlock(e.target.value || null)}
                            >
                                {/* Der leere Eintrag ist der Weg zurück. Ohne
                                    ihn wäre das Einsortieren eine
                                    Einbahnstraße. */}
                                <option value="">{t.keinem}</option>
                                {bloecke.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.titel}
                                    </option>
                                ))}
                            </select>
                            <small className="pm-fb-hinweis">
                                {t.blockRegelHinweis(woerter)}
                            </small>
                        </label>
                    )}

                    <label className="pm-fb-maske__feld">
                        <span>{t.datenschluessel}</span>
                        <input
                            className="pm-fb-eingabe"
                            value={feld.name}
                            disabled={sperrgrund !== undefined}
                            onChange={(e) => onChange({ name: e.target.value })}
                        />
                        <small className="pm-fb-hinweis">
                            {sperrgrund ?? t.datenschluesselHinweis}
                        </small>
                    </label>
                </div>
            )}
        </article>
    );
}
