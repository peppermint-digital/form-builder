import type {
    Ablaufkante,
    Bedingungsregel,
    Feldwert,
    FormularDefinition,
    FormularFeld,
    LayoutGruppe,
    LayoutKnoten,
    LayoutZeile,
    Pruefung,
    RoheDefinition,
    Vergleich,
} from './types';

/**
 * Bringt jede gespeicherte Form auf dieselbe Gestalt.
 *
 * Es gibt drei Bestaende: das Objekt mit `fields`, die nackte Feldliste aus
 * aelteren Fassungen, und gar nichts. Wer das an jeder Leseseite einzeln
 * abfaengt, vergisst es an einer — und genau die faellt dann leer aus, ohne
 * Fehlermeldung.
 */
export function definitionLesen(roh: RoheDefinition): FormularDefinition {
    if (!roh) {
        return { fields: [] };
    }

    if (Array.isArray(roh)) {
        return { fields: roh.filter(istFeld) };
    }

    const fields = Array.isArray(roh.fields) ? roh.fields.filter(istFeld) : [];
    const layout = Array.isArray(roh.layout) ? roh.layout : undefined;

    // Die drei neuen Schluessel muessen HIER durchgereicht werden.
    //
    // Der Editor liest die gespeicherte Definition durch diese Funktion und
    // schreibt spaeter zurueck, was er haelt. Wuerde hier ein Objekt aus nur
    // `fields` und `layout` gebaut, waeren die Bedingungen nach dem naechsten
    // Speichern weg — und zwar unbemerkt: ein Formular ohne Bedingungen sieht
    // aus wie ein Formular, bei dem nie welche eingestellt waren.
    const conditions = Array.isArray(roh.conditions)
        ? roh.conditions.filter(istBedingungsregel)
        : undefined;
    const flow = Array.isArray(roh.flow)
        ? roh.flow.filter(istAblaufkante)
        : undefined;
    const graph =
        typeof roh.graph === 'object' && roh.graph !== null ? roh.graph : undefined;

    return {
        fields,
        ...(layout ? { layout } : {}),
        ...(conditions && conditions.length > 0 ? { conditions } : {}),
        ...(flow && flow.length > 0 ? { flow } : {}),
        ...(graph ? { graph } : {}),
    };
}

const VERGLEICHE: readonly Vergleich[] = [
    'is',
    'is_not',
    'contains',
    'not_contains',
    'filled',
    'empty',
    'gt',
    'lt',
];

function textGefuellt(wert: unknown): wert is string {
    return typeof wert === 'string' && wert !== '';
}

function istPruefung(kandidat: unknown): kandidat is Pruefung {
    if (typeof kandidat !== 'object' || kandidat === null) {
        return false;
    }

    const pruefung = kandidat as Pruefung;

    return (
        textGefuellt(pruefung.field) &&
        VERGLEICHE.includes(pruefung.op)
    );
}

/**
 * Anders als beim Layout wird hier streng gefiltert.
 *
 * Beim Layout waere das falsch — dort liegt ein gewachsener Bestand, und eine
 * zu enge Pruefung wuerde bestehende Formulare leerraeumen. Bedingungen sind
 * neu: es gibt keinen Bestand, den eine strenge Pruefung treffen koennte.
 * Eine halbe Regel dagegen ist gefaehrlich — sie entscheidet ueber
 * Sichtbarkeit, und was sie bei fehlenden Angaben tut, waere Zufall.
 */
function istBedingungsregel(kandidat: unknown): kandidat is Bedingungsregel {
    if (typeof kandidat !== 'object' || kandidat === null) {
        return false;
    }

    const regel = kandidat as Bedingungsregel;

    return (
        textGefuellt(regel.id) &&
        typeof regel.target === 'object' &&
        regel.target !== null &&
        ['field', 'group', 'step'].includes(regel.target.kind) &&
        textGefuellt(regel.target.ref) &&
        ['show', 'hide', 'require', 'optional'].includes(regel.effect) &&
        ['all', 'any'].includes(regel.match) &&
        Array.isArray(regel.tests) &&
        regel.tests.length > 0 &&
        regel.tests.every(istPruefung)
    );
}

function istAblaufkante(kandidat: unknown): kandidat is Ablaufkante {
    if (typeof kandidat !== 'object' || kandidat === null) {
        return false;
    }

    const kante = kandidat as Ablaufkante;

    if (
        !textGefuellt(kante.id) ||
        !textGefuellt(kante.from) ||
        !textGefuellt(kante.to)
    ) {
        return false;
    }

    // Ohne Pruefungen ist die Kante der unbedingte Weg — das ist gueltig und
    // der haeufigste Fall.
    return kante.tests === undefined
        ? true
        : Array.isArray(kante.tests) && kante.tests.every(istPruefung);
}

function istFeld(kandidat: unknown): kandidat is FormularFeld {
    return (
        typeof kandidat === 'object' &&
        kandidat !== null &&
        typeof (kandidat as FormularFeld).name === 'string' &&
        (kandidat as FormularFeld).name !== ''
    );
}

/**
 * Die auswaehlbaren Werte eines Feldes, benutzbar gemacht.
 *
 * Der Baukasten speichert Optionen als `textarea.split('\n')`. Ein
 * abschliessender Zeilenumbruch — beim Tippen der Normalfall — erzeugt damit
 * einen LEEREN Eintrag. Radix lehnt ein `SelectItem` mit leerem Wert ab und
 * wirft: weisse Seite statt Formular (Connect-Bug #610).
 *
 * Der Riegel sitzt zusaetzlich beim Speichern. Hier bleibt er trotzdem, weil
 * Bestandsdaten bereits leere Eintraege enthalten koennen — ein Riegel, der
 * erst ab dem naechsten Speichern wirkt, hilft der Seite von heute nicht.
 */
export function nutzbareOptionen(feld: FormularFeld): string[] {
    const roh = Array.isArray(feld.options) ? feld.options : [];

    return [...new Set(roh.map((o) => String(o).trim()).filter((o) => o !== ''))];
}

/**
 * Der Wert als Text — die Lesart fuer alle Bausteine ausser der Liste.
 *
 * Eine Liste wird dabei NICHT zusammengefuegt, sondern zu ''. Das ist Absicht:
 * `'a,b'` in einem Textfeld sieht aus wie eine Antwort, ist aber keine, die
 * jemand gegeben hat — und beim naechsten Speichern stuende sie als Text da,
 * wo eine Liste hingehoert.
 */
export function textLesen(wert: Feldwert | null | undefined): string {
    if (wert === null || wert === undefined || Array.isArray(wert)) {
        return '';
    }

    return String(wert);
}

/**
 * Der Wert als Liste — die Lesart der Mehrfachauswahl.
 *
 * Eine einzelne Zeichenkette wird zu einer einelementigen Liste. Der Fall
 * tritt auf, wenn jemand ein `radio`-Feld nachtraeglich auf `checkboxes`
 * umstellt: Die gespeicherten Antworten sind dann Text, und ohne diesen Zweig
 * verschwaende das Kreuz beim Oeffnen der Maske stillschweigend.
 */
export function listeLesen(wert: Feldwert | null | undefined): string[] {
    if (wert === null || wert === undefined || wert === '') {
        return [];
    }

    if (Array.isArray(wert)) {
        return wert.map((e) => String(e)).filter((e) => e !== '');
    }

    return [String(wert)];
}

/** Ob bei diesem Wert ueberhaupt etwas beantwortet wurde. */
export function wertLeer(wert: Feldwert | null | undefined): boolean {
    return Array.isArray(wert) ? wert.length === 0 : (wert ?? '') === '';
}

/**
 * Die Stufen einer Skala als Zeichenketten — '1' bis n.
 *
 * Die Grenzen sind dieselben wie auf der PHP-Seite (`FormularFeld::STUFEN_*`).
 * Der Wert kommt aus einer JSON-Spalte und damit von aussen: ohne Begrenzung
 * erzeugte `stufen: 5000` fuenftausend Knoepfe im Formular.
 */
export const STUFEN_VORGABE = 5;
export const STUFEN_MIN = 2;
export const STUFEN_MAX = 11;

/**
 * Die Werte eines NPS: '0' bis '10'.
 *
 * Elf Stufen, aber NICHT `stufen: 11` — eine Skala laeuft '1'…'n' und kann
 * keine Null ausdruecken. Das ist kein Schoenheitsfehler: Promotor ist 9–10,
 * Detraktor 0–6. Auf 1–11 verschoben stimmt keine der beiden Schwellen, und
 * „8,0 von 11" ist keine Zahl, die ein Kunde kennt.
 *
 * Der ganze Wert eines NPS liegt darin, dass er branchenweit dieselbe Skala
 * hat. Eine eigene waere ein Wert, der aussieht wie ein NPS und keiner ist.
 */
export const NPS_WERTE: string[] = Array.from({ length: 11 }, (_, i) => String(i));

/** Die Grenze, ab der jemand als Promotor zaehlt. */
export const NPS_PROMOTOR_AB = 9;

/** Die Grenze, bis zu der jemand als Detraktor zaehlt. */
export const NPS_DETRAKTOR_BIS = 6;

export function stufenwerte(feld: FormularFeld): string[] {
    // Ein NPS hat feste Werte. Sie kommen nicht aus `stufen` — sonst koennte
    // jemand im Baukasten eine Sieben-Punkte-Skala daraus machen und die
    // Auswertung rechnete weiter mit den NPS-Schwellen.
    if (feld.type === 'nps') {
        return NPS_WERTE;
    }

    const roh = Number(feld.stufen);
    const anzahl = Number.isFinite(roh)
        ? Math.max(STUFEN_MIN, Math.min(STUFEN_MAX, Math.trunc(roh)))
        : STUFEN_VORGABE;

    return Array.from({ length: anzahl }, (_, i) => String(i + 1));
}

/**
 * Ob dieser Feldtyp seine Beschriftung selbst zeichnet.
 *
 * Ankreuzfelder setzen den Text neben das Kaestchen, nicht darueber. Die
 * Schleife aussen darf dann kein zweites Label malen, sonst steht es doppelt.
 * Die Regel haengt am Typ und gehoert deshalb hierher — wer sie in jeder Maske
 * neu beruecksichtigen muss, vergisst sie, und es faellt erst im Browser auf.
 *
 * `hotel_booking` stand hier urspruenglich fest verdrahtet. Das ist ein Typ,
 * den nur Peppermint Connect kennt — in einem Paket, das mehrere Produkte
 * benutzen, hat er nichts zu suchen. Produkteigene Typen melden ihre Regel
 * jetzt selbst an.
 */
export function labelStehtImFeld(
    typ: string,
    eigeneMitLabelImFeld: string[] = [],
): boolean {
    return typ === 'checkbox' || eigeneMitLabelImFeld.includes(typ);
}

/** Eine Zeile mit aufgeloesten Feldern statt mit Namen. */
export interface AufgeloesteZeile {
    type: 'row';
    columns: FormularFeld[][];
}

export interface AufgeloesterAbschnitt {
    type: 'section';
    title: string;
    description?: string;
}

export interface AufgeloesteGruppe {
    type: 'group';
    id: string;
    title?: string;
    description?: string;
    /** Gesetzt, wenn die Gruppe als Matrix gezeichnet werden soll. */
    matrix?: { spalten: string[]; spaltenLabels?: Record<string, string> };
    children: AufgeloesterKnoten[];
}

export interface AufgeloesterSchrittknoten {
    type: 'step';
    id: string;
    title?: string;
    description?: string;
    children: AufgeloesterKnoten[];
}

export type AufgeloesterKnoten =
    | AufgeloesteZeile
    | AufgeloesterAbschnitt
    | AufgeloesteGruppe
    | AufgeloesterSchrittknoten;

/**
 * Uebersetzt Definition und Layout in das, was gerendert wird.
 *
 * Fuenf Regeln, jede davon gegen einen konkreten Ausfall:
 *
 * 1. **Kein Layout** → alles einspaltig in der Reihenfolge von `fields`. Genau
 *    die Darstellung von vor der Layout-Ebene, damit Bestandsformulare ohne
 *    Migration weiterlaufen.
 * 2. **Feld in `fields`, aber in keiner Spalte** → hinten anhaengen. Ein Feld
 *    darf niemals unsichtbar werden, nur weil das Layout es nicht kennt; sonst
 *    verschwindet ein Pflichtfeld lautlos aus dem Formular. Gilt auch bei
 *    Schritten: das Feld landet dann auf der letzten Seite, nicht nirgends.
 * 3. **Spalte verweist auf einen unbekannten Namen** → ueberspringen. Passiert
 *    nach jedem Loeschen eines Feldes.
 * 4. **Derselbe Name mehrfach im Layout** → nur das erste Vorkommen. Zwei
 *    Eingabefelder auf denselben Datenschluessel wuerden sich gegenseitig
 *    ueberschreiben, und welches gewinnt, waere Zufall. Der Zaehler laeuft
 *    ueber den GANZEN Baum, nicht je Gruppe.
 * 5. **Knoten, mit dem hier niemand rechnet** → ueberspringen. Vorher griff
 *    der Rueckfall blind auf `columns` zu; ein Knoten ohne Spalten riss damit
 *    die ganze Seite mit, statt nur sich selbst.
 */
export interface AufloesungsOptionen {
    /**
     * Leere Rahmen behalten.
     *
     * Fuer den EDITOR wahr, fuer das Formular falsch. Der Unterschied ist
     * kein Detail: wer eine Gruppe anlegt, hat sie zuerst leer, und ein
     * Rahmen, der erst beim ersten Feld erscheint, ist nicht zu bedienen. Im
     * fertigen Formular waere derselbe Rahmen dagegen eine leere Umrandung
     * mit Ueberschrift.
     */
    leereRahmenBehalten?: boolean;
}

export function layoutAufloesen(
    definition: FormularDefinition,
    optionen: AufloesungsOptionen = {},
): AufgeloesterKnoten[] {
    const { fields } = definition;
    const nachName = new Map(fields.map((feld) => [feld.name, feld]));
    const verbraucht = new Set<string>();

    const knoten = knotenAufloesen(
        definition.layout ?? [],
        nachName,
        verbraucht,
        optionen,
    );

    for (const feld of fields) {
        if (!verbraucht.has(feld.name)) {
            knoten.push({ type: 'row', columns: [[feld]] });
        }
    }

    return knoten;
}

function knotenAufloesen(
    liste: LayoutKnoten[],
    nachName: Map<string, FormularFeld>,
    verbraucht: Set<string>,
    optionen: AufloesungsOptionen,
): AufgeloesterKnoten[] {
    const aufgeloest: AufgeloesterKnoten[] = [];

    for (const eintrag of liste) {
        if (typeof eintrag !== 'object' || eintrag === null) {
            continue;
        }

        if (eintrag.type === 'section') {
            aufgeloest.push({
                type: 'section',
                title: eintrag.title,
                ...(eintrag.description ? { description: eintrag.description } : {}),
            });
            continue;
        }

        if (eintrag.type === 'group' || eintrag.type === 'step') {
            const children = knotenAufloesen(
                Array.isArray(eintrag.children) ? eintrag.children : [],
                nachName,
                verbraucht,
                optionen,
            );

            // Ein Rahmen ohne Inhalt ist im Formular eine Luecke, bei einem
            // Schritt sogar eine leere Seite mit Weiter-Schaltflaeche. Beides
            // entsteht, sobald jemand die Felder darin loescht.
            //
            // Im Editor gilt das Gegenteil: dort ist ein frisch angelegter
            // Rahmen immer leer, und einer, der erst beim ersten Feld
            // erscheint, laesst sich nicht befuellen.
            if (children.length === 0 && !optionen.leereRahmenBehalten) {
                continue;
            }

            aufgeloest.push({
                type: eintrag.type,
                id: eintrag.id,
                ...(eintrag.title ? { title: eintrag.title } : {}),
                ...(eintrag.description ? { description: eintrag.description } : {}),
                ...(eintrag.type === 'group' ? matrixAus(eintrag) : {}),
                children,
            });
            continue;
        }

        if (!Array.isArray((eintrag as LayoutZeile).columns)) {
            continue;
        }

        const columns = (eintrag as LayoutZeile).columns
            .map((spalte) =>
                (Array.isArray(spalte) ? spalte : [])
                    .filter((name) => {
                        if (verbraucht.has(name) || !nachName.has(name)) {
                            return false;
                        }
                        verbraucht.add(name);

                        return true;
                    })
                    .map((name) => nachName.get(name)!),
            )
            .filter((spalte) => spalte.length > 0);

        // Eine Zeile, deren Felder alle geloescht wurden, hinterlaesst sonst
        // eine Luecke im Formular.
        if (columns.length > 0) {
            aufgeloest.push({ type: 'row', columns });
        }
    }

    return aufgeloest;
}

/** Ein Schritt mit seinem aufgeloesten Inhalt. */
export interface AufgeloesterSchritt {
    id: string;
    title?: string;
    description?: string;
    knoten: AufgeloesterKnoten[];
    /**
     * Wahr, wenn dieser Schritt nicht in der Definition stand.
     *
     * Ein einstufiges Formular bekommt hier einen impliziten Schritt, damit
     * die Zeichenseite nur EINEN Fall kennt. Sie darf ihn aber nicht
     * beschriften oder eine Fortschrittsanzeige daraus bauen — sonst
     * verwandelt sich jedes bestehende Formular in „Schritt 1 von 1".
     */
    implizit?: boolean;
}

/**
 * Die Seiten des Formulars, in Reihenfolge.
 *
 * Steht auf oberster Ebene kein Schritt, ist alles EIN impliziter Schritt —
 * die Darstellung von vor dieser Ebene.
 *
 * Ein loser Knoten neben Schritten faellt an den zuletzt eroeffneten Schritt;
 * steht er vor dem ersten, entsteht ein impliziter Schritt davor. Das ist
 * bewusst tolerant statt streng: ein Knoten, den niemand einer Seite
 * zugeordnet hat, verschwindet sonst aus dem Formular, ohne dass etwas
 * fehlschlaegt.
 */
export function schritteAufloesen(
    definition: FormularDefinition,
): AufgeloesterSchritt[] {
    const knoten = layoutAufloesen(definition);

    if (!knoten.some((eintrag) => eintrag.type === 'step')) {
        return [{ id: 'schritt-1', knoten, implizit: true }];
    }

    const schritte: AufgeloesterSchritt[] = [];

    for (const eintrag of knoten) {
        if (eintrag.type === 'step') {
            schritte.push({
                id: eintrag.id,
                ...(eintrag.title ? { title: eintrag.title } : {}),
                ...(eintrag.description ? { description: eintrag.description } : {}),
                knoten: eintrag.children,
            });
            continue;
        }

        if (schritte.length === 0) {
            schritte.push({ id: 'schritt-1', knoten: [], implizit: true });
        }

        schritte[schritte.length - 1]!.knoten.push(eintrag);
    }

    return schritte;
}

/**
 * Alle Felder eines Layouts in Anzeigereihenfolge.
 *
 * Fuer alles, was die Felder braucht, aber nicht die Zeilen: Validierung,
 * Vorbefuellung, Export. Steigt in Gruppen und Schritte hinab — ein Feld in
 * einer Gruppe ist ein Feld des Formulars.
 */
export function felderInReihenfolge(
    definition: FormularDefinition,
): FormularFeld[] {
    return felderAusKnoten(layoutAufloesen(definition));
}

/**
 * Die Matrix-Angabe einer Gruppe — oder nichts.
 *
 * Bewusst streng: Ohne mindestens ZWEI Spalten ist es keine Matrix, sondern
 * eine Gruppe mit einer Ueberschrift. Eine Tabelle mit einer Spalte zu
 * zeichnen sieht aus wie ein Fehler, und der Zusammenhang zur leeren
 * Spaltenliste ist von aussen nicht zu sehen.
 *
 * Faellt die Angabe hier weg, stehen die Fragen untereinander statt
 * nebeneinander — vollstaendig, nur unschoener. Das ist die Zusage, die das
 * Layout ueberhaupt wegwerfbar macht.
 */
function matrixAus(gruppe: LayoutGruppe): {
    matrix?: { spalten: string[]; spaltenLabels?: Record<string, string> };
} {
    const roh = gruppe.matrix?.spalten;

    if (!Array.isArray(roh)) {
        return {};
    }

    const spalten = [
        ...new Set(roh.map((s) => String(s).trim()).filter((s) => s !== '')),
    ];

    if (spalten.length < 2) {
        return {};
    }

    const labels = gruppe.matrix?.spaltenLabels;

    return {
        matrix: {
            spalten,
            ...(labels !== undefined && labels !== null ? { spaltenLabels: labels } : {}),
        },
    };
}

/**
 * Die Anzeige zu einem Wert aus einer Zuordnung `wert → anzeige` — oder der
 * Wert selbst.
 *
 * Streng, weil die Zuordnung aus gespeichertem JSON kommt: Nur ein EIGENER
 * Eintrag, der ein nicht-leerer Text ist, zaehlt. Ohne `Object.hasOwn` hiesse
 * eine Option „constructor" ploetzlich wie eine Funktion, und ein leerer
 * Eintrag liesse einen Auswahlknopf ohne Beschriftung stehen.
 *
 * Ein Array ist auch erlaubt: PHP macht aus den Schluesseln „0", „1" … Zahlen
 * und schreibt die Zuordnung dann als Liste — `liste['1']` trifft trotzdem.
 */
export function anzeigeVon(
    labels: Record<string, string> | undefined | null,
    wert: string,
): string {
    if (labels === undefined || labels === null || typeof labels !== 'object') {
        return wert;
    }

    if (!Object.prototype.hasOwnProperty.call(labels, wert)) {
        return wert;
    }

    const label = labels[wert];

    return typeof label === 'string' && label.trim() !== '' ? label : wert;
}

function felderAusKnoten(knoten: AufgeloesterKnoten[]): FormularFeld[] {
    return knoten.flatMap((eintrag) => {
        if (eintrag.type === 'row') {
            return eintrag.columns.flat();
        }

        if (eintrag.type === 'group' || eintrag.type === 'step') {
            return felderAusKnoten(eintrag.children);
        }

        return [];
    });
}

/** Das Gegenstueck zu `layoutAufloesen` fuer den Editor. */
export function zeileAusFeldern(namen: string[][]): LayoutZeile {
    return { type: 'row', columns: namen };
}

/** Eine Option, wie sie angezeigt wird. */
export interface AnzeigeOption {
    wert: string;
    label: string;
    /** Wahr, wenn dieser Wert nur noch da ist, weil er gespeichert war. */
    bestandswert?: boolean;
}

/**
 * Die Optionen eines Feldes, ergaenzt um einen gespeicherten Fremdwert.
 *
 * Ein Wert, der nicht (mehr) zur Auswahl steht, muss sichtbar bleiben — sonst
 * zeigt die Maske ein leeres Feld, und das naechste Speichern wirft den Wert
 * stillschweigend weg. Es faellt niemandem auf: Die Maske sieht aus, als waere
 * dort nie etwas gewesen.
 *
 * Vorkommen in der Praxis: Angaben aus einem CSV-Import und Optionen, die nach
 * der Anmeldung umbenannt wurden.
 *
 * Steht bewusst hier und nicht in der React-Schicht: die Regel gehoert zum
 * Feldvertrag, nicht zur Darstellung. Zweimal geschrieben waere sie zweimal
 * zu pflegen.
 */
/**
 * Dasselbe fuer eine Mehrfachauswahl: mehrere Werte koennen aus der Liste
 * gefallen sein, und jeder davon muss sichtbar bleiben.
 *
 * Ueber `optionenMitBestandswert` in einer Schleife ginge es nicht — die
 * Funktion haengt IHREN Bestandswert jedes Mal hinten an und wuesste nichts
 * von den anderen. Man bekaeme die vorhandenen Optionen n-mal.
 */
export function optionenMitBestandswerten(
    feld: FormularFeld,
    werte: string[],
    hinweis = '(nicht mehr zur Auswahl)',
): AnzeigeOption[] {
    const optionen = nutzbareOptionen(feld);
    const anzeige: AnzeigeOption[] = optionen.map((o) => ({
        wert: o,
        label: anzeigeVon(feld.optionLabels, o),
    }));

    const fremde = werte.filter(
        (wert) => wert !== '' && !optionen.includes(wert),
    );

    return [
        ...anzeige,
        ...[...new Set(fremde)].map((wert) => ({
            wert,
            label: `${wert} ${hinweis}`.trim(),
            bestandswert: true,
        })),
    ];
}

export function optionenMitBestandswert(
    feld: FormularFeld,
    wert: string,
    hinweis = '(nicht mehr zur Auswahl)',
): AnzeigeOption[] {
    const optionen = nutzbareOptionen(feld);
    const anzeige: AnzeigeOption[] = optionen.map((o) => ({
        wert: o,
        label: anzeigeVon(feld.optionLabels, o),
    }));

    // Ohne Optionsliste gibt es nichts, wovon der Wert abweichen koennte.
    if (wert === '' || optionen.length === 0 || optionen.includes(wert)) {
        return anzeige;
    }

    return [
        ...anzeige,
        { wert, label: `${wert} ${hinweis}`.trim(), bestandswert: true },
    ];
}
