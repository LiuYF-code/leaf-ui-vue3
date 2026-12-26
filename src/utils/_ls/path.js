/**
 * 获取当前路径
 *
 * @param {*} route 路由对象
 * @param {*} endRemove 末尾移除个数，默认为 0
 * @returns 当前路径
 */
export const path = (route, endRemove = 0) => {
  const path = route.path
  // 切割路径并且排除空值
  const repPath = path.split('/').filter((item) => item)
  // 移除末尾的路径
  repPath.splice(-endRemove, endRemove)
  return `/${repPath.join('/')}`
}
