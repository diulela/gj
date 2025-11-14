import { set } from 'lodash-es';

export type LocaleType = 'zh_CN' | 'en' | 'ru' | 'ja' | 'ko' | 'ZH-Hant';

export const LOCALE = {
  ZH_CN: 'zh_CN',
  EN_US: 'en',
  ZH_HANT: 'ZH-Hant'
};

export const localeSetting = {
  showPicker: true,
  // Locale
  locale: LOCALE.ZH_HANT,
  // Default locale
  fallback: LOCALE.ZH_HANT,
  // available Locales
  availableLocales: [LOCALE.ZH_HANT, LOCALE.ZH_CN, LOCALE.EN_US],
};

export const loadLocalePool: LocaleType[] = [];

export function setHtmlPageLang(locale: LocaleType) {
  document.querySelector('html')?.setAttribute('lang', locale);
}

export function setLoadLocalePool(cb: (loadLocalePool: LocaleType[]) => void) {
  cb(loadLocalePool);
}

export function genMessage(langs: Record<string, Record<string, any>>, prefix = 'lang') {
  const obj: any = {};

  Object.keys(langs).forEach((key) => {
    const langFileModule = langs[key].default;
    let fileName = key.replace(`./${prefix}/`, '').replace(/^\.\//, '');
    const lastIndex = fileName.lastIndexOf('.');
    fileName = fileName.substring(0, lastIndex);
    const keyList = fileName.split('/');
    const moduleName = keyList.shift();
    const objKey = keyList.join('.');

    if (moduleName) {
      if (objKey) {
        set(obj, moduleName, obj[moduleName] || {});
        set(obj[moduleName], objKey, langFileModule);
      } else {
        set(obj, moduleName, langFileModule || {});
      }
    }
  });
  return obj;
}