import de from './locales/de.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import en from './locales/en.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import es from './locales/es.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import fr from './locales/fr.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import id from './locales/id.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import it from './locales/it.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import ja from './locales/ja.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import ko from './locales/ko.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import ptBR from './locales/pt-BR.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import ptPT from './locales/pt-PT.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import ru from './locales/ru.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import zhHans from './locales/zh-Hans.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';
import zhHant from './locales/zh-Hant.js?v=6fef79c4cd985a62e070b454476542ae3a36a47d';

export const languages = {
  en, de, es, fr, id, it, ru, 'pt-BR': ptBR, 'pt-PT': ptPT, ja, ko,
  'zh-Hans': zhHans, 'zh-Hant': zhHant,
};

function browserLanguage(preferences) {
  for (const tag of preferences) {
    let locale;
    try { locale = new Intl.Locale(tag); } catch { continue; }
    let code = locale.language;
    if (code === 'zh') code = 'zh-' + locale.maximize().script;
    if (code === 'pt') code = locale.maximize().region === 'BR' ? 'pt-BR' : 'pt-PT';
    if (Object.hasOwn(languages, code)) return { code, locale: locale.baseName };
  }
  return { code: 'en', locale: 'en' };
}

export function selectLanguage(saved, preferences) {
  const browser = browserLanguage(preferences);
  const manual = typeof saved === 'string' && Object.hasOwn(languages, saved);
  const code = manual ? saved : browser.code;
  // Keep region-specific separators when the translation covers several regions.
  const locale = code === browser.code ? browser.locale : code;
  return {
    code, manual, text: languages[code],
    format: new Intl.NumberFormat(locale).format,
    percent: new Intl.NumberFormat(locale, { style: 'percent' }).format,
  };
}
