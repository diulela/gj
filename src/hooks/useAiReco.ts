import { ref } from 'vue'
import { identifyPicApi, identifyPicV2Api } from '@/api/home'
import { baseImgUrl } from '@/api/config'
import { materialUpload } from '@/api/upload'

const useAiReco = () => {
  const identifyLoading = ref<boolean>(false)

  const identifyPic = (url: string) => {
    return new Promise((resolve, reject) => {
      identifyPicV2Api({ url: baseImgUrl + url }).then(res => {
        if (res.code === 0) {
          resolve(res)
        } else {
          reject(res)
        }
      }).finally(() => {
        identifyLoading.value = false
      })
    })
  }

  const imgFileChange = (evt: any) => {
    const fileData = new FormData();
    fileData.append("file", evt.target.files[0]);
    identifyLoading.value = true
    return new Promise((resolve, reject) => {
      materialUpload(fileData).then(res => {
        if (res.code === 0) {
          identifyPic(res.data.download_url).then((identifyRes: any) => {
            resolve({
              url: res.data.download_url,
              res: identifyRes.data.list
            })
          }).catch((err) => {
            reject(err)
          })
        } else {
          reject(res)
          identifyLoading.value = false
        }
      }).catch(() => {
        identifyLoading.value = false
      })
    })
  }

  return {
    identifyLoading,
    imgFileChange
  }
}

export {
  useAiReco
}