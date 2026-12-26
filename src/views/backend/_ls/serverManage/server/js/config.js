// 服务器信息 Java虚拟机信息 表格列配置
export const columns = [
	{
		title: '属性',
		dataIndex: 'name',
		width: '30%',
	},
	{
		title: '值',
		dataIndex: 'value',
	},
]

// 内存信息表格列配置
export const memoryColumns = [
	{
		title: '',
		dataIndex: 'name',
		width: '20%'
	},
	{
		title: '内存',
		dataIndex: 'value',
	},
	{
		title: 'JVM',
		dataIndex: 'jvmValue',
	}
]

// 磁盘信息表格列配置
export const diskColumns = [
	{
		title: '盘符路径',
		dataIndex: 'path',
	},
	{
		title: '文件系统',
		dataIndex: 'type',
	},
	{
		title: '总大小',
		dataIndex: 'totalSize',
	},
	{
		title: '已用大小',
		dataIndex: 'usedSize',
	},
	{
		title: '可用大小',
		dataIndex: 'remainSize',
	},
	{
		title: '已用百分比',
		dataIndex: 'usedPercentage',
	}
]

// 图表配置
export const option = {
	tooltip: {
		trigger: 'axis',
		formatter: '{b}<br/>{a0}: {c0}%'
	},
	xAxis: {
		type: 'category',
		data: [],
		axisLabel: {
			rotate: 45
		}
	},
	yAxis: {
		type: 'value',
		axisLabel: {
			formatter: '{value}%'
		},
		min: 0,
		// max: 100
	},
	series: [{
		name: 'CPU负载率',
		type: 'line',
		data: [],
		smooth: true,
		lineStyle: {
			color: '#1890ff',
			width: 2
		},
		areaStyle: {
			color: {
				type: 'linear',
				x: 0,
				y: 0,
				x2: 0,
				y2: 1,
				colorStops: [{
					offset: 0,
					color: 'rgba(24, 144, 255, 0.5)'
				}, {
					offset: 1,
					color: 'rgba(24, 144, 255, 0.1)'
				}]
			}
		},
		symbol: 'circle',
		symbolSize: 6,
		itemStyle: {
			color: '#1890ff'
		}
	}],
	grid: {
		left: '1%',
		right: '1%',
		bottom: '2%',
		containLabel: true
	}
}
