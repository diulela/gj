const useOrgOperation = () => {
  const setOrgOperationCache = (obj: any) => {
    window.sessionStorage.setItem('orgOperation', JSON.stringify(obj))
  }

  const getOrgOperationCache = () => {
    const orgOperationCache: any = window.sessionStorage.getItem('orgOperation')
    if(orgOperationCache){
      return JSON.parse(orgOperationCache)
    }
    return {}
  }

  const removeOrgOperationCache = () => {
    window.sessionStorage.removeItem('orgOperation')
  }

  return {
    setOrgOperationCache,
    getOrgOperationCache,
    removeOrgOperationCache
  }
}

export {
  useOrgOperation
}