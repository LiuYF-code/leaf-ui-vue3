import request from '@/utils/request'

const BASE_URL = `/system/api/ls/log`

// 获取数据库表格信息
export const getLog = async () => {
	return request({
		url: `${BASE_URL}/getLog`,
		method: 'get',
	})
}

// 删除
export const del = async (params) => {
	return request({
		url: `${BASE_URL}/delete`,
		method: 'post',
		params,
	})
}

// 重命名
export const rename = async (params) => {
	return request({
		url: `${BASE_URL}/rename`,
		method: 'post',
		params,
	})
}

// 获取日志内容
export const getLogContent = async (path) => {
	return request({
		url: `${path}`,
		method: 'get',
	})
}
