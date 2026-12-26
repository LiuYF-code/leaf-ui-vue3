import request from '@/utils/request'

const BASE_URL = `/system/api/ls/message`

// 获取我的消息数量
export const getMyMessageCount = async () => {
    return request({
        url: `${BASE_URL}/getMyMessageCount`,
        method: 'get',
    })
}

// 获取我的消息列表
export const getMyMessageList = async (params) => {
    return request({
        url: `${BASE_URL}/getMyMessageList`,
        method: 'get',
		params
    })
}

// 删除我的消息
export const deleteMyMessage = async (id) => {
    return request({
        url: `${BASE_URL}/deleteMyMessage/${id}`,
        method: 'get',
    })
}

// 浏览我的消息
export const getMyMessage = async (id) => {
    return request({
        url: `${BASE_URL}/getMyMessage/${id}`,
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
