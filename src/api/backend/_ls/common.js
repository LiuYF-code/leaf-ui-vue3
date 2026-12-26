import request from '@/utils/request'

const BASE_URL = `/system/api/ls/common`

// 上传文件
export const upload = (formData) =>
	request({
		url: `${BASE_URL}/upload`,
		method: 'post',
		header: {
			'Content-Type': 'multipart/form-data',
		},
		formData,
	})
