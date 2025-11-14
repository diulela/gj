import { useRouter, useRoute } from 'vue-router'

const usePageRoute = () => {
  const router = useRouter()
  const route = useRoute()
  const pushName = (name: string, query?: any) => {
    const params: any = { name }
    if (query) {
      params.query = query
    }
    router.push(params)
  }
  const comeback = () => {
    router.back()
  }
  const replacePath = (path: string) => {
    router.replace(path)
  }
  const goback = (num: number = -1) => {
    router.go(num)
  }

  const payDetailsPage = (id: any) => {
    pushName("StfRecordDetails", {
      id,
    });
  }

  const useCarDetailsPage = (id: any) => {
    pushName('HandleCarDetails', {
      id,
    })
  }

  const amountDetailsPage = (id: any) => {
    pushName("StaffImpDetails", {
      id,
      tp: 2,
    });
  }

  const pageErrComeBack = ( code: number ) => {
    if ([50006, 20006, 30001, 20002].includes(code)) {
      if(window.history.length<=1){
        replacePath('/home')
      }else{
        comeback();
      }
    }
  }


  const getRoute = () => route
  return {
    router,
    route,
    pushName,
    replacePath,
    comeback,
    getRoute,
    goback,
    payDetailsPage,
    useCarDetailsPage,
    amountDetailsPage,
    pageErrComeBack
  }
}


export {
  usePageRoute
}