import { defineStore } from 'pinia'
import { costLs, dutiesLs } from '@/api/set'
import { getScheduleTagLs } from '@/api/schedule'
import { clientHistoryApi } from '@/api/global'

interface ReloadableParam {
  reloadStatus: boolean;
  value: any[]; // 或者使用更具体的类型替代 `unknown`
}


export const useConfigStore = defineStore({
  id: 'config',
  state: () => ({
    job: {} as { [key: string]: ReloadableParam },
    costTp: {} as { [key: string]: ReloadableParam },
    tagMap: {} as { [key: string]: ReloadableParam },
    clientHistory: [],
    systemHeight: 44
  }),
  getters: {
    async getJob(): Promise<any> {
      if (!this.job.length) {
        await (this as any).setJob()
      }
      return this.job
    },
    async getCostType(): Promise<any> {
      if (!this.costTp.length) {
        await (this as any).setCostType()
      }
      return this.costTp
    },
    async getTagMap(): Promise<any> {
      if (!this.tagMap.length) {
        await (this as any).setTagMap()
      }
      return this.tagMap
    }
  },
  actions: {
    async setJob(homeId: any) {
      try {
        const res = await dutiesLs({ homeId })
        if (res.code === 0) {
          if (!this.job[homeId]) {
            this.job[homeId] = {
              reloadStatus: false,
              value: []
            }
          }
          this.job[homeId].value = res.data.list.map(item => ({
            text: item.title,
            value: item.id
          }))
          // this.job[homeId].reloadStatus = true
        }
        return this.job[homeId].value
      } catch (error) {
        console.log('----dutiesLs----', error)
      }
    },
    async setCostType(homeId: any) {
      try {
        const res = await costLs({ homeId })
        if (res.code === 0) {
          if (!this.costTp[homeId]) {
            this.costTp[homeId] = {
              reloadStatus: false,
              value: []
            }
          }
          this.costTp[homeId].value = res.data.list.map(item => ({
            text: item.title,
            value: item.id,
            type: item.typ
          }))
          this.costTp[homeId].reloadStatus = true
        }
        return this.costTp[homeId].value
      } catch (error) {
        console.log('----costLs----', error)
        return []
      }
    },
    async setTagMap(homeId: any) {
      try {
        const res = await getScheduleTagLs({ homeId })
        if (res.code === 0) {
          if (!this.tagMap[homeId]) {
            this.tagMap[homeId] = {
              reloadStatus: false,
              value: []
            }
          }
          this.tagMap[homeId].value = res.data.list.map(item => ({
            text: item.title,
            value: item.id,
            icon: item.icon
          }))
          this.tagMap[homeId].reloadStatus = true
        }
        return this.tagMap[homeId].value
      } catch (error) {
        console.log('----tagLs----', error)
        return []
      }
    },
    setTagMapData(homeId: any, data: any[]) {
      this.tagMap[homeId] = {
        reloadStatus: true,
        value: data
      }
    },
    setSystemHeight(val: number) {
      this.systemHeight = val
    },
    async getClientHistory() {
      try {
        const res = await clientHistoryApi()
        if (res.code === 0) {
          const arr = res.data.clients.map((item: string) => ({ name: item }))
          this.clientHistory = arr
        }
      } catch (error) { }
      return this.clientHistory
    },
    async gainCostType(homeId: any, handleCb?: any, abortController?: AbortController) {
      try {
        const res = await costLs({ homeId }, abortController)
        if (res.code === 0) {
          if (handleCb) {
            handleCb(res.data.list)
            return res.data.list
          } else {
            const noChildArr: any[] = [], childArr: any[] = [];
            res.data.list.forEach(item => {
              if (item.child?.length) {
                const child = item.child.map(citem => ({
                  ...citem,
                  text: citem.title,
                  value: citem.id,
                  fText: item.title,
                  fValue: item.id,
                  fTyp: item.typ,
                }))
                childArr.push({
                  text: item.title,
                  value: item.id,
                  typ: item.typ,
                  icon: item.icon,
                  list: child
                })
              } else {
                noChildArr.push({
                  text: item.title,
                  value: item.id,
                  icon: item.icon,
                  typ: item.typ,
                })
              }
            })
            return [{ list: noChildArr, noChildArr: true }, ...childArr]
          }
        } else {
          return []
        }
      } catch (error) {
        console.log('----costLs----', error)
        return []
      }
    }
  }
})