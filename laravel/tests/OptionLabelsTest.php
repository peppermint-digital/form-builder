<?php

use Peppermint\FormBuilder\Data\FormularDefinition;
use Peppermint\FormBuilder\Data\FormularFeld;
use Peppermint\FormBuilder\Regeln\AntwortRegeln;

/*
 * Anzeige ≠ Wert (#11118).
 *
 * `optionLabels` ist reine Darstellung. PHP reicht die Angabe nur durch, damit
 * sie nicht verloren geht, wenn eine Leseseite `toArray()` zurueckschreibt —
 * die Regeln sehen sie nie.
 */

function jaNeinFeld(array $rest = []): array
{
    return [
        'name' => 'teilnahme',
        'label' => 'Teilnahme',
        'type' => 'radio',
        'options' => ['Ja', 'Nein'],
        ...$rest,
    ];
}

it('reicht optionLabels durch fromArray und toArray', function () {
    $feld = FormularFeld::fromArray(jaNeinFeld(['optionLabels' => ['Ja' => 'Yes', 'Nein' => 'No']]));

    expect($feld->optionLabels)->toBe(['Ja' => 'Yes', 'Nein' => 'No']);
    expect($feld->toArray()['optionLabels'])->toBe(['Ja' => 'Yes', 'Nein' => 'No']);
});

it('schreibt ohne optionLabels keinen Schluessel — wie bisher', function () {
    $feld = FormularFeld::fromArray(jaNeinFeld());

    expect($feld->optionLabels)->toBe([]);
    expect($feld->toArray())->not->toHaveKey('optionLabels');
});

it('verwirft Eintraege, die nicht Text auf Text abbilden', function () {
    $feld = FormularFeld::fromArray(jaNeinFeld(['optionLabels' => [
        'Ja' => 'Yes',
        'Nein' => '   ',
        'Vielleicht' => ['Maybe'],
        'Spaeter' => 5,
    ]]));

    expect($feld->optionLabels)->toBe(['Ja' => 'Yes']);
    expect(FormularFeld::fromArray(jaNeinFeld(['optionLabels' => 'Yes']))->optionLabels)->toBe([]);
});

it('behaelt Zahlwerte als Schluessel — JSON rund ohne Verlust', function () {
    // PHP macht aus „1" die Zahl 1. Die Zuordnung muss trotzdem durchkommen.
    $roh = json_decode('{"name":"note","label":"Note","type":"radio","options":["1","2"],"optionLabels":{"1":"One","2":"Two"}}', true);
    $feld = FormularFeld::fromArray($roh);

    expect($feld->optionLabels[1])->toBe('One');
    expect(json_decode(json_encode($feld->toArray()), true)['optionLabels'])->toEqual(['1' => 'One', '2' => 'Two']);
});

it('aendert die Regeln nicht — in: haengt an den Werten', function () {
    $ohne = AntwortRegeln::fuer(FormularDefinition::fromArray(['fields' => [jaNeinFeld()]]));
    $mit = AntwortRegeln::fuer(FormularDefinition::fromArray(['fields' => [
        jaNeinFeld(['optionLabels' => ['Ja' => 'Yes', 'Nein' => 'No']]),
    ]]));

    expect($mit)->toBe($ohne);
    expect(validator(['teilnahme' => 'Ja'], $mit)->fails())->toBeFalse();
    // Die Beschriftung ist KEIN gueltiger Wert — gespeichert wird nie „Yes".
    expect(validator(['teilnahme' => 'Yes'], $mit)->fails())->toBeTrue();
});

it('aendert auch die Regeln einer Mehrfachauswahl nicht', function () {
    $feld = jaNeinFeld(['type' => 'checkboxes']);
    $ohne = AntwortRegeln::fuer(FormularDefinition::fromArray(['fields' => [$feld]]));
    $mit = AntwortRegeln::fuer(FormularDefinition::fromArray(['fields' => [
        [...$feld, 'optionLabels' => ['Ja' => 'Yes']],
    ]]));

    expect($mit)->toBe($ohne);
    expect(validator(['teilnahme' => ['Yes']], $mit)->fails())->toBeTrue();
});

it('laesst spaltenLabels im Layout unangetastet', function () {
    $layout = [[
        'type' => 'group',
        'id' => 'g1',
        'matrix' => ['spalten' => ['Ja', 'Nein'], 'spaltenLabels' => ['Ja' => 'Yes']],
        'children' => [['type' => 'row', 'columns' => [['teilnahme']]]],
    ]];

    $definition = FormularDefinition::fromArray(['fields' => [jaNeinFeld()], 'layout' => $layout]);

    expect($definition->toArray()['layout'])->toBe($layout);
});
