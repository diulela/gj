/**
 * 格式化数字 去除多余0
 * @param res 
 * @returns 
 */
export const formatNumberZero = (res: string) => {
  // 如果是 00.123格式  转换成 0.123 格式去除多余0
  if (res.match(/^0+\.\d+$/)) {
    res = res.replace(/^0+\./, '0.');
  }
  // 如果是 000123 格式去除数字签名多余0
  if (res.match(/^0+([1-9]+)/)) {
    res = res.replace(/^0+/, '');
  }
  return res
}

export const formatPrice = (value: string) => {
  let res = value.replace(/[^0-9.,]/g, '');
  if (value.match(/\d+(\.\d{0,2})?/)) {
    res = (res as any).match(/\d+(\.\d{0,2})?/)[0]
  }
  const [int, dec] = res.split('.')
  if (int.length > 9) {
    res = int.slice(0, 9) + (dec ? '.' + dec : '')
  }
  return formatNumberZero(res)
}

/**
 * 格式化金额 保留两位小数 并格式化千分位
 * @param value 
 * @returns 
 */
export const formatPriceToCommaStyle = (value: string) => {
  let res = value.replace(/[^0-9.]/g, '');
  res = formatNumberZero(res)
  if (value.match(/[\d,]+(\.\d{0,2})?/)) {
    res = (res as any).match(/[\d,]+(\.\d{0,2})?/)[0]
  }
  if (Number(res) >= 1000000000) {
    let [int, dec] = res.split('.')
    int = int.slice(0, 9)
    res = int + (dec ? '.' + dec : '')
  }
  return res.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

/**
 * 逗号样式数字格式化  1,234,567.89  转换成 1234567.89
 * @param value 
 * @returns 
 */
export const commaStyleToNumber = (value: string | number) => {
  if (typeof value !== 'string') {
    return value
  }
  return +`${value}`.replace(/[^0-9.]/g, "");
}

/**
 * 格式化密码
 * @param value 
 * @returns 
 */
export const formatPassword = (value: string) => {
  let res = value.replace(/[^\x00-\x7F]/g, '');
  return res
}