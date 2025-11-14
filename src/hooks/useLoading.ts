import { showLoadingToast, closeToast } from 'vant';

const useLoading = (obj?: any) => {
  let loadingTimer: any = null
  const showLoading = () => {
    loadingTimer = setTimeout(()=>{
      showLoadingToast({
        duration: 0,
        forbidClick: true,
        message: '加载中...',
      })
    }, 300)
  }
  const closeLoading = () => {
    if(loadingTimer){
      clearTimeout(loadingTimer)
    }
    closeToast()
  }
  return {
    showLoading,
    closeLoading
  }
}


export {
  useLoading
}