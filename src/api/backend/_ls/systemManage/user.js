import request from '@/utils/request'

const BASE_URL = `/system/api/ls/user`

// 获取单个
export const get = async (id) => {
	return request({
		url: `${BASE_URL}/get/${id}`,
		method: 'get',
	})
}

// 分页
export function getPage(params) {
    return request({
        url: `${BASE_URL}/getPage`,
        method: 'get',
        params
    })
}

// 添加
export function add(params) {
    return request({
        url: `${BASE_URL}/add`,
        method: 'post',
        data: params,
    })
}

// 修改
export function update(params) {
    return request({
        url: `${BASE_URL}/update`,
        method: 'post',
        data: params,
    })
}

// 删除
export function del(id) {
    return request({
        url: `${BASE_URL}/delete/${id}`,
        method: 'post',
    })
}

// 批量删除
export function batchDel(idList) {
    return request({
        url: `${BASE_URL}/batchDelete`,
        method: 'post',
        data: { idList },
    })
}

// 修改是否禁用
export function updateIsDisable(params) {
    return request({
        url: `${BASE_URL}/updateIsDisable`,
        method: 'post',
        params,
    })
}

// 重置密码
export function resetPwd(params) {
    return request({
        url: `${BASE_URL}/resetPwd`,
        method: 'post',
        params,
    })
}

// 修改个人信息
export function updatePersonal(params) {
    return request({
        url: `${BASE_URL}/updatePersonal`,
        method: 'post',
        params,
    })
}

// 修改密码
export function updatePassword(params) {
    return request({
        url: `${BASE_URL}/updatePassword`,
        method: 'post',
        params,
    })
}

// 修改头像
export function updateAvatar(params) {
    return request({
        url: `${BASE_URL}/updateAvatar`,
        method: 'post',
        params,
    })
}
