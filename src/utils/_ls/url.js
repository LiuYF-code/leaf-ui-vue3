/**
 * 获取 url 相对路径：路径 + 查询字符串 + 片段  例如：/backend/cs1-1?foo=bar#section1
 *
 * @returns
 */
export const getPath = () => {
	return `${window.location.pathname}${window.location.search}${window.location.hash}`
}
