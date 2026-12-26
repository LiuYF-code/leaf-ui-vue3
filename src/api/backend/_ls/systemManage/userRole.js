import request from '@/utils/request'

const BASE_URL = `/system/api/ls/userRole`

// 批量添加
export function batchAdd(params) {
	return request({
		url: `${BASE_URL}/batchAdd`,
		method: 'post',
		data: params,
	})
}

// 批量删除
export function batchDelete(params) {
	return request({
		url: `${BASE_URL}/batchDelete`,
		method: 'post',
		data: params,
	})
}
