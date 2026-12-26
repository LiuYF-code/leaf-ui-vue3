import request from '@/utils/request'

const BASE_URL = `/system/api/ls/dept`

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

// 分页
export const getTree = async (params) => {
    return request({
        url: `${BASE_URL}/getTree`,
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
