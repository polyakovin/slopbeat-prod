import de from './locales/de.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import en from './locales/en.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import es from './locales/es.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import fr from './locales/fr.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import id from './locales/id.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import it from './locales/it.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import ja from './locales/ja.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import ko from './locales/ko.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import ptBR from './locales/pt-BR.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import ptPT from './locales/pt-PT.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import ru from './locales/ru.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import zhHans from './locales/zh-Hans.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';
import zhHant from './locales/zh-Hant.js?v=7cfc726b876f9d98d07c86614fe8c3951a026262';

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
