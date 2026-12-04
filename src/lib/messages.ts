import fr from "@/locales/fr.json";
import de from "@/locales/de.json";
import es from "@/locales/es.json";
import en from "@/locales/en.json";
import nl from "@/locales/nl.json";

export type Locale = "fr" | "de" | "es" | "en" | "nl";

const messages = { fr, de, es, en, nl } satisfies Record<Locale, typeof fr>;

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.fr;
}
