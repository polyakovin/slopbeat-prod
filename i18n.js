import de from './locales/de.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import en from './locales/en.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import es from './locales/es.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import fr from './locales/fr.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import id from './locales/id.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import it from './locales/it.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import ja from './locales/ja.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import ko from './locales/ko.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import ptBR from './locales/pt-BR.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import ptPT from './locales/pt-PT.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import ru from './locales/ru.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import zhHans from './locales/zh-Hans.js?v=103464591e858b1494a4252b723d80c2212f9d88';
import zhHant from './locales/zh-Hant.js?v=103464591e858b1494a4252b723d80c2212f9d88';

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
