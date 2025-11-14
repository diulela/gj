import { showToast } from 'vant';

const useHkToast = () => {
  const hkMessage = (msg: string, poi?: any) => {
    const params: any = {
      message: msg
    }
    if(poi){
      params.position = poi
    }
    showToast(params)
  }
  return {
    hkMessage
  }
}

export {
  useHkToast
}