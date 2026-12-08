<?php

namespace Peppermint\FormBuilder\Regeln;

use Peppermint\FormBuilder\Contracts\BelegteFeldnamen;
use Peppermint\FormBuilder\Data\FormularDefinition;

/**
 * Die Waechter ueber einer Formular-Definition.
 *
 * Sie stehen zwischen dem Baukasten und der Datenbank, weil ein Formular
 * gleichzeitig zwei Dinge ist: eine Oberflaeche, die man frei gestalten
 * koennen soll, und ein Datenvertrag, den man nicht brechen darf. Jede Regel
 * hier verteidigt die zweite Eigenschaft gegen die erste.
 */
class DefinitionPruefer
{
    /**
     * Die Meldungen je Sprache — als sprintf-Vorlagen.
     *
     * Deutsch ist die Vorgabe und bleibt Wort fuer Wort, wie es war: Eine
     * Anwendung, die keine Sprache angibt, sieht dieselben Saetze wie vorher.
     * Nur `en` schaltet um.
     */
    private const MELDUNGEN = [
        'de' => [
            'keine_quellen' => 'Das Feld „%s" soll aus „%s" vorbelegt werden, aber hier stehen keine Quellen zur Verfuegung.',
            'unbekannte_quelle' => 'Das Feld „%s" soll aus „%s" vorbelegt werden — diese Quelle gibt es nicht. Verfuegbar: %s.',
            'pflichtfeld' => 'Das Formular braucht ein Feld mit dem Namen „%s". %s',
            'typ' => 'Das Feld „%s" muss vom Typ „%s" sein.',
            'namensfeld' => 'Das Formular braucht ein Feld, das den Teilnehmer benennt (%s). '
                .'Ohne das bleibt jede Liste leer.',
            'name_zitiert' => '„%s"',
            'doppelt' => 'Diese Feldnamen kommen mehrfach vor: %s. Jeder Name darf nur einmal vergeben werden.',
            'belegt' => 'Das Feld „%s" trägt bereits Daten aus %d %s. Sein Schlüssel lässt sich '
                .'deshalb nicht mehr ändern oder entfernen — die Werte wären danach nicht '
                .'mehr auffindbar. Die Beschriftung kannst du frei ändern.',
            'eintrag' => 'Eintrag',
            'eintraege' => 'Einträgen',
        ],
        'en' => [
            'keine_quellen' => 'The field “%s” is meant to be prefilled from “%s”, but no sources are available here.',
            'unbekannte_quelle' => 'The field “%s” is meant to be prefilled from “%s” — that source does not exist. Available: %s.',
            'pflichtfeld' => 'The form needs a field named “%s”. %s',
            'typ' => 'The field “%s” must be of type “%s”.',
            'namensfeld' => 'The form needs a field that names the participant (%s). '
                .'Without it, every list stays empty.',
            'name_zitiert' => '“%s”',
            'doppelt' => 'These field names occur more than once: %s. Each name may only be used once.',
            'belegt' => 'The field “%s” already holds data from %d %s. Its key can therefore no longer '
                .'be changed or removed — the values could no longer be found afterwards. '
                .'You can change the label freely.',
            'eintrag' => 'entry',
            'eintraege' => 'entries',
        ],
    ];

    /**
     * @param  array<string, array{type?: string, begruendung?: string}>  $pflichtfelder
     * @param  array<int, string>  $namensfelder
     * @param  array<int, string>  $quellen  Erlaubte Vorbelegungs-Quellen. Leer = der
     *                                       Host bietet keine an, dann darf auch keine
     *                                       gesetzt sein.
     */
    public function __construct(
        private readonly array $pflichtfelder = [],
        private readonly array $namensfelder = [],
        private readonly array $quellen = [],
    ) {}

    /**
     * Prueft eine neue Definition — gegen die bisherige, wenn es eine gibt.
     *
     * @param  string  $locale  Sprache der Meldungen: `en` oder — Vorgabe — Deutsch.
     * @return array<int, string> Meldungen; leeres Array heisst: in Ordnung.
     */
    public function pruefen(
        FormularDefinition $neu,
        ?FormularDefinition $bisher = null,
        ?BelegteFeldnamen $belegung = null,
        string $locale = 'de',
    ): array {
        if ($neu->istLeer()) {
            return [];
        }

        $t = self::MELDUNGEN[$locale === 'en' ? 'en' : 'de'];

        return array_merge(
            $this->pflichtfelderPruefen($neu, $t),
            $this->namensfeldPruefen($neu, $t),
            $this->doppelteNamenPruefen($neu, $t),
            $this->verwaisendeFelderPruefen($neu, $bisher, $belegung, $t),
            $this->quellenPruefen($neu, $t),
        );
    }

    /**
     * Eine Quelle, die der Host nicht kennt, belegt nichts vor — und sagt es
     * niemandem.
     *
     * Das ist der stillste Fehler, den dieses Feld haben kann: Das Formular
     * sieht richtig aus, das Feld bleibt beim Oeffnen leer, und der Anwender
     * haelt das fuer die Absicht. Ein Tippfehler in `order.delivery_date` faellt
     * sonst erst auf, wenn jemand das Datum zum zwanzigsten Mal abgetippt hat.
     *
     * @param  array<string, string>  $t
     * @return array<int, string>
     */
    private function quellenPruefen(FormularDefinition $neu, array $t): array
    {
        $meldungen = [];

        foreach ($neu->felder as $feld) {
            if ($feld->quelle === null || in_array($feld->quelle, $this->quellen, true)) {
                continue;
            }

            $meldungen[] = $this->quellen === []
                ? sprintf(
                    $t['keine_quellen'],
                    $feld->name,
                    $feld->quelle,
                )
                : sprintf(
                    $t['unbekannte_quelle'],
                    $feld->name,
                    $feld->quelle,
                    implode(', ', $this->quellen),
                );
        }

        return $meldungen;
    }

    /**
     * @param  array<string, string>  $t
     * @return array<int, string>
     */
    private function pflichtfelderPruefen(FormularDefinition $neu, array $t): array
    {
        $meldungen = [];

        foreach ($this->pflichtfelder as $name => $vorgabe) {
            $feld = $neu->feld($name);

            if (! $feld) {
                $meldungen[] = trim(sprintf(
                    $t['pflichtfeld'],
                    $name,
                    $vorgabe['begruendung'] ?? '',
                ));

                continue;
            }

            // Der Typ ist nicht schmueckendes Beiwerk: ein Textfeld namens
            // „email" liesse jede Eingabe durch, und die Bestaetigungsmail
            // ginge an eine Zeichenkette, die keine Adresse ist.
            $erwartet = $vorgabe['type'] ?? null;

            if (is_string($erwartet) && $feld->type !== $erwartet) {
                $meldungen[] = sprintf(
                    $t['typ'],
                    $name,
                    $erwartet,
                );
            }
        }

        return $meldungen;
    }

    /**
     * @param  array<string, string>  $t
     * @return array<int, string>
     */
    private function namensfeldPruefen(FormularDefinition $neu, array $t): array
    {
        if ($this->namensfelder === []) {
            return [];
        }

        $vorhanden = array_map('mb_strtolower', $neu->feldnamen());
        $gesucht = array_map('mb_strtolower', $this->namensfelder);

        if (array_intersect($vorhanden, $gesucht) !== []) {
            return [];
        }

        return [sprintf(
            $t['namensfeld'],
            implode(', ', array_map(fn (string $n): string => sprintf($t['name_zitiert'], $n), $this->namensfelder)),
        )];
    }

    /**
     * @param  array<string, string>  $t
     * @return array<int, string>
     */
    private function doppelteNamenPruefen(FormularDefinition $neu, array $t): array
    {
        $zaehlung = array_count_values($neu->feldnamen());
        $doppelt = array_keys(array_filter($zaehlung, fn (int $n): bool => $n > 1));

        if ($doppelt === []) {
            return [];
        }

        // Zwei Felder mit demselben Namen ueberschreiben sich in den
        // gespeicherten Antworten; welches gewinnt, waere Zufall.
        return [sprintf(
            $t['doppelt'],
            implode(', ', $doppelt),
        )];
    }

    /**
     * Verhindert, dass ein Feldschluessel unter vorhandenen Daten weggezogen wird.
     *
     * Die gespeicherten Antworten haengen am Feldnamen. Verschwindet der Name
     * aus der Definition — umbenannt oder geloescht —, sind alle Werte
     * schlagartig unauffindbar: Listen zeigen Luecken, Ausdrucke bleiben leer,
     * Vorbefuellung greift nicht mehr. Nichts daran ist sichtbar, es faellt
     * erst auf, wenn jemand eine Liste ansieht.
     *
     * Genau das ist am 18.08.2026 in Peppermint Connect mit dem Feld „Termin"
     * passiert: entfernt, 429 Werte lagen danach ohne Ziel in der Datenbank.
     *
     * Bewusst eine Sperre und kein Mitziehen: die Daten mitwandern zu lassen
     * hiesse, dass jedes Speichern des Formulars stillschweigend alle
     * Antworten umschreibt — eine schwere Nebenwirkung an einer Stelle, an der
     * niemand sie erwartet, und im Fehlerfall schwer zurueckzudrehen.
     *
     * Das LABEL bleibt frei aenderbar. Genau dafuer ist die Trennung von
     * `name` und `label` da.
     *
     * @param  array<string, string>  $t
     * @return array<int, string>
     */
    private function verwaisendeFelderPruefen(
        FormularDefinition $neu,
        ?FormularDefinition $bisher,
        ?BelegteFeldnamen $belegung,
        array $t,
    ): array {
        if (! $bisher instanceof FormularDefinition || ! $belegung instanceof BelegteFeldnamen) {
            return [];
        }

        $entfallen = array_values(array_diff($bisher->feldnamen(), $neu->feldnamen()));

        if ($entfallen === []) {
            return [];
        }

        $meldungen = [];

        foreach ($belegung->belegt($entfallen) as $name => $anzahl) {
            if ($anzahl < 1) {
                continue;
            }

            $meldungen[] = sprintf(
                $t['belegt'],
                $name,
                $anzahl,
                $anzahl === 1 ? $t['eintrag'] : $t['eintraege'],
            );
        }

        return $meldungen;
    }
}
