import request from '@/utils/request'

const BASE_URL = `/system/api/ls/roleMenu`

// 获取权限key列表
export const getPermissionKeyList = async () => {
	return request({
		url: `${BASE_URL}/getPermissionKeyList`,
		method: 'get',
	})
}

// 通过角色ID获取菜单ID列表
export const getMenuIdListByRoleId = async (id) => {
	return request({
		url: `${BASE_URL}/getMenuIdListByRoleId`,
		method: 'get',
		params: {
			id: id
		}
	})
}

// 保存角色菜单
export const saveRoleMenuByRoleId = async (params) => {
	return request({
		url: `${BASE_URL}/saveRoleMenuByRoleId`,
		method: 'post',
		data: params
	})
}
