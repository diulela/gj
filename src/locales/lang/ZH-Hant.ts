import { genMessage } from '../helper';

const modules = import.meta.glob('./ZH-Hant/**/*.{json,ts,js}', { eager: true });

export default {
  message: {
    ...genMessage(modules as any, 'ZH-Hant')
  },
};
