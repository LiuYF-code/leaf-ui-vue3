import request from '@/utils/request'

const BASE_URL = `/system/api/ls/auth`

// 登录
export const login = (formData) =>
    request({
        url: `${BASE_URL}/login`,
        method: 'post',
        formData,
    })

// 退出登录
export const logout = (params) =>
    request({
        url: `${BASE_URL}/logout`,
        method: 'get',
		params,
    })

// 获取登录信息
export const getLoginInfo = () =>
    request({
        url: `${BASE_URL}/getLoginInfo`,
        method: 'get',
    })

// 获取验证码
export const getValidateCode = () =>
	request({
		url: `${BASE_URL}/getValidateCode`,
		method: 'get',
	})
