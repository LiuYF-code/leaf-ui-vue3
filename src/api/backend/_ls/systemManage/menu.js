import request from '@/utils/request'

const BASE_URL = `/system/api/ls/menu`

// 获取角色菜单 tree
export const getRoleMenuTree = async () => {
	return request({
		url: `${BASE_URL}/getRoleMenuTree`,
		method: 'get',
	})
}

// 获取单个
export const get = async (id) => {
	return request({
		url: `${BASE_URL}/get/${id}`,
		method: 'get',
	})
}

// 分页
export const getPage = async (params) => {
	return request({
		url: `${BASE_URL}/getPage`,
		method: 'get',
		params
	})
}

// 添加
export const add = async (params) => {
	return request({
		url: `${BASE_URL}/add`,
		method: 'post',
		data: params,
	})
}

// 修改
export const update = async (params) => {
	return request({
		url: `${BASE_URL}/update`,
		method: 'post',
		data: params,
	})
}

// 删除
export const del = async (id) => {
	return request({
		url: `${BASE_URL}/delete/${id}`,
		method: 'post',
	})
}

// 修改是否显示
export const updateIsShow = async (params) => {
	return request({
		url: `${BASE_URL}/updateIsShow`,
		method: 'post',
		data: params,
	})
}

// 排序
export const sort = async (isUpdateParent, params) => {
	return request({
		url: `${BASE_URL}/sort`,
		method: 'post',
		params: {
			isUpdateParent: isUpdateParent
		},
		data: params,
	})
}

// 获取树
export const getTree = async () => {
	return request({
		url: `${BASE_URL}/getTree`,
		method: 'get',
	})
}
