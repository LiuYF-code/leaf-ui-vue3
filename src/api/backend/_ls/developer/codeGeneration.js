import request from '@/utils/request'

const BASE_URL = `/system/api/ls/codeGeneration`

// 获取数据库表格信息
export const getDBTableInfo = async (params) => {
	return request({
		url: `${BASE_URL}/getDBTableInfo`,
		method: 'get',
		params
	})
}

// 获取数据库表格字段信息
export const getDBTableFieldInfo = async (tableName) => {
	return request({
		url: `${BASE_URL}/getDBTableFieldInfo/${tableName}`,
		method: 'get',
	})
}

// 生成代码
export const generationCode = async (params) => {
	return request({
		url: `${BASE_URL}/generationCode`,
		method: 'post',
		data: params
	})
}

// 获取配置
export const getConfig = async (tableName) => {
	return request({
		url: `${BASE_URL}/getConfig`,
		method: 'get',
		params: {
			tableName: tableName
		}
	})
}

// 保存配置
export const saveConfig = async (data) => {
	return request({
		url: `${BASE_URL}/saveConfig`,
		method: 'post',
		data,
	})
}

// 删除配置
export const deleteConfig = async (tableName) => {
	return request({
		url: `${BASE_URL}/deleteConfig`,
		method: 'post',
		params: {
			tableName: tableName
		}
	})
}

// 下载
export const download = async (params) => {
	return request({
		url: `${BASE_URL}/download`,
		method: 'post',
		responseType: 'blob',
		data: params
	})
}
