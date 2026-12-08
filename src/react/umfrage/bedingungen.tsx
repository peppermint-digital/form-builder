import {
    pruefungAendern,
    pruefungAnlegen,
    pruefungEntfernen,
    regelAendern,
    regelAnlegen,
    regelEntfernen,
    regelnFuerZiel,
    type Bedingungsregel,
    type FormularDefinition,
    type FormularFeld,
    type Vergleich,
    type Wirkung,
} from '../../core';
import { useTexte } from '../sprache';
import type { Woerter } from './fragekarte';
import { umfrageTexte } from './sprache';

/**
 * Die Vergleiche in der Sprache, in der jemand die Frage stellt.
 *
 * „is" ist der gespeicherte Wert; „ist gleich" ist das, was man meint (die
 * Beschriftungen stehen im Woerterbuch). Die Reihenfolge folgt der
 * Haeufigkeit, nicht dem Alphabet — `is` steht oben, weil „wenn Antwort X"
 * die Regel ist, die fast jeder zuerst baut.
 */
const VERGLEICHE: Array<{ wert: Vergleich; ohneWert?: boolean }> = [
    { wert: 'is' },
    { wert: 'is_not' },
    { wert: 'contains' },
    { wert: 'not_contains' },
    { wert: 'filled', ohneWert: true },
    { wert: 'empty', ohneWert: true },
    { wert: 'gt' },
    { wert: 'lt' },
];

const WIRKUNGEN: Wirkung[] = ['show', 'hide', 'require', 'optional'];

interface Props {
    definition: FormularDefinition;
    /**
     * Worum es geht — eine Frage oder ein ganzer Block.
     *
     * Ein Block ist der Grund, warum das hier nicht nur Felder kennt: „Wenn
     * Nein, dann zeige DIESE VIER Fragen" ist mit vier Regeln zwar moeglich,
     * aber viermal dieselbe Arbeit — und beim naechsten Umbau vergisst man
     * eine davon.
     */
    ziel: { kind: 'field' | 'group'; ref: string };
    /** Alle Felder VOR dem Ziel — nur die koennen darueber entscheiden. */
    vorgaenger: FormularFeld[];
    woerter: Woerter;
    onChange: (definition: FormularDefinition) => void;
}

/**
 * Bedingungen an der Frage, nicht an einer Kante.
 *
 * Der Unterschied zur Struktur-Ansicht ist die Frage, die man stellt: Dort
 * zieht man eine Verbindung und sieht den ganzen Bogen. Hier steht an jeder
 * Frage, **wovon sie abhängt** — und das ist die Frage, die jemand hat,
 * während er die Frage schreibt.
 *
 * Beides bearbeitet dieselben `conditions`. Es gibt keine zweite Wahrheit.
 *
 * ## Warum nur Vorgänger
 *
 * Eine Frage kann nur von etwas abhängen, das der Befragte schon beantwortet
 * hat. Eine Bedingung auf eine spätere Frage wäre im Formular nie erfüllt —
 * sie sähe im Editor plausibel aus und täte nie etwas. Der Kern würde sie
 * annehmen; die Auswahl hier bietet sie gar nicht erst an.
 */
export default function Bedingungen({
    definition,
    ziel,
    vorgaenger,
    woerter,
    onChange,
}: Props) {
    const t = useTexte(umfrageTexte);
    const istBlock = ziel.kind === 'group';
    const regeln = regelnFuerZiel(definition, ziel.kind, ziel.ref);

    if (vorgaenger.length === 0) {
        return (
            <p className="pm-fb-hinweis">
                {istBlock ? t.blockGanzOben : t.ersteFrage(woerter)}
            </p>
        );
    }

    return (
        <div className="pm-fb-bedingungen">
            {regeln.length === 0 && (
                <p className="pm-fb-hinweis">{t.immerGezeigt}</p>
            )}

            {regeln.map((regel) => (
                <Regelzeile
                    key={regel.id}
                    regel={regel}
                    vorgaenger={vorgaenger}
                    definition={definition}
                    onChange={onChange}
                />
            ))}

            <button
                type="button"
                className="pm-fb-knopf"
                onClick={() =>
                    onChange(regelAnlegen(definition, vorgaenger[0]!.name, ziel))
                }
            >
                {t.bedingungAnlegen}
            </button>

            {/*
                Der Satz steht hier und nicht in der Hilfe: Eine `show`-Regel
                dreht die Vorgabe um. Sobald es eine gibt, ist die Frage
                verborgen, bis eine davon zutrifft — sonst wäre „zeige X, wenn
                Y" wirkungslos, X wäre ja ohnehin schon sichtbar. Wer das nicht
                weiß, legt zwei Regeln an und wundert sich, dass die Frage
                verschwindet.
            */}
            {regeln.some((regel) => regel.effect === 'show') && (
                <p className="pm-fb-hinweis">{t.zeigenVerborgen(woerter, istBlock)}</p>
            )}
        </div>
    );
}

function Regelzeile({
    regel,
    vorgaenger,
    definition,
    onChange,
}: {
    regel: Bedingungsregel;
    vorgaenger: FormularFeld[];
    definition: FormularDefinition;
    onChange: (definition: FormularDefinition) => void;
}) {
    const t = useTexte(umfrageTexte);

    return (
        <div className="pm-fb-regel">
            <div className="pm-fb-regel__kopf">
                <select
                    className="pm-fb-eingabe pm-fb-eingabe--schmal"
                    value={regel.effect}
                    aria-label={t.wirkung}
                    onChange={(e) =>
                        onChange(
                            regelAendern(definition, regel.id, {
                                effect: e.target.value as Wirkung,
                            }),
                        )
                    }
                >
                    {WIRKUNGEN.map((w) => (
                        <option key={w} value={w}>
                            {t.wirkungen[w]}
                        </option>
                    ))}
                </select>

                <span>{t.wenn}</span>

                {regel.tests.length > 1 && (
                    <select
                        className="pm-fb-eingabe pm-fb-eingabe--schmal"
                        value={regel.match}
                        aria-label={t.verknuepfung}
                        onChange={(e) =>
                            onChange(
                                regelAendern(definition, regel.id, {
                                    match: e.target.value as 'all' | 'any',
                                }),
                            )
                        }
                    >
                        <option value="all">{t.alleZutreffen}</option>
                        <option value="any">{t.einesZutrifft}</option>
                    </select>
                )}

                <button
                    type="button"
                    className="pm-fb-knopf pm-fb-knopf--gefahr"
                    onClick={() => onChange(regelEntfernen(definition, regel.id))}
                >
                    {t.bedingungLoeschen}
                </button>
            </div>

            {regel.tests.map((pruefung, index) => {
                const vergleich = VERGLEICHE.find((v) => v.wert === pruefung.op);
                const quelle = vorgaenger.find((f) => f.name === pruefung.field);
                const optionen = quelle?.options ?? [];

                return (
                    <div key={index} className="pm-fb-regel__pruefung">
                        <select
                            className="pm-fb-eingabe"
                            value={pruefung.field}
                            aria-label={t.frage}
                            onChange={(e) =>
                                onChange(
                                    pruefungAendern(definition, regel.id, index, {
                                        field: e.target.value,
                                    }),
                                )
                            }
                        >
                            {/*
                                Ein gespeichertes Feld, das nicht mehr Vorgänger
                                ist — etwa nach dem Verschieben —, bleibt in der
                                Liste. Sonst zeigte die Auswahl etwas anderes an,
                                als in der Regel steht, und das nächste Speichern
                                änderte sie unbemerkt.
                            */}
                            {quelle === undefined && (
                                <option value={pruefung.field}>
                                    {t.stehtNichtDavor(pruefung.field)}
                                </option>
                            )}
                            {vorgaenger.map((f) => (
                                <option key={f.name} value={f.name}>
                                    {f.label || f.name}
                                </option>
                            ))}
                        </select>

                        <select
                            className="pm-fb-eingabe pm-fb-eingabe--schmal"
                            value={pruefung.op}
                            aria-label={t.vergleich}
                            onChange={(e) =>
                                onChange(
                                    pruefungAendern(definition, regel.id, index, {
                                        op: e.target.value as Vergleich,
                                    }),
                                )
                            }
                        >
                            {VERGLEICHE.map((v) => (
                                <option key={v.wert} value={v.wert}>
                                    {t.vergleiche[v.wert]}
                                </option>
                            ))}
                        </select>

                        {!vergleich?.ohneWert &&
                            (optionen.length > 0 ? (
                                // Bei einer Auswahlfrage die Optionen anbieten
                                // statt tippen zu lassen: Ein Tippfehler
                                // erzeugt eine Regel, die im Editor richtig
                                // aussieht und im Formular nie zutrifft.
                                <select
                                    className="pm-fb-eingabe"
                                    value={pruefung.value ?? ''}
                                    aria-label={t.wert}
                                    onChange={(e) =>
                                        onChange(
                                            pruefungAendern(definition, regel.id, index, {
                                                value: e.target.value,
                                            }),
                                        )
                                    }
                                >
                                    <option value="">{t.waehlen}</option>
                                    {optionen
                                        .filter((o) => o.trim() !== '')
                                        .map((o) => (
                                            <option key={o} value={o}>
                                                {o}
                                            </option>
                                        ))}
                                </select>
                            ) : (
                                <input
                                    className="pm-fb-eingabe"
                                    value={pruefung.value ?? ''}
                                    aria-label={t.wert}
                                    onChange={(e) =>
                                        onChange(
                                            pruefungAendern(definition, regel.id, index, {
                                                value: e.target.value,
                                            }),
                                        )
                                    }
                                />
                            ))}

                        <button
                            type="button"
                            className="pm-fb-knopf pm-fb-knopf--still"
                            aria-label={t.pruefungEntfernen}
                            onClick={() =>
                                onChange(pruefungEntfernen(definition, regel.id, index))
                            }
                        >
                            ✕
                        </button>
                    </div>
                );
            })}

            <button
                type="button"
                className="pm-fb-knopf pm-fb-knopf--still"
                onClick={() =>
                    onChange(pruefungAnlegen(definition, regel.id, vorgaenger[0]!.name))
                }
            >
                {t.nochEinePruefung}
            </button>
        </div>
    );
}
