<!-- 图标选择器组件 -->
<template>
	<div class="icon-picker">
		<a-input
			v-model:value="modelValue"
			placeholder="请选择图标"
			readonly
			:size="size"
			:disabled="disabled"
			@click="open = true"
			class="icon-trigger"
		>
			<template #prefix>
				<component
					v-if="modelValue"
					:is="modelValue"
					style="font-size: 18px"
				/>
				<QuestionOutlined v-else style="font-size: 18px; color: #bfbfbf" />
			</template>
			<template #suffix>
				<CloseCircleFilled v-if="!disabled" @click="modelValue = null" class="clear-icon" />
			</template>
		</a-input>

		<!-- 弹窗 -->
		<a-modal
			v-model:open="open"
			title="选择图标"
			width="900px"
			:footer="null"
			destroyOnClose
		>
			<!-- 搜索 -->
			<a-form-item-rest>
				<a-input
					v-model:value="keyword"
					placeholder="搜索图标"
					allow-clear
				>
					<template #prefix>
						<SearchOutlined />
					</template>
				</a-input>
			</a-form-item-rest>

			<!-- 分类 -->
			<div class="toolbar">
				<a-form-item-rest>
					<a-radio-group v-model:value="category">
						<a-radio-button value="all"> 全部 </a-radio-button>
						<a-radio-button
							v-for="item in categoryOptions"
							:key="item.value"
							:value="item.value"
						>
							{{ item.label }}
						</a-radio-button>
					</a-radio-group>
				</a-form-item-rest>
			</div>

			<!-- 图标列表 -->
			<div class="icon-list">
				<div
					v-for="item in filterIcons"
					:key="item.name"
					class="icon-item"
					:class="{ active: modelValue === item.name }"
					@click="handleSelect(item)"
				>
					<component :is="item.component" class="icon" />
					<div class="icon-name">
						{{ item.name }}
					</div>
				</div>
			</div>
		</a-modal>
	</div>
</template>

<script setup>
import * as Icons from '@ant-design/icons-vue'
import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'

const props = defineProps({
	size: {
		type: String,
		default: 'middle',
	},
	disabled: {
		type: Boolean,
		default: false,
	},
})

const modelValue = defineModel('value')

const emit = defineEmits(['change'])

const open = ref(false)

const keyword = ref('')

const category = ref('all')

/**
 * 分类配置
 */
const categoryMap = [
	{
		label: '方向',
		value: 'direction',
		keywords: ['Arrow', 'Left', 'Right', 'Up', 'Down', 'Caret'],
	},
	{
		label: '编辑',
		value: 'edit',
		keywords: ['Edit', 'Delete', 'Form', 'Copy', 'Scissor'],
	},
	{
		label: '数据',
		value: 'data',
		keywords: ['Pie', 'Bar', 'Line', 'Area', 'Radar'],
	},
	{
		label: '文件',
		value: 'file',
		keywords: ['File', 'Folder', 'Inbox', 'Book'],
	},
	{
		label: '用户',
		value: 'user',
		keywords: ['User', 'Team', 'Contacts', 'Idcard'],
	},
	{
		label: '品牌',
		value: 'brand',
		keywords: ['Github', 'Wechat', 'QQ', 'Chrome', 'Ali'],
	},
]

const categoryOptions = computed(() =>
	categoryMap.map((item) => ({
		label: item.label,
		value: item.value,
	}))
)

/**
 * 所有图标
 */
const allIcons = Object.keys(Icons)
	.filter((key) => {
		const value = Icons[key]
		return key !== 'default' && value?.displayName
	})
	.map((name) => {
		let type = 'other'

		const categoryItem = categoryMap.find((item) =>
			item.keywords.some((keyword) => name.includes(keyword))
		)

		if (categoryItem) {
			type = categoryItem.value
		}

		return {
			name,
			type,
			component: Icons[name],
		}
	})

/**
 * 当前图标
 */
const currentIcon = computed(() => {
	return Icons[modelValue.value]
})

/**
 * 过滤图标
 */
const filterIcons = computed(() => {
	return allIcons.filter((item) => {
		const matchKeyword = item.name
			.toLowerCase()
			.includes(keyword.value.toLowerCase())

		const matchCategory =
			category.value === 'all' || item.type === category.value

		return matchKeyword && matchCategory
	})
})

/**
 * 选择
 */
const handleSelect = (item) => {
	emit('change', item)
	modelValue.value = item.name
	message.success(`已选择 ${item.name}`)
	open.value = false
}
</script>

<style scoped>
.clear-icon {
	font-size: 12px;
	color: #bfbfbf;
	cursor: pointer;
}

.clear-icon:hover {
	color: #999999;
}

.toolbar {
	margin: 16px 0;
}

.icon-list {
	height: 500px;
	overflow-y: auto;
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
	gap: 12px;
	align-items: start;
	align-content: start;
}

.icon-item {
	height: 90px;
	padding: 12px 8px;
	border: 1px solid #f0f0f0;
	border-radius: 8px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	cursor: pointer;
	transition: all 0.2s;
}

.icon-item:hover {
	border-color: #1677ff;
	transform: translateY(-2px);
}

.icon-item.active {
	background: #e6f4ff;
	border-color: #1677ff;
}

.icon {
	font-size: 24px;
}

.icon-name {
	margin-top: 8px;
	font-size: 12px;
	word-break: break-all;
}
</style>
