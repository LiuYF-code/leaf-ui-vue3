import request from '@/utils/request'

const BASE_URL = `/system/api/ls/server`

// 获取服务器信息
export const getServerInfo = async () => {
	return request({
		url: `${BASE_URL}/getServerInfo`,
		method: 'get',
	})
}

// 获取CPU信息
export const getCpuInfo = async () => {
	return request({
		url: `${BASE_URL}/getCpuInfo`,
		method: 'get',
	})
}

// 获取内存信息
export const getMemoryInfo = async () => {
	return request({
		url: `${BASE_URL}/getMemoryInfo`,
		method: 'get',
	})
}
