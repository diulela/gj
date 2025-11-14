import { getVersionApi } from '@/api/global'
import { useUserStore } from '@/stores/modules/user'

const useVersion = () => {
  const userStore = useUserStore();
  const getVersion = () => {
    getVersionApi().then(res=>{
      if(res.code===0){
        console.log('------res.code-----', res, userStore.appVersion)
        if(+res.data.version !== +userStore.appVersion){
          userStore.setAppVersion(res.data.version)
        }
      }
    })
  }
  return {
    getVersion
  }
}

export {
  useVersion,
}