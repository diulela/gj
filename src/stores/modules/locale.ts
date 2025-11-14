import type { LocaleType } from '@/locales/helper';

import { defineStore } from 'pinia';
import pinia from '@/stores';

import { localeSetting } from '@/locales/helper';

const LOCALE_KEY = 'LOCALE__';
const ls = sessionStorage;

const lsLocaleSetting = (ls.getItem(LOCALE_KEY) || localeSetting) as any;

interface LocaleState {
  localInfo: any;
}

export const useLocaleStore = defineStore({
  id: 'app-locale',
  state: (): LocaleState => ({
    localInfo: lsLocaleSetting,
  }),
  getters: {
    getShowPicker(state): boolean {
      return !!state.localInfo?.showPicker;
    },
    getLocale(state): LocaleType {
      return state.localInfo?.locale ?? 'zh_CN';
    },
  },
  actions: {
    /**
     * Set up multilingual information and cache
     * @param info multilingual info
     */
    setLocaleInfo(info: Partial<any>) {
      this.localInfo = { ...this.localInfo, ...info };
      ls.setItem(LOCALE_KEY, this.localInfo);
    },
    /**
     * Initialize multilingual information and load the existing configuration from the local cache
     */
    initLocale() {
      this.setLocaleInfo({
        ...localeSetting,
        ...this.localInfo,
      });
    },
  },
});

// Need to be used outside the setup
export function useLocaleStoreWithOut() {
  return useLocaleStore(pinia);
}
