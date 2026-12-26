import request from '@/utils/request'

const BASE_URL = `/system/api/ls/devDoc`

// 获取数据库表格信息
export const getDBInfo = async (params) => {
	return request({
		url: `${BASE_URL}/getDBInfo`,
		method: 'get',
		params
	})
}
