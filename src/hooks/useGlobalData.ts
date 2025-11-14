import { useUserStore } from '@/stores/modules/user'
import { useConfigStore } from '@/stores/modules/config'
import { peopleLsApi, simpleMemberLsApi } from '@/api/set'

import IconAskForLeave from '@/assets/images/ask-for-leave.png'
import IconPettyCash from '@/assets/images/bei-yong-jin.png'
import IconClockIn from '@/assets/images/clock-in-icon.png'
const useGlobalData = () => {
  const userStore = useUserStore()
  const configStore = useConfigStore()
  const setHomeId = (id: any) => {
    window.localStorage.setItem('homeId', id);
  }
  const getHomeId = () => {
    return window.localStorage.getItem('homeId');
  }
  const getLoginDate = async () => {
    await userStore.setUserIdent()
    // await userStore.setHomeSimpleLs()
  }
  const initAppLoginAfterData = async () => {
    const userStorage = window.localStorage.getItem('user');
    let token = '';
    if (userStorage) {
      token = JSON.parse(userStorage)?.token;
    }
    if (token) {
      await userStore.setHomeSimpleLs()
    }
  }
  const getHomeNum = async () => {
    if (!userStore.homeSimpleStatus) {
      await userStore.setHomeSimpleLs()
    }
  }
  const getCostType = async (homeId: any) => {
    if (!configStore.costTp[homeId]?.reloadStatus) {
      await configStore.setCostType(homeId)
    }
    return configStore.costTp[homeId]?.value
  }
  const getJobType = async (homeId?: any) => {
    const sessionHomeId = getHomeId()
    if (!configStore.job[homeId || sessionHomeId]?.reloadStatus) {
      await configStore.setJob(homeId || sessionHomeId)
    }
    return configStore.job[homeId || sessionHomeId]?.value
  }


  const setJobType = (homeId: string = '') => {
    if (!homeId) {
      homeId = getHomeId() || ''
    }
    configStore.setJob(homeId)
  }

  const getDisplayIcon = (key: string) => {
    const iconMap: any = {
      IconAskForLeave,
      IconPettyCash,
      IconClockIn
    }
    return iconMap[key]
  }

  const getTagList = async (homeId: any) => {
    if (!configStore.tagMap[homeId]?.reloadStatus) {
      await configStore.setTagMap(homeId)
    }
    return configStore.tagMap[homeId]?.value
  }

  const setTagList = async (homeId: any = '') => {
    if (!homeId) {
      homeId = getHomeId() || ''
    }
    return await configStore.setTagMap(homeId)
  }

  const getMemberList = async (abortController?: AbortController) => {
    try {
      const res = await peopleLsApi({}, abortController)
      if (res.code === 0) {
        const list = res.data.list?.map((item) => ({
          ...item,
          text: item.nickname,
          value: item.identifyId,
          icon: item.avatar
        }))
        return list && list.length ? list : []
      } return []
    } catch (error) {

      return []
    }
  }

  const getAllMemberList = async () => {
    try {
      const res = await simpleMemberLsApi({})
      if (res.code === 0) {
        const list = res.data.list?.map((item) => ({
          ...item,
          text: item.nickname,
          value: item.identifyId,
          icon: item.avatar
        }))
        return list && list.length ? list : []
      } return []
    } catch (error) {

      return []
    }
  }

  const getPopCostType = async (homeId: number, abortController?: AbortController) => {
    return await configStore.gainCostType(homeId, null, abortController)
  }


  return {
    setHomeId,
    getHomeId,
    getLoginDate,
    getHomeNum,
    initAppLoginAfterData,
    getCostType,
    getJobType,
    setJobType,
    getDisplayIcon,
    getMemberList,
    getAllMemberList,
    getPopCostType,
    getTagList,
    setTagList
  }
}
export {
  useGlobalData
}