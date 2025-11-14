import dayjs from "dayjs";
import { reactive } from 'vue'

import { payExpenseApi, workListApi, payListApi, surplusResource, homeInfoStaApi } from '@/api/home'
import type { expenseRes, homeWorkRes, homePayRes } from '@/api/home/model'
import { getScheduleByDayApi } from "@/api/schedule";

import { useHkToast } from '@/hooks/useHkToast'
import { useGlobalData } from '@/hooks/useGlobalData'
import { usePromise } from '@/hooks/usePromise'

const useHomeHandle = () => {
  const { hkMessage } = useHkToast()
  const { isHk, isAdmin, isSupperStockholder } = usePromise()
  const { getHomeId } = useGlobalData()
  const staticData = reactive({
    totalPay: 0, // 本月支出
    currency: "CNY",
    clockIn: 0, // 打卡时间
    amount: 0, // 剩余备用金
    manageAmount: 0, // 管理者剩余备用金
  })

  // 首页分类支出TOP5
  const getPayExpense = (params: { page: number; pageSize: number; selectTime?: number; selectTimeTyp?: number, startTime?: number, endTime?: number, abortController?: AbortController }) => {
    return new Promise<expenseRes>((resolve, reject) => {
      const query: any = {
        page: params.page,
        pageSize: params.pageSize
      }
      if (params.selectTime) {
        query.selectTime = params.selectTime
      }
      if (params.selectTimeTyp) {
        query.selectTimeTyp = params.selectTimeTyp
      }
      if (params.startTime) {
        query.startTime = params.startTime
      }
      if (params.endTime) {
        query.endTime = params.endTime
      }
      payExpenseApi(query, params.abortController).then(res => {
        if (res.code === 0) {
          resolve(res.data)
        } else {
          hkMessage(res.msg)
          reject()
        }
      }).catch(() => {
        reject()
      })
    })
  }

  // 首页相关支出
  const getHomePayStatic = (params: { page: number; pageSize: number; selectTime?: number; typ?: number; otherParams?: any }) => {
    return new Promise<homePayRes>((resolve, reject) => {
      let query: any = {
        page: params.page,
        pageSize: params.pageSize,
        typ: params.typ
      }
      if (params.selectTime) {
        query.selectTime = params.selectTime
      }
      if (params.otherParams) {
        query = { ...query, ...params.otherParams }
      }
      payListApi(query).then(res => {
        if (res.code === 0) {
          resolve(res.data)
        } else {
          hkMessage(res.msg)
          reject()
        }
      }).catch(() => {
        reject()
      })
    })
  }

  // 首页今日在岗
  const getHomeWorkListApi = (params: { page: number; pageSize: number; abortController?: AbortController }) => {
    return new Promise<homeWorkRes>((resolve, reject) => {
      const query: any = {
        page: params.page,
        pageSize: params.pageSize
      }
      workListApi(query, params.abortController).then(res => {
        if (res.code === 0) {
          resolve(res.data)
        } else {
          hkMessage(res.msg)
          reject()
        }
      }).catch(() => {
        reject()
      })
    })
  }

  const getPayTopFive = (data?: { selectTime?: number, selectTimeTyp?: number, startTime?: number, endTime?: number, abortController?: AbortController }) => {
    return new Promise((resolve, reject) => {
      getPayExpense({ page: 1, pageSize: 5, ...data }).then((res) => {
        const arr = res.list.map(item => {
          return {
            ...item,
            id: item.expenseTypeId,
            name: item.expenseType,
            ratio: res.allPayMoney ? (item.payMoney / res.allPayMoney * 100).toFixed(0) + '%' : '0%',
            progress: res.maxPayMoney ? Math.ceil(item.payMoney / res.maxPayMoney * 100) : 0,
          }
        })
        resolve({
          list: arr,
          data: res
        })
      })
    })
  }

  const getHomeStatic = (abortController?: AbortController) => {
    return new Promise((resolve, reject) => {
      const params = {
        startTime: dayjs().startOf('month').unix(),
        endTime: dayjs().endOf('month').unix()
      }
      if (isHk.value) {
        Promise.all([
          homeInfoStaApi(params, abortController),
          surplusResource(params, abortController)
        ]).then((res) => {
          if (res[0].code === 0) {
            staticData.totalPay = res[0]?.data?.payMoney || 0
            staticData.currency = res[0]?.data?.currency || "CNY"
            staticData.clockIn = res[0].data.useCarTime
            staticData.amount = res[0].data.amount
            resolve(res[0].data)
          } else {
            hkMessage(res[0].msg)
            reject()
          }
          if (res[1].code === 0) {
            staticData.manageAmount = res[1]?.data?.amount
          }
        })
      } else if (isAdmin.value) {
        homeInfoStaApi(params, abortController).then((res: any) => {
          if (res.code === 0) {
            staticData.totalPay = res?.data?.payMoney || 0
            staticData.currency = res?.data?.currency || "CNY"
            staticData.clockIn = res.data.useCarTime
            staticData.amount = res.data.amount
            resolve(res.data)
          } else {
            hkMessage(res.msg)
            reject()
          }
        })
      }
    })

  }


  /** 今日明日程 */
  const getTodayScheduleList: (abortController?: AbortController) => Promise<any[]> = (abortController) => {
    return new Promise((resolve) => {
      if (!isSupperStockholder) resolve([])
      const startTime = dayjs()
      const params = {
        page: 1,
        pageSize: 999,
        startTime: startTime.startOf('day').unix(),
        endTime: startTime.add(1, 'day').endOf('day').unix(),
      };
      getScheduleByDayApi(params, abortController)
        .then((res) => {
          if (res.code === 0) {
            const arr =
              res.data.list.map((item) => ({
                ...item,
                startTime: item.startTime * 1000,
                endTime: item.endTime * 1000,
                lastDay: dayjs(item.startTime * 1000).startOf('day').unix() !== dayjs().startOf('day').unix(),
                expired: dayjs(item.endTime * 1000).isBefore(dayjs()),
              })) || [];
            return resolve(arr);
          } else {
            hkMessage(res.msg);
            resolve([]);
          }
        })
        .catch(() => {
          resolve([]);
        });
    });
  };


  return {
    staticData,
    getPayExpense,
    getHomePayStatic,
    getHomeWorkListApi,
    getPayTopFive,
    getHomeStatic,
    getTodayScheduleList,
  }
}

export {
  useHomeHandle
}