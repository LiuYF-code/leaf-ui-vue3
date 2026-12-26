<template>
	<div class="container">
		<a-row :gutter="16">
			<a-col :xl="12" :lg="24" style="margin-bottom: 16px">
				<a-card class="info-card" title="服务器信息">
					<template #extra><CloudServerOutlined /></template>
					<a-table
						:columns="columns"
						:data-source="serverInfo"
						:pagination="false"
						size="small"
						bordered
					></a-table>
				</a-card>
			</a-col>
			<a-col :xl="12" :lg="24" style="margin-bottom: 16px">
				<a-card class="info-card" title="Java虚拟机信息">
					<template #extra><CoffeeOutlined /></template>
					<a-table
						:columns="columns"
						:data-source="javaVMInfo"
						:pagination="false"
						size="small"
						bordered
					></a-table>
				</a-card>
			</a-col>
		</a-row>
		<a-card title="CPU信息">
			<template #extra>
				<a-radio-group
					v-model:value="cpuRefreshInterval"
					@change="handleChangeTimer"
				>
					<a-radio-button :value="1000">1秒</a-radio-button>
					<a-radio-button :value="2000">2秒</a-radio-button>
					<a-radio-button :value="3000">3秒</a-radio-button>
					<a-radio-button :value="5000">5秒</a-radio-button>
					<a-radio-button :value="10000">10秒</a-radio-button>
					<a-radio-button :value="-1">暂停</a-radio-button>
				</a-radio-group>
			</template>
			<div>
				<span><strong>核心数:</strong>{{ cpuInfo.coreCount }}</span>
				<span style="margin-left: 20px;"><strong>负载率:</strong>{{ cpuInfo.loadRate }}%</span>
				<div class="chart-container">
					<div ref="chartRef" style="width: 100%; height: 400px"></div>
				</div>
			</div>
		</a-card>
		<a-card title="内存信息">
			<template #extra><PieChartOutlined /></template>
			<a-table
				:columns="memoryColumns"
				:data-source="memoryInfo"
				:pagination="false"
				size="small"
				bordered
			></a-table>
		</a-card>
		<a-card title="磁盘信息">
			<template #extra><HddOutlined /></template>
			<a-table
				:columns="diskColumns"
				:data-source="diskInfo"
				:pagination="false"
				size="small"
				bordered
			></a-table>
		</a-card>
	</div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import {
	CloudServerOutlined,
	CoffeeOutlined,
	PieChartOutlined,
	HddOutlined
} from '@ant-design/icons-vue'
import * as echarts from 'echarts'

// 配置
import { columns, memoryColumns, diskColumns, option } from './js/config'

// 接口
import { getServerInfo, getCpuInfo, getMemoryInfo } from '@/api/backend/_ls/serverManage/server'

// ref
const chartRef = ref()
let chart

// 数据
const serverInfo = ref([])
const javaVMInfo = ref([])
const cpuInfo = ref({})
const memoryInfo = ref([])
const diskInfo = ref([])

// 定时器
let cpuTimer
let memoryTimer

// cpu 刷新间隔
const cpuRefreshInterval = ref(2000)

onMounted(() => {
	loadServerInfo()
	loadCpuInfo()
	loadMemoryInfo()

	chart = echarts.init(chartRef.value)
	// 响应式调整
    window.addEventListener('resize', () => {
        chart.resize()
    })

	cpuTimer = setInterval(loadCpuInfo, cpuRefreshInterval.value)
	memoryTimer = setInterval(loadMemoryInfo, 5000)
})

// 卸载组件
onBeforeUnmount(() => {
	// 清除定时器
  	if (cpuTimer !== null) {
    	clearInterval(cpuTimer)
	}

	if (memoryTimer !== null) {
		clearInterval(memoryTimer)
	}
})

const loadServerInfo = async () => {
	const resp = await getServerInfo()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	serverInfo.value = resp.data.serverInfo
	javaVMInfo.value = resp.data.javaVMInfo
	diskInfo.value = resp.data.diskInfo
}

const CPU_MAX_LENGTH = 30

const loadCpuInfo = async () => {
	const resp = await getCpuInfo()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	cpuInfo.value = resp.data

	if (option.xAxis.data.length < CPU_MAX_LENGTH) {
        option.xAxis.data.push(new Date().toLocaleTimeString());
        option.series[0].data.push(cpuInfo.value.loadRate);
    } else {
		// 数组后移
        for (let i = 0; i < CPU_MAX_LENGTH - 1; i++) {
            option.xAxis.data[i] = option.xAxis.data[i + 1]
            option.series[0].data[i] = option.series[0].data[i + 1]
        }

        option.xAxis.data[CPU_MAX_LENGTH - 1] = new Date().toLocaleTimeString()
        option.series[0].data[CPU_MAX_LENGTH - 1] = cpuInfo.value.loadRate
    }

  	chart.setOption(option)
}

const loadMemoryInfo = async () => {
	const resp = await getMemoryInfo()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	memoryInfo.value = resp.data
}

const handleChangeTimer = () => {
	if (cpuTimer != null) {
		clearInterval(cpuTimer)
	}

    if (cpuRefreshInterval.value > 0) {
        cpuTimer = setInterval(loadCpuInfo, cpuRefreshInterval.value)
    }
}
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 5px);
}

.ant-card {
    margin-bottom: 16px;
}

.info-card {
    height: 100%;
}
</style>
