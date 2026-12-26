import request from '@/utils/request'

const BASE_URL = `/system/api/ls/cache/redis`

// 获取 Redis 监控信息
export const getRedisMonitoringInfo = () => {
    return request({
        url: `${BASE_URL}/getRedisMonitoringInfo`,
        method: 'get'
    })
}
