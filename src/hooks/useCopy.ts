import { useClipboard } from '@vueuse/core'
import { showToast } from 'vant'

const useCopy = () => {
  // 复制
  function fallbackCopyTextToClipboard(text: string) {
    const tempInput = document.createElement('input')
    tempInput.readOnly = true
    tempInput.value = text
    tempInput.style.opacity = '0'
    tempInput.style.position = 'fixed'
    tempInput.style.bottom = '-100%'
    document.body.appendChild(tempInput)
    tempInput.select()
    document.execCommand('copy')
    document.body.removeChild(tempInput)
  }
  const { copy, isSupported } = useClipboard()
  const onCopy = async (obj: { txt: string; tip: string }) => {
    if (!isSupported.value) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(obj.txt)
      }
      else {
        // 降级处理
        fallbackCopyTextToClipboard(obj.txt)
      }
    }else{
      await copy(obj.txt)
    }
    showToast(obj.tip)
  }
  return {
    onCopy
  }
}


export {
  useCopy
}