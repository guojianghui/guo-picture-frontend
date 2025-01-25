// @ts-ignore
export function toHexColor(input: string) {
  // 检查 input 是否为 undefined 或 null
  if (input === undefined || input === null) {
    // 可以根据实际需求处理这种情况，这里简单返回一个默认值
    return '暂未识别'
  }
  // 去掉 0x 前缀
  const colorValue = input.startsWith('0x') ? '#' + input.slice(2) : '#' + input
  // 返回标准 #RRGGBB 格式
  return `${colorValue}`
}
