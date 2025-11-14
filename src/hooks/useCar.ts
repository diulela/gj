import { reactive } from 'vue'
import { carInfoApi } from '@/api/set'
import dayjs from 'dayjs'
import { useHkToast } from '@/hooks/useHkToast';

const useCar = () => {

  const { hkMessage } = useHkToast()
  const formData = reactive({
    carNo: '',
    carModel: '',
    homeName: '',
    homeId: '',
    annualTime: '',
    carInsuranceTime: '',
    maintenanceTime: '',
    mileage: '',
    photo: '',
    pic: []
  })

  const getCarInfo = (id: any, cb?: any, showTost: boolean = true) => {
    return new Promise((resolve, reject) => {
      carInfoApi({ carId: id }).then(res => {
        if (res.code === 0) {
          formData.homeId = res.data.homeId
          formData.carNo = res.data.licensePlate
          formData.carModel = res.data.vehicleModel
          formData.annualTime = dayjs(res.data.motTime * 1000).format('YYYY-MM-DD')
          formData.carInsuranceTime = dayjs(res.data.insuranceTime * 1000).format('YYYY-MM-DD')
          formData.maintenanceTime = dayjs(res.data.lastMaintenanceTime * 1000).format('YYYY-MM-DD')
          formData.mileage = res.data.lastMaintenanceKilometers + ''
          formData.homeName = res.data.homeName
          formData.photo = res.data.photo
          formData.pic = res.data.pic
          resolve(res.data)
        } else {
          reject(res)
          showTost && hkMessage(res.msg)
        }
      }).catch(err => {
        reject(err)
        showTost && hkMessage(err)
      }).finally(() => {
        cb && cb()
      })
    })
  }

  return {
    formData,
    getCarInfo
  }
}

export {
  useCar
}