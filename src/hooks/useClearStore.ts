const useClearStore = () => {
  const clearStoreAll = () => {
    const openuid: any = window.localStorage.getItem('openuid')
    localStorage.clear()
    if(openuid){
      window.localStorage.setItem('openuid', openuid)
    }
  }
  return {
    clearStoreAll
  }
}

export {
  useClearStore
}