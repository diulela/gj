import { ref } from 'vue'
import { showDialog } from 'vant';
import { useHkToast } from '@/hooks/useHkToast'
import { applyDetailsApi, examineApi } from '@/api/home'
import { applyCancelApi, examineCanaelApi } from '@/api/imprest'
import { examineLeaveApi } from '@/api/leave'
import { useUserStore } from '@/stores/modules/user'
import { ExpenseStatus } from "@/enum/configEnum";

const useToExamine = () => {
  const { hkMessage } = useHkToast()

  const userStore = useUserStore()

  const tempData = ref<any>(null)
  // 直接作废变量
  const invalidPopRef = ref<any>(null)
  const invalidLoading = ref<boolean>(false)

  // 作废变量
  const confirmAplCelRejPopRef = ref<any>(null)
  const confirmAplCelPopRef = ref<any>(null)
  const aplCelRejLoading = ref<boolean>(false)
  const aplCelLoading = ref<boolean>(false)

  // 请假申请变量
  const confirmLeavePopRef = ref<any>(null)
  const rejectLeavePopRef = ref<any>(null)

  // 备用金申请变量
  const confirmPopRef = ref<any>(null)
  const rejectPopRef = ref<any>(null)

  // 支出变量
  const confirmCelPopRef = ref<any>(null)
  const celLoading = ref<boolean>(false)
  const confirmLoading = ref<boolean>(false)
  const confirmPassPopRef = ref<any>(null)

  // 取消驳回
  const cancelRejectRef = ref<any>(null)
  const cancelLoading = ref<boolean>(false)

  // 备用金申请方法
  const auditPass = (data: any) => {
    tempData.value = data
    confirmPopRef.value.taggleDialog(true)
  }
  const confirmApply = (id: any, state: number, cb?: any) => {
    examineApi({
      applicationId: id,
      status: state,
      nowStatus: tempData.value.status
    }).then(res => {
      if (res.code === 0) {
        cb && cb(res)
        hkMessage(state === 3 ? '拒绝成功' : '审核成功')
        rejectPopRef.value.taggleDialog(false)
        confirmPopRef.value.taggleDialog(false)
      } else if (res.code === 50017) {
        cb && cb(res)
        rejectPopRef.value.taggleDialog(false)
        confirmPopRef.value.taggleDialog(false)
        showDialog({
          message: '该数据已被其他管理人员审核',
          theme: 'round-button',
          className: 'custom-pop-confirm-box',
        }).then(() => {
        })
      } else {
        hkMessage(res.msg)
      }
    }).catch(err => {
      hkMessage(err)
    })
  }
  const rejectHandle = (data: any) => {
    tempData.value = data
    rejectPopRef.value.taggleDialog(true)
  }

  // 支出方法
  const toVoid = (data?: any) => {
    if (data) {
      tempData.value = data
    }
    if (data?.status === ExpenseStatus.APPLYTOCANCEL) {
      rejectAplCel()
    } else {
      confirmCelPopRef.value.taggleDialog(true)
    }
  }
  const auditPayPass = (data?: any) => {
    if (data) {
      tempData.value = data
    }
    if (data?.status === ExpenseStatus.APPLYTOCANCEL) {
      confirmAplCel()
    } else {
      confirmPassPopRef.value.taggleDialog(true)
    }
  }

  // open拒绝作废弹窗
  const rejectAplCel = () => {
    confirmAplCelRejPopRef.value.taggleDialog(true)
  }
  // open同意作废弹窗
  const confirmAplCel = () => {
    confirmAplCelPopRef.value.taggleDialog(true)
  }
  const confirmCel = (id: any, cb?: any) => {
    celLoading.value = true
    applyCancelApi({
      applicationId: id,
      nowStatus: tempData.value.status
    }).then(res => {
      if (res.code === 0 || res.code === 50017) {
        cb && cb(res.data)
        if (res.code === 50017) {
          showDialog({
            message: '该数据已被其他管理人员审核',
            theme: 'round-button',
            className: 'custom-pop-confirm-box',
          })
        } else {
          hkMessage('作废成功')
        }
        confirmCelPopRef.value.taggleDialog(false)
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      celLoading.value = false
    })
  }
  const confirmApplyPass = (id: any, cb?: any) => {
    const params = {
      applicationId: id,
      status: 2,
      nowStatus: tempData.value.status
    }
    confirmLoading.value = true
    examineApi(params).then(res => {
      if (res.code === 0) {
        cb && cb()
        hkMessage('审核成功')
        confirmPassPopRef.value?.taggleDialog(false)
        confirmLeavePopRef.value?.taggleDialog(false)
      } else if (res.code === 50017) {
        showDialog({
          message: '该数据已被其他管理人员审核',
          theme: 'round-button',
          className: 'custom-pop-confirm-box',
        }).then(() => {
          cb && cb()
          confirmPassPopRef.value?.taggleDialog(false)
          confirmLeavePopRef.value?.taggleDialog(false)
        });
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      confirmLoading.value = false
    })
  }

  // 请假的同意/拒绝方法
  const rejectLeaveHandle = (data?: any) => {
    if (data) {
      tempData.value = data
    }
    if (data?.status === ExpenseStatus.APPLYTOCANCEL) {
      rejectAplCel()
    } else {
      rejectLeavePopRef.value.taggleDialog(true)
    }
  }
  const auditLeavePass = (data?: any) => {
    console.log('----data---', data)
    if (data) {
      tempData.value = data
    }
    if (data?.status === ExpenseStatus.APPLYTOCANCEL) {
      confirmAplCel()
    } else {
      confirmLeavePopRef.value.taggleDialog(true)
    }
  }
  const handleLeaveApply = (id: any, state: number, cb?: any) => {
    examineLeaveApi({
      id: id,
      status: state
    }).then(res => {
      if (res.code === 0) {
        cb && cb(res)
        hkMessage(state === 3 ? '拒绝成功' : '审核成功')
        rejectLeavePopRef.value.taggleDialog(false)
        confirmLeavePopRef.value.taggleDialog(false)
      } else {
        hkMessage(res.msg)
      }
    }).catch(err => {
      hkMessage(err)
    })
  }

  const confirmApplyCel = (cb?: any) => {
    aplCelLoading.value = true
    examineCanael(2, {
      success: () => {
        confirmAplCelPopRef.value.taggleDialog(false)
        cb && cb()
      },
      doneFun: () => {
        aplCelLoading.value = false
      }
    })
  }
  // 拒绝作废
  const confirmApplyRejCel = (cb?: any) => {
    aplCelRejLoading.value = true
    examineCanael(3, {
      success: () => {
        confirmAplCelRejPopRef.value.taggleDialog(false)
        cb && cb()
      },
      doneFun: () => {
        aplCelRejLoading.value = false
      }
    })
  }

  const examineCanael = (status: number, obj: any = {}) => {
    examineCanaelApi({
      applicationId: tempData.value.applicationId as any,
      status,
      nowStatus: tempData.value.status
    }).then(res => {
      if (res.code === 0) {
        hkMessage(status === 2 ? '已同意作废' : '已拒绝作废申请')
        obj.success && obj.success()
        updataNewsNum()
      } else if (res.code === 50017) {
        obj.success && obj.success()
        updataNewsNum()
        showDialog({
          message: '该数据已被其他管理人员审核',
          theme: 'round-button',
          className: 'custom-pop-confirm-box',
        }).then(() => {
        });
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      obj.doneFun && obj.doneFun()
    })
  }

  const updataNewsNum = () => {
    userStore.putNotifyNum()
  }

  const setExamineCache = (obj: any) => {
    window.sessionStorage.setItem('toExaminePay', JSON.stringify(obj))
  }

  const getExamineCache = () => {
    const examineCache: any = window.sessionStorage.getItem('toExaminePay')
    if (examineCache) {
      return JSON.parse(examineCache)
    }
    return {}
  }

  // 取消驳回窗口弹窗
  const cancelHandle = (data: any) => {
    tempData.value = data
    cancelRejectRef.value.taggleDialog(true)
  }

  // 取消驳回
  const confirmCancel = (id: any, cb?: any) => {
    const params = {
      applicationId: id as any,
      status: 4,
      nowStatus: tempData.value.status
    }
    cancelLoading.value = true
    examineApi(params).then(res => {
      if (res.code === 0) {
        hkMessage('取消驳回成功')
        cancelRejectRef.value.taggleDialog(false)
        cb && cb()
      } else if (res.code === 50017) {
        cancelRejectRef.value.taggleDialog(false)
        cb && cb()
        showDialog({
          message: '该数据已被其他管理人员审核',
          theme: 'round-button',
          className: 'custom-pop-confirm-box',
        }).then(() => {
        });
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      cancelLoading.value = false
    })
  }

  const removeExamineCache = () => {
    window.sessionStorage.removeItem('toExaminePay')
  }

  // 直接作废弹窗
  const invalidHandle = (data: any) => {
    tempData.value = data
    invalidPopRef.value.taggleDialog(true)
  }


  return {
    tempData,
    invalidPopRef,
    invalidLoading,
    confirmCelPopRef,
    confirmPassPopRef,
    celLoading,
    confirmLoading,
    confirmPopRef,
    rejectPopRef,
    confirmLeavePopRef,
    rejectLeavePopRef,
    confirmAplCelRejPopRef,
    confirmAplCelPopRef,
    aplCelRejLoading,
    aplCelLoading,
    cancelRejectRef,
    cancelLoading,
    toVoid,
    cancelHandle,
    confirmCancel,
    auditPayPass,
    confirmCel,
    auditPass,
    confirmApply,
    rejectHandle,
    rejectLeaveHandle,
    auditLeavePass,
    handleLeaveApply,
    confirmApplyPass,
    updataNewsNum,
    setExamineCache,
    getExamineCache,
    removeExamineCache,
    confirmApplyCel,
    confirmApplyRejCel,
    invalidHandle,
  }
}

export {
  useToExamine
}