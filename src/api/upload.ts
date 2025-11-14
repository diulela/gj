import http from '@/api'

enum Api {
  materialUploadApi = '/material/upload',
}

/**
 * @name 上传图片
 */
export const materialUpload = (data: any) => {
  return http.uploadFile<any>(Api.materialUploadApi, data, { noLoading: true, timeout: 120*1000 })
}