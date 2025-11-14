export const useShareCodeLocal = () => {
  const LOCAL_NAME = 'shareCode'
  const setShareCode = (val: string) => {
    window.sessionStorage.setItem(LOCAL_NAME, val)
  }
  const getShareCode = () => {
    return window.sessionStorage.getItem(LOCAL_NAME)
  }
  const removerShareCode = () => {
    window.sessionStorage.removeItem(LOCAL_NAME)
  }

  return {
    setShareCode,
    getShareCode,
    removerShareCode
  }
}