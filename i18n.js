import de from './locales/de.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import en from './locales/en.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import es from './locales/es.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import fr from './locales/fr.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import id from './locales/id.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import it from './locales/it.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import ja from './locales/ja.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import ko from './locales/ko.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import ptBR from './locales/pt-BR.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import ptPT from './locales/pt-PT.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import ru from './locales/ru.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import zhHans from './locales/zh-Hans.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';
import zhHant from './locales/zh-Hant.js?v=0d62514e2b09dc2a16c1edfc8fc13185f11a324b';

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
