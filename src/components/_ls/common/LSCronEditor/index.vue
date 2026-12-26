
<template>
  	<div class="cron-editor">
  	  	<!-- 表达式 -->
  	  	<a-input
  	  	  	v-model:value="cronValue"
  	  	  	placeholder="请输入 Quartz Cron 表达式"
			:disabled="disabled"
  	  	/>
		<!-- 内部编辑控件：不参与外层 Form.Item 字段收集 -->
    	<a-form-item-rest>
  	  		<a-tabs v-model:activeKey="activeKey">
  	  		  	<a-tab-pane
  	  		  	  	v-for="field in fields"
  	  		  	  	:key="field.key"
  	  		  	  	:tab="field.name"
  	  		  	>
  	  		  	  	<div class="field-content">
  	  		  	  	  	<a-radio-group
  	  		  	  	  	  	v-model:value="field.mode"
  	  		  	  	  	  	@change="handleFieldChange(field)"
  	  		  	  	  	>
  	  		  	  	  	  	<a-radio-button value="every">每一{{ field.name }}</a-radio-button>
  	  		  	  	  	  	<a-radio-button value="range">周期</a-radio-button>
  	  		  	  	  	  	<a-radio-button value="step">间隔</a-radio-button>
  	  		  	  	  	  	<a-radio-button value="specific">指定值</a-radio-button>
  	  		  	  	  	  	<a-radio-button v-if="field.key === 'day' || field.key === 'week'" value="unspecific">不指定</a-radio-button>
  	  		  	  	  	  	<a-radio-button value="custom">自定义</a-radio-button>
  	  		  	  	  	</a-radio-group>
  	  		  	  	  	<div class="field-form">
							<!-- 每一个单位 -->
  	  		  	  	  	  	<template v-if="field.mode === 'every'">每一{{ field.name }}执行</template>
							<!-- 周期 -->
  	  		  	  	  	  	<template v-else-if="field.mode === 'range'">
  	  		  	  	  	  	  	<a-input-number
  	  		  	  	  	  	  	  	v-model:value="field.start"
  	  		  	  	  	  	  	  	:min="field.min"
  	  		  	  	  	  	  	  	:max="field.max"
									@change="handleFieldChange(field)"
  	  		  	  	  	  	  	/>
  	  		  	  	  	  	  	至
  	  		  	  	  	  	  	<a-input-number
  	  		  	  	  	  	  	  	v-model:value="field.end"
  	  		  	  	  	  	  	  	:min="field.min"
  	  		  	  	  	  	  	  	:max="field.max"
									@change="handleFieldChange(field)"
  	  		  	  	  	  	  	/>
  	  		  	  	  	  	</template>
							<!-- 间隔 -->
  	  		  	  	  	  	<template v-else-if="field.mode === 'step'">
  	  		  	  	  	  	  	从
  	  		  	  	  	  	  	<a-input-number
  	  		  	  	  	  	  	  	v-model:value="field.start"
  	  		  	  	  	  	  	  	:min="field.min"
  	  		  	  	  	  	  	  	:max="field.max"
									@change="handleFieldChange(field)"
  	  		  	  	  	  	  	/>
  	  		  	  	  	  	  	开始，每隔
  	  		  	  	  	  	  	<a-input-number
  	  		  	  	  	  	  	  	v-model:value="field.step"
  	  		  	  	  	  	  	  	:min="1"
  	  		  	  	  	  	  	  	:max="field.max - field.min + 1"
									@change="handleFieldChange(field)"
  	  		  	  	  	  	  	/>
  	  		  	  	  	  	  	个单位执行
  	  		  	  	  	  	</template>
							<!-- 指定值 -->
  	  		  	  	  	  	<template v-else-if="field.mode === 'specific'">
								<a-select
							        v-model:value="field.specific"
							        mode="multiple"
							        placeholder="请选择时间值"
							        style="width: 100%;"
							        @change="handleSpecificSelect(field, $event)"
							    >
									<a-select-option
										v-for="value in timeRangeOptions[field.key]"
										:value="value.toString()"
										:label="value.toString()"
									/>
								</a-select>
  	  		  	  	  	  	</template>
							<!-- 不指定 -->
  	  		  	  	  	  	<template v-else-if="field.mode === 'unspecific'">不指定</template>
							<!-- 自定义 -->
  	  		  	  	  	  	<template v-else>
  	  		  	  	  	  	  	<a-input
  	  		  	  	  	  	  	  	v-model:value="field.value"
  	  		  	  	  	  	  	  	placeholder="输入 Cron 字段表达式"
									@change="handleFieldChange(field)"
  	  		  	  	  	  	  	/>
  	  		  	  	  	  	</template>
  	  		  	  	  	</div>
  	  		  	  	</div>
  	  		  	</a-tab-pane>
				<template #rightExtra>
				    <Help />
				</template>
  	  		</a-tabs>
		</a-form-item-rest>
  		<a-alert
  		  	v-if="error"
  		  	type="error"
  		  	show-icon
  		  	:message="error"
  		/>
  		<a-alert
  		  	v-else
  		  	type="success"
  		  	show-icon
  		  	message="Cron 表达式格式正确"
  		/>
  	</div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  	FIELD_CONFIG,
  	parseCron,
  	buildCron,
  	validateCron,
} from './cronParser'

// 组件
import Help from './Help.vue'

const props = defineProps({
	// 禁用
  	disabled: {
		type: Boolean,
  	  	default: false
  	},
	// cron 表达式值
	value: {
		type: String,
		default: '* * * * * ? *'
	}
})

const emit = defineEmits([
	'update:value',
  	'change',
  	'error'
])

// cron 表达式值
const cronValue = computed({
	get: () => props.value,
	set: value => emit('update:value', value)
})

const activeKey = ref('second')
const error = ref('')

// 记录组件内部最近生成的表达式
const lastGeneratedValue = ref(null)

// 可视化字段
const fields = reactive([])

onMounted(() => {
	Object.assign(fields, FIELD_CONFIG.map(item => ({
  	  	...item,
  	  	value: item.key === 'day' ?
			'?' :
			item.key === 'week' ? '*' : '*',
  	  	mode: 'every',
  	  	start: item.min,
  	  	end: item.max,
  	  	step: 1,
		specific: [item.min]
  	})))
})

// 时间范围数组
const timeRangeOptions = computed(() => {
	const result = {}
	FIELD_CONFIG.forEach(item => {
		result[item.key] = Array.from(
			{ length: item.max - item.min + 1 },
			(_, i) => item.min + i
		)
	})
	console.log(result)
	return result
})

// 可视化字段变化
const handleFieldChange = (field) => {
	const mode = field.mode

	if (mode === 'every') {
		field.value = '*'
	} else if (mode === 'range') {
		field.value = `${field.start}-${field.end}`
	} else if (mode === 'step') {
		field.value = `${field.start}/${field.step}`
	} else if (mode === 'specific') {
		field.value = field.specific.join(',')
	}

	generateExpression()
}

// 多选选择器修改
const handleSpecificSelect = (field, values) => {
    field.value = values.join(',')
    generateExpression()
}

// 通过cron表达式解析成fields
const parseExpression = (expression) => {
  	const result = parseCron(expression)

  	fields.forEach(field => {
  	  	const value = result.fields[field.key]?.value

  	  	if (!value || value === '') {
			return
		}

  	  	field.value = value
  	  	field.mode = 'custom'

  	  	if (value === '*') {
  	  	  	field.mode = 'every'
  	  	} else if (value === '?') {
			if (field.key === 'day' || field.key === 'week') {
				field.mode = 'unspecific'
			}
		} else if (/^\d+-\d+$/.test(value)) {
  	  	  	const [start, end] = value.split('-').map(Number)
  	  	  	field.mode = 'range'
  	  	  	field.start = start
  	  	  	field.end = end
  	  	} else if (/^\d+\/\d+$/.test(value)) {
  	  	  	const [start, step] = value.split('/').map(Number)
  	  	  	field.mode = 'step'
  	  	  	field.start = start
  	  	  	field.step = step
  	  	} else {
			// 是否是指定值
			let isSpecific = true
			const split = value.split(',')

			for (const item of split) {
				const num = Number(item)

				// 不为整数 且 不在时间范围内
				if (!/^\d+$/.test(item)
					|| num < field.key.min || num > field.max) {
					isSpecific = false
					break
				}
			}

			if (isSpecific) {
  	  	  		field.mode = 'specific'
				field.specific = split
			}
		}
  	})
}

// 通过fields生成cron表达式
const generateExpression = () => {
  	try {
  	  	const data = {}

  	  	fields.forEach(field => {
  	  	  	let value = field.value

  	  	  	if (field.mode === 'range') {
  	  	  	  	value = `${field.start}-${field.end}`
  	  	  	} else if (field.mode === 'step') {
  	  	  	  	value = `${field.start}/${field.step}`
  	  	  	} else if (field.mode === 'every') {
  	  	  	  	value = '*'
  	  	  	}
  	  	  	data[field.key] = { value }
  	  	})

  	  	// 默认使用六位表达式
  	  	if (data.day.value === '*' && data.week.value === '*') {
  	  	  	data.week.value = '?'
  	  	}

  	  	const expression = buildCron(data)

  	  	// 标记组件内部生成的表达式
  	  	lastGeneratedValue.value = expression

  	  	cronValue.value = expression
  	  	error.value = ''
  	  	emit('change', expression)
  	} catch (e) {
  	  	error.value = e.message
  	  	emit('error', e.message)
  	}
}

// 监听cron表达式变化
watch(
  	() => props.value,
  	value => {
		// 组件内部生成的表达式不需要重复解析
		if (value === lastGeneratedValue.value) {
			lastGeneratedValue.value = null
			return
		}

		// 外部更新表达式，清除内部标记
		lastGeneratedValue.value = null

    	try {
			// 校验语法
	    	validateCron(value)
			// 解析cron表达式
	    	parseExpression(value)

	    	error.value = ''
	    	emit('change', value)
	  	} catch (e) {
	    	error.value = e.message
	    	emit('error', e.message)
	  	}
  	},
  	{
		immediate: true,
		flush: 'sync'
	}
)
</script>

<style scoped>
.cron-editor {
  	width: 100%;
}

.field-content {
	padding: 12px 0;
}

.field-form {
  	display: flex;
  	align-items: center;
  	flex-wrap: wrap;
  	gap: 12px;
  	margin-top: 20px;
}
</style>
