import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import { VORGABE_LOCALE } from '../core';
import type { Locale } from '../core';

/**
 * Die Sprache, in der die Bausteine dieses Pakets ihre festen Texte zeigen.
 *
 * Ein Kontext und keine Prop durch alle Ebenen: Die oberste Komponente
 * (Renderer, Editor, Umfrage-Aufbau, Knoten-Editor) nimmt `locale` entgegen,
 * alles darunter liest sie hier. Ohne Angabe gilt Deutsch — so wie vorher.
 */
const SpracheKontext = createContext<Locale>(VORGABE_LOCALE);

export function useLocale(): Locale {
    return useContext(SpracheKontext);
}

/**
 * Setzt die Sprache fuer alles darunter — aber nur, wenn eine angegeben ist.
 *
 * Ohne Angabe bleibt die des Umfelds stehen. Ein Renderer, der in der
 * Vorschau eines englischen Editors sitzt, wird dadurch nicht wieder deutsch.
 */
export function Sprachrahmen({ locale, children }: { locale: Locale | undefined; children: ReactNode }) {
    if (locale === undefined) {
        return <>{children}</>;
    }

    return <SpracheKontext.Provider value={locale}>{children}</SpracheKontext.Provider>;
}

/**
 * Ein Woerterbuch fuer einen Bereich: Deutsch und Englisch mit denselben
 * Schluesseln. `NoInfer` sorgt dafuer, dass sich der Typ allein nach dem
 * Deutschen richtet — fehlt im Englischen ein Schluessel oder hat eine
 * Funktion andere Parameter, bricht die Typpruefung.
 */
export function bereich<T extends object>(de: T, en: NoInfer<T>): Record<Locale, T> {
    return { de, en };
}

export function useTexte<T>(woerterbuch: Record<Locale, T>): T {
    return woerterbuch[useLocale()];
}
