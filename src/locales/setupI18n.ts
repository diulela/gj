import type { App } from 'vue';
import type { I18nOptions } from 'vue-i18n';
import { createI18n } from 'vue-i18n';

import { setHtmlPageLang, setLoadLocalePool, localeSetting, LOCALE } from './helper';
import type { LocaleType } from './helper'
// import { useLocaleStoreWithOut } from '@/store/modules/locale';

const { fallback, availableLocales } = localeSetting;

export let i18n: ReturnType<typeof createI18n>;

function detectLanguageAndChooseLocale() {
  // 获取浏览器用户的语言设置
  const userLanguage = navigator.language || (navigator as any).userLanguage;

  // 根据语言代码选择相应的语言
  let locale;
  switch (userLanguage.toLowerCase()) {
    case 'zh-cn':
    case 'zh-sg':
      locale = LOCALE.ZH_CN; // 简体中文
      break;
    case 'zh-tw':
    case 'zh-hk':
      locale = LOCALE.ZH_HANT; // 繁体中文
      break;
    default:
      locale = LOCALE.EN_US; // 默认使用英文
      break;
  }

  console.log('Selected locale:', userLanguage);
  return locale;
}

async function createI18nOptions(): Promise<I18nOptions> {
  // const localeStore = useLocaleStoreWithOut();
  // const locale = localeStore.getLocale;
  // 根据系统语言
  // const locale = detectLanguageAndChooseLocale() as LocaleType;
  const locale = LOCALE.ZH_CN as LocaleType
  const defaultLocal = await import(`./lang/${locale}.ts`);
  const message = defaultLocal.default?.message ?? {};

  setHtmlPageLang(locale);
  setLoadLocalePool((loadLocalePool) => {
    loadLocalePool.push(locale);
  });

  return {
    legacy: false,
    locale,
    fallbackLocale: fallback,
    messages: {
      [locale]: message,
    },
    availableLocales: availableLocales,
    sync: true, //If you don’t want to inherit locale from global scope, you need to set sync of i18n component option to false.
    silentTranslationWarn: true, // true - warning off
    missingWarn: false,
    silentFallbackWarn: true,
  };
}

// setup i18n instance with glob
export async function setupI18n(app: App) {
  const options = await createI18nOptions();
  i18n = createI18n(options);
  app.use(i18n);
}

