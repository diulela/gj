import { defineStore } from 'pinia';
import pinia from '@/stores';
import piniaPersistConfig from '@/config/piniaPersist'
import { getCountryLs } from '@/api/global'
import type { areaRes } from '@/api/global/model'

export const useServeArea = defineStore({
  id: 'app-area',
  state: (): any => ({
    area: [],
  }),
  getters: {
    async gainArea(): Promise<[]>{
      if(!this.area.length){
        await this.getArea()
      }
      return this.area
    }
  },
  actions: {
    async getArea() {
      if(this.area.length){
        return
      }
      try {
        const res = await getCountryLs()
        if(res.code === 0){
          res.data?.list?.sort((a, b) => {
            return a.countryNameEn.localeCompare(b.countryNameEn);
          });
          this.area = res.data?.list || []
        }else{
          console.log('----获取地区列表失败---', res.msg)
        }
      } catch (error) {
        console.log('----获取地区列表失败---', error)
      }
      
    },
  },
  persist: piniaPersistConfig('app-area', ['area']),
})

// Need to be used outside the setup
export function useLocaleStoreWithOut() {
  return useServeArea(pinia);
}