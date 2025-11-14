import { ref, onActivated, onUnmounted, onDeactivated } from 'vue'

const usePageLoading = (obj?: any) => {
  const pageLoading = ref<boolean>(true)
  const isInitialLoad = ref<boolean>(true)
  const endPageLoading = () => {
    pageLoading.value = false
  }
  onActivated(() => {
    if (!isInitialLoad.value) {
      obj.activeAction && obj.activeAction()
    }
  })
  onUnmounted(() => {
    isInitialLoad.value = false
  })
  onDeactivated(() => {
    if (!isInitialLoad.value) {
      obj.deactivatedAction && obj.deactivatedAction()
    }
    isInitialLoad.value = false
  })
  return {
    pageLoading,
    endPageLoading
  }
}


export {
  usePageLoading
}