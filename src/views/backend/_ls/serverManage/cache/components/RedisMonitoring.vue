
<template>
    <div class="redis-monitor">
        <!-- 顶部操作栏 -->
        <div class="page-header">
            <div class="page-title">
                <span>Redis 监控</span>
                <a-tag :color="connected ? 'success' : 'error'">{{ connected ? '运行正常' : '连接异常' }}</a-tag>
            </div>
            <div class="page-actions">
                <span class="refresh-time">最近刷新：{{ lastRefreshTime || '--' }}</span>
                <a-switch
                    v-model:checked="autoRefresh"
                    checked-children="自动刷新"
                    un-checked-children="手动刷新"
                />
                <a-button
                    type="primary"
                    :loading="loading"
                    @click="loadData"
                >
                    <template #icon><ReloadOutlined /></template>刷新
                </a-button>
            </div>
        </div>
        <a-spin :spinning="loading && !loaded">
            <!-- 核心统计 -->
            <a-row :gutter="[16, 16]">
                <a-col :xs="24" :sm="12" :lg="6">
                    <a-card>
                        <a-statistic
                            title="Key 总数"
                            :value="database.keyCount ?? 0"
                        />
                        <div class="stat-description">
                            数据库 DB{{ database.databaseIndex ?? 0 }}
                        </div>
                    </a-card>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="6">
                    <a-card>
                        <a-statistic
                            title="内存使用"
                            :value="memory.usedMemoryHuman || '--'"
                        />
                        <div class="stat-description">
                            峰值：{{ memory.usedMemoryPeakHuman || '--' }}
                        </div>
                    </a-card>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="6">
                    <a-card>
                        <a-statistic
                            title="客户端连接数"
                            :value="stats.connectedClients ?? 0"
                        />
                        <div class="stat-description">
                            阻塞客户端：{{ stats.blockedClients ?? 0 }}
                        </div>
                    </a-card>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="6">
                    <a-card>
                        <a-statistic
                            title="每秒操作数"
                            :value="stats.instantaneousOpsPerSec ?? 0"
                            suffix="ops/s"
                        />
                        <div class="stat-description">
                            累计命令：{{ stats.totalCommandsProcessed ?? 0 }}
                        </div>
                    </a-card>
                </a-col>
            </a-row>
            <!-- 内存与命中率 -->
            <a-row :gutter="[16, 16]" class="section-row">
                <a-col :xs="24" :lg="12">
                    <a-card title="内存使用情况">
                        <div class="progress-header">
                            <span>当前内存使用</span>
                            <span>
                                {{ memory.usedMemoryHuman || '--' }}
                            </span>
                        </div>
                        <a-progress
                            :percent="memory.memoryUsageRate ?? 0"
                            :status="memory.memoryUsageRate >= 90
                                ? 'exception' : 'normal'"
                            :show-info="memory.maxMemory > 0"
                        />
                        <div class="info-list">
                            <div class="info-item">
                                <span>最大内存</span>
                                <span>
                                    {{ memory.maxMemoryHuman || '未限制' }}
                                </span>
                            </div>
                            <div class="info-item">
                                <span>内存峰值</span>
                                <span>
                                    {{ memory.usedMemoryPeakHuman || '--' }}
                                </span>
                            </div>
                            <div class="info-item">
                                <span>内存碎片率</span>
                                <span>
                                    {{ formatNumber(memory.memFragmentationRatio) }}
                                </span>
                            </div>
                            <div class="info-item">
                                <span>内存分配器</span>
                                <span>
                                    {{ memory.memAllocator || '--' }}
                                </span>
                            </div>
                        </div>
                    </a-card>
                </a-col>
                <a-col :xs="24" :lg="12">
                    <a-card title="缓存命中情况">
                        <div class="hit-rate">
                            <a-progress
                                type="circle"
                                :percent="stats.hitRate ?? 0"
                                :size="120"
                                :stroke-width="10"
                            />
                            <div class="hit-detail">
                                <div>
                                    <span>命中次数</span>
                                    <strong>
                                        {{ stats.keyspaceHits ?? 0 }}
                                    </strong>
                                </div>
                                <div>
                                    <span>未命中次数</span>
                                    <strong>
                                        {{ stats.keyspaceMisses ?? 0 }}
                                    </strong>
                                </div>
                            </div>
                        </div>
                        <div class="info-list">
                            <div class="info-item">
                                <span>过期 Key</span>
                                <span>{{ stats.expiredKeys ?? 0 }}</span>
                            </div>
                            <div class="info-item">
                                <span>淘汰 Key</span>
                                <span>{{ stats.evictedKeys ?? 0 }}</span>
                            </div>

                            <div class="info-item">
                                <span>拒绝连接</span>
                                <span>
                                    {{ stats.rejectedConnections ?? 0 }}
                                </span>
                            </div>
                        </div>
                    </a-card>
                </a-col>
            </a-row>
            <!-- 基础信息 -->
            <a-row :gutter="[16, 16]" class="section-row">
                <a-col :xs="24" :lg="12">
                    <a-card title="Redis 基础信息">

                        <a-descriptions
                            :column="{ xs: 1, sm: 2 }"
                            size="small"
                            bordered
                        >
                            <a-descriptions-item label="Redis 版本">
                                {{ server.redisVersion || '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="运行模式">
                                {{ server.redisMode || '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="运行角色">
                                {{ server.role || '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="端口">
                                {{ server.tcpPort ?? '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="进程 ID">
                                {{ server.processId ?? '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="运行时间">
                                {{ server.uptimeHuman || '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="操作系统" :span="2">
                                {{ server.operatingSystem || '--' }}
                            </a-descriptions-item>

                            <a-descriptions-item label="GCC 版本">
                                {{ server.gccVersion || '--' }}
                            </a-descriptions-item>
                        </a-descriptions>
                    </a-card>
                </a-col>
                <a-col :xs="24" :lg="12">
                    <a-card title="数据库信息">
                        <a-descriptions
                            :column="1"
                            size="small"
                            bordered
                        >
                            <a-descriptions-item label="数据库编号">
                                DB{{ database.databaseIndex ?? 0 }}
                            </a-descriptions-item>

                            <a-descriptions-item label="Key 总数">
                                {{ database.keyCount ?? 0 }}
                            </a-descriptions-item>

                            <a-descriptions-item label="过期 Key 数">
                                {{ database.expires ?? 0 }}
                            </a-descriptions-item>

                            <a-descriptions-item label="平均 TTL">
                                {{ formatTtl(database.avgTtlMillis) }}
                            </a-descriptions-item>

                            <a-descriptions-item label="运行时间">
                                {{ server.uptimeHuman || '--' }}
                            </a-descriptions-item>
                        </a-descriptions>
                    </a-card>
                </a-col>
            </a-row>
        </a-spin>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { message } from 'ant-design-vue'
import { ReloadOutlined } from '@ant-design/icons-vue'

// 接口
import { getRedisMonitoringInfo } from '@/api/backend/_ls/serverManage/redis'

// 加载状态
const loading = ref(false)
const loaded = ref(false)

// Redis 连接状态
const connected = ref(false)

// 自动刷新
const autoRefresh = ref(true)

// 刷新时间
const lastRefreshTime = ref('')

// Redis 数据
const server = reactive({})
const stats = reactive({})
const memory = reactive({})
const database = reactive({})

// 定时器
let refreshTimer = null

// 请求序号，避免旧请求覆盖新请求
let requestSequence = 0

// 监听自动刷新开关
watch(autoRefresh, () => {
    startRefresh()
})

onMounted(() => {
    loadData()
    startRefresh()
})

onBeforeUnmount(() => {
    stopRefresh()
    // 使尚未完成的请求结果失效
    requestSequence++

})

// 加载 Redis 监控数据
const loadData = async () => {
    if (loading.value) {
        return
    }

    loading.value = true
    const sequence = ++requestSequence

    try {
		const resp = await getRedisMonitoringInfo()

		if (!resp.success) {
			connected.value = false
        	message.error(resp.msg)
			return
		}

        const { serverInfo, statsInfo, memoryInfo, databaseInfo } = resp.data

        if (sequence !== requestSequence) {
            return
        }

        updateObject(server, serverInfo)
        updateObject(stats, statsInfo)
        updateObject(memory, memoryInfo)
        updateObject(database, databaseInfo)

        connected.value = true
        loaded.value = true

        lastRefreshTime.value = new Date().toLocaleString()
    } catch (error) {
        if (sequence !== requestSequence) {
            return
        }

        connected.value = false
        message.error(error?.message || 'Redis 监控数据获取失败')

    } finally {
        if (sequence === requestSequence) {
            loading.value = false
        }
    }
}

// 启动自动刷新
const startRefresh = () => {
    stopRefresh()

    if (!autoRefresh.value) {
        return
    }

    refreshTimer = setInterval(() => {
        loadData()
    }, 10000)
}

// 停止自动刷新
const stopRefresh = () => {
    if (refreshTimer) {
        clearInterval(refreshTimer)
        refreshTimer = null
    }
}

// 更新响应数据
const updateObject = (target, source) => {
    Object.keys(target).forEach(key => {
        delete target[key]
    })
    Object.assign(target, source || {})
}

// 格式化数字
const formatNumber = (value) => {
    if (value === null || value === undefined) {
        return '--'
    }
    return Number(value).toFixed(2)
}

// 格式化
const formatTtl = (value) => {
    if (value === null || value === undefined) {
        return '--'
    }

    if (value <= 0) {
        return '0 毫秒'
    }

    if (value < 1000) {
        return `${value} 毫秒`
    }
    return `${(value / 1000).toFixed(2)} 秒`
}
</script>

<style scoped>
.redis-monitor {
    padding: 16px;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 16px;
}

.page-title {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 18px;
    font-weight: 600;
}

.page-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}

.refresh-time {
    color: #999;
    font-size: 12px;
}

.error-alert {
    margin-bottom: 16px;
}

.stat-description {
    color: #999;
    font-size: 12px;
    margin-top: 12px;
}

.section-row {
    margin-top: 16px;
}

.progress-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
}

.info-list {
    margin-top: 20px;
}

.info-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
    border-bottom: none;
}

.hit-rate {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 40px;
    padding: 12px 0;
}

.hit-detail {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.hit-detail div {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.hit-detail span {
    color: #999;
    font-size: 12px;
}

.hit-detail strong {
    font-size: 20px;
}

@media (max-width: 768px) {
    .redis-monitor {
        padding: 8px;
    }

    .page-header {
        align-items: flex-start;
    }

    .hit-rate {
        gap: 20px;
    }
}
</style>
