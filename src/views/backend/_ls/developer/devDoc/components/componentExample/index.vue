<template>
	<div class="component-example">
		<!-- 左侧组件导航 -->
		<aside class="component-sidebar">
			<div class="sidebar-header">
				<div class="sidebar-title">组件示例</div>
				<div class="sidebar-desc">通用组件库与使用文档</div>
			</div>
			<a-input
				v-model:value="searchValue"
				placeholder="搜索组件..."
				allow-clear
				class="search-input"
			/>
			<div class="component-menu">
				<div
					v-for="group in filteredGroups"
					:key="group.name"
					class="menu-group"
				>
					<div class="group-title">{{ group.name }}</div>
					<div
						v-for="item in group.children"
						:key="item.key"
						class="menu-item"
						:class="{ active: selectedKey === item.key }"
						@click="selectComponent(item)"
					>
						<span>{{ item.name }}</span>
						<span v-if="item.isNew" class="new-tag">NEW</span>
					</div>
				</div>
				<a-empty
					v-if="filteredGroups.length === 0"
					description="没有找到相关组件"
					:image="false"
				/>
			</div>
		</aside>
		<!-- 右侧内容 -->
		<main class="component-content" v-if="activeItem">
			<!-- 组件介绍 -->
			<div class="content-header">
				<div>
					<div class="component-title">
						{{ activeItem.name }}
					</div>
					<div class="component-desc">
						{{ activeItem.description }}
					</div>
				</div>
				<a-tag color="blue">{{ activeItem.category }}</a-tag>
			</div>

			<!-- 组件预览 -->
			<section class="demo-card">
				<div class="section-header">
					<div>
						<div class="section-title">组件预览</div>
						<div class="section-desc">在这里体验组件的实际效果</div>
					</div>
				</div>

				<div class="demo-container">
					<!-- 图标 -->
					<div v-if="selectedKey === 'LSAntdIcon'" class="demo-flex">
						<a-select v-model:value="demoIconType" :options="iconOptions" style="width: 190px" />
						<LSAntdIcon :type="demoIconType" :style="{ fontSize: '28px', color: '#1677ff' }" />
					</div>

					<!-- 图标选择器 -->
					<div v-else-if="selectedKey === 'LSAntdIconPicker'" class="input-demo">
						<LSAntdIconPicker v-model:value="selectedIcon" />
						<div class="result-text">当前值：{{ selectedIcon || '未选择' }}</div>
					</div>

					<!-- 递归菜单 -->
					<div v-else-if="selectedKey === 'LSAntdMenu'" class="demo-menu">
						<a-menu
							mode="inline"
							:selectedKeys="demoMenuSelectedKeys"
							@click="handleDemoMenuSelected"
						>
							<LSAntdMenu
								:data="demoMenus"
								:model="demoMenuModel"
								@itemClick="handleDemoMenuItemClick"
							/>
						</a-menu>
						<div class="result-text">最近点击：{{ demoMenuLastClick || '暂无' }}</div>
					</div>

					<!-- 增强弹窗 -->
					<div v-else-if="selectedKey === 'LSAntdModel'" class="demo-flex">
						<a-button type="primary" @click="demoModalOpen = true">打开增强弹窗</a-button>
						<span class="result-text">已打开 {{ demoModalInitCount }} 次，可拖拽标题栏移动</span>
						<LSAntdModel
							v-model:open="demoModalOpen"
							title="增强弹窗示例"
							width="560px"
							max-height="60vh"
							enable-drag
							@init="handleDemoModalInit"
						>
							<div class="demo-modal-body">
								<p>这是默认插槽内容。</p>
								<p>弹窗支持固定宽高、滚动内容、全屏、圆角以及标题栏拖拽。</p>
							</div>
							<template #footer>
								<a-button type="primary" @click="demoModalOpen = false">确定</a-button>
								<a-button @click="demoModalOpen = false">取消</a-button>
							</template>
						</LSAntdModel>
					</div>

					<!-- 增强表格 -->
					<div v-else-if="selectedKey === 'LSAntdTable'" class="demo-table">
						<LSAntdTable
							row-key="id"
							:columns="demoTableColumns"
							:data-source="demoTableData"
							:pagination="false"
							:scroll="{ x: 520, y: 220 }"
							@rowClick="handleDemoRowClick"
						/>
						<div class="result-text">最近点击行：{{ demoTableLastRow || '暂无' }}</div>
					</div>

					<!-- 表格操作栏 -->
					<div v-else-if="selectedKey === 'LSTableOperator'" class="demo-table">
						<LSTableOperator
							v-model:tableColumns="demoOperatorColumns"
							enable-refresh
							enable-full-screen
							enable-column-display
							btn-right-size="small"
							@handleRefresh="handleDemoRefresh"
						>
							<template #btnGroup>
								<a-button type="primary" size="small">新建</a-button>
							</template>
							<template #table>
								<a-table
									:columns="visibleDemoOperatorColumns"
									:data-source="demoOperatorData"
									pagination="false"
									size="small"
								/>
							</template>
						</LSTableOperator>
					</div>

					<!-- 文件上传 -->
					<div v-else-if="selectedKey === 'LSUpload'" class="demo-upload">
						<LSUpload
							v-model:urlList="demoFileList"
							accept=".pdf,.docx,.png,.jpg,.zip"
							multiple
							:max-count="5"
							:max-size="10"
							upload-text="上传附件"
							tip="最多 5 个文件，单个文件不超过 10MB"
							@upload="handleDemoFileUpload"
						/>
					</div>

					<!-- 图片上传 -->
					<div v-else-if="selectedKey === 'LSUploadImage'" class="demo-flex">
						<LSUploadImage
							v-model:src="demoImageSrc"
							width="120px"
							:max-size="2048"
							cropper
							:aspect-ratio="1"
							round
							output-type="png"
							@upload="handleDemoImageUpload"
						/>
						<div class="result-text">上传图片后可悬浮预览或删除，开启裁剪时会先进入裁剪弹窗。</div>
					</div>

					<!-- 富文本编辑器 -->
					<div v-else-if="selectedKey === 'LSWangEditor'" class="demo-editor">
						<LSWangEditor
							v-model:value="demoEditorValue"
							height="320px"
							@upload="handleDemoEditorUpload"
						/>
					</div>

					<!-- Cron 编辑器 -->
					<div v-else-if="selectedKey === 'LSCronEditor'" class="demo-cron">
						<LSCronEditor v-model:value="demoCronValue" />
						<div class="result-text">当前表达式：{{ demoCronValue }}</div>
					</div>

					<!-- 图片裁剪 -->
					<div v-else-if="selectedKey === 'LSImageCropperModal'" class="demo-flex">
						<a-button type="primary" @click="triggerCropSelect">选择图片并裁剪</a-button>
						<input
							ref="cropInputRef"
							type="file"
							accept="image/*"
							hidden
							@change="handleCropFileChange"
						/>
						<span class="result-text">{{ cropResultName ? '裁剪结果：' + cropResultName : '支持旋转、缩放和 1:1 圆形输出' }}</span>
						<LSImageCropperModal
							v-model:open="demoCropOpen"
							:file="demoCropFile"
							:aspect-ratio="1"
							round
							output-type="png"
							@confirm="handleDemoCropConfirm"
						/>
					</div>

					<!-- 代码查看器 -->
					<div v-else-if="selectedKey === 'LSCodeViewer'" class="demo-code-viewer">
						<LSCodeViewer
							:code="demoCode"
							lang="javascript"
							height="260px"
							:line-number="true"
							theme="dark"
						/>
					</div>
				</div>
			</section>
			<!-- 示例代码 -->
			<section class="code-card">
				<div class="section-header">
					<div>
						<div class="section-title">示例代码</div>
						<div class="section-desc">复制代码即可在项目中使用</div>
					</div>
					<div class="code-actions">
						<a-tag>Vue 3</a-tag>
						<a-button
							size="small"
							type="primary"
							ghost
							@click="copyCode"
						>复制代码</a-button>
					</div>
				</div>
				<div class="code-container">
					<div class="code-toolbar">
						<span>{{ activeItem.fileName }}</span>
						<span>Vue</span>
					</div>
					<pre><code>{{ activeItem.code }}</code></pre>
				</div>
			</section>
			<!-- 属性说明 -->
			<section class="props-card" v-if="activeItem.props?.length">
				<div class="section-header">
					<div>
						<div class="section-title">属性说明</div>
						<div class="section-desc">组件支持的 Props、v-model 与透传属性</div>
					</div>
				</div>
				<a-table
					:columns="propColumns"
					:data-source="activeItem.props"
					:pagination="false"
					size="small"
					row-key="name"
				/>
			</section>
		</main>
		<main v-else class="empty-content"><a-empty description="请选择一个组件" /></main>
	</div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'

// 组件列表
import { componentGroups } from './js/config.js'

// 公共组件
import {
	AntdIcon as LSAntdIcon,
	AntdIconPicker as LSAntdIconPicker,
	AntdMenu as LSAntdMenu,
	AntdModel as LSAntdModel,
	AntdTable as LSAntdTable,
	LSTableOperator,
} from '@/components/_ls/ls-components'
import LSCodeViewer from '@/components/_ls/viewer/LSCodeViewer.vue'
import LSCronEditor from '@/components/_ls/common/LSCronEditor/index.vue'
import LSImageCropperModal from '@/components/_ls/common/LSImageCropperModal.vue'
import LSUpload from '@/components/_ls/common/LSUpload.vue'
import LSUploadImage from '@/components/_ls/common/LSUploadImage.vue'
import LSWangEditor from '@/components/_ls/common/LSWangEditor.vue'

const searchValue = ref('')
const selectedKey = ref('LSAntdIcon')

// 图标
const iconOptions = [
	{ label: 'SearchOutlined', value: 'SearchOutlined' },
	{ label: 'SettingOutlined', value: 'SettingOutlined' },
	{ label: 'UserOutlined', value: 'UserOutlined' },
	{ label: 'DeleteOutlined', value: 'DeleteOutlined' },
]
const demoIconType = ref('SearchOutlined')
const selectedIcon = ref('SearchOutlined')

// 递归菜单
const demoMenus = [
	{
		id: 'dashboard',
		menuName: '工作台',
		icon: 'DashboardOutlined',
		type: '2',
		isShow: '1',
	},
	{
		id: 'system',
		menuName: '系统管理',
		icon: 'SettingOutlined',
		type: '1',
		isShow: '1',
		children: [
			{ id: 'user', menuName: '用户管理', icon: 'UserOutlined', type: '2', isShow: '1' },
			{ id: 'role', menuName: '角色管理', icon: 'TeamOutlined', type: '2', isShow: '1' },
		],
	},
	{
		id: 'file',
		menuName: '文件管理',
		icon: 'FolderOutlined',
		type: '2',
		isShow: '1',
	},
]
const demoMenuModel = {
	key: 'id',
	label: 'menuName',
	icon: 'icon',
	children: 'children',
	hidden: (item) => item.isShow === '1',
	isItem: (item) => item.type !== '1',
}
const demoMenuSelectedKeys = ref(['user'])
const demoMenuLastClick = ref('')

// 增强弹窗
const demoModalOpen = ref(false)
const demoModalInitCount = ref(0)

// 增强表格
const demoTableColumns = [
	{ title: '姓名', dataIndex: 'name', width: 120 },
	{ title: '账号', dataIndex: 'account', width: 150 },
	{ title: '角色', dataIndex: 'role' },
	{ title: '状态', dataIndex: 'status', width: 100 },
]
const demoTableData = [
	{ id: '1', name: '超级管理员', account: 'leafadmin', role: '系统管理员', status: '正常' },
	{ id: '2', name: '张三', account: 'zhangsan', role: '普通用户', status: '正常' },
	{ id: '3', name: '李四', account: 'lisi', role: '运营人员', status: '禁用' },
]
const demoTableLastRow = ref('')

// 表格操作栏
const demoOperatorColumns = ref([
	{ key: 'name', title: '姓名', visible: true },
	{ key: 'account', title: '账号', visible: true },
	{ key: 'role', title: '角色', visible: true },
	{ key: 'status', title: '状态', visible: true },
])
const demoOperatorData = demoTableData
const visibleDemoOperatorColumns = computed(() =>
	demoOperatorColumns.value
		.filter((item) => item.visible)
		.map((item) => ({ title: item.title, dataIndex: item.key }))
)

// 上传
const demoFileList = ref([])
const demoImageSrc = ref('')

// 富文本
const demoEditorValue = ref('<p>欢迎使用 <strong>Leaf UI</strong> 富文本编辑器！</p>')

// Cron
const demoCronValue = ref('* * * * * ? *')

// 图片裁剪
const cropInputRef = ref()
const demoCropOpen = ref(false)
const demoCropFile = ref(null)
const cropResultName = ref('')

// 代码查看器
const demoCode = `import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')`

// 属性表格
const propColumns = [
	{ title: '属性', dataIndex: 'name', width: 150 },
	{ title: '说明', dataIndex: 'description' },
	{ title: '类型', dataIndex: 'type', width: 130 },
	{ title: '默认值', dataIndex: 'defaultValue', width: 130 },
]

// 搜索过滤
const filteredGroups = computed(() => {
	const keyword = searchValue.value.trim().toLowerCase()

	return componentGroups
		.map((group) => ({
			...group,
			children: group.children.filter(
				(item) => {
					item.code = item.code?.trim()
					return !keyword ||
						item.name.toLowerCase().includes(keyword) ||
						item.description.toLowerCase().includes(keyword)
				}
			),
		}))
		.filter((group) => group.children.length > 0)
})

// 当前组件
const activeItem = computed(() => {
	for (const group of componentGroups) {
		const item = group.children.find(
			(item) => item.key === selectedKey.value
		)
		if (item) return item
	}
	return null
})

// 选择组件
const selectComponent = (item) => {
	selectedKey.value = item.key
}

const handleDemoMenuSelected = ({ key }) => {
	demoMenuSelectedKeys.value = [key]
}

const handleDemoMenuItemClick = (item) => {
	demoMenuLastClick.value = item.menuName
}

const handleDemoModalInit = () => {
	demoModalInitCount.value++
}

const handleDemoRowClick = (record) => {
	demoTableLastRow.value = record.name
}

const handleDemoRefresh = () => {
	message.success('已触发刷新事件')
}

const handleDemoFileUpload = ({ file, onSuccess, onProgress }) => {
	onProgress?.({ percent: 100 })
	onSuccess?.({ url: URL.createObjectURL(file) })
}

const handleDemoImageUpload = ({ file, onSuccess }) => {
	onSuccess?.({ url: URL.createObjectURL(file) })
}

const handleDemoEditorUpload = (file, insertFn) => {
	insertFn(URL.createObjectURL(file))
}

const triggerCropSelect = () => {
	cropInputRef.value?.click()
}

const handleCropFileChange = (event) => {
	const file = event.target.files?.[0]

	if (file) {
		demoCropFile.value = file
		demoCropOpen.value = true
	}

	event.target.value = ''
}

const handleDemoCropConfirm = (file) => {
	cropResultName.value = file.name
	message.success('图片裁剪完成')
}

// 复制代码
const copyCode = async () => {
	try {
		await navigator.clipboard.writeText(activeItem.value.code)
		message.success('代码复制成功')
	} catch (error) {
		message.error('复制失败，请手动复制')
	}
}
</script>

<style scoped>
.component-example {
	display: flex;
	min-height: 600px;
	background: #fff;
	border: 1px solid #f0f0f0;
	border-radius: 6px;
	overflow: hidden;
}

/* 左侧导航 */
.component-sidebar {
	width: 240px;
	min-width: 240px;
	display: flex;
	flex-direction: column;
	border-right: 1px solid #f0f0f0;
	background: #fafafa;
}

.sidebar-header {
	padding: 22px 18px 15px;
}

.sidebar-title {
	font-size: 18px;
	font-weight: 600;
	color: #222;
}

.sidebar-desc {
	margin-top: 6px;
	font-size: 12px;
	color: #999;
}

.search-input {
	width: calc(100% - 32px);
	margin: 0 16px 16px;
}

.component-menu {
	flex: 1;
	overflow-y: auto;
	padding: 0 10px 15px;
}

.menu-group {
	margin-bottom: 20px;
}

.group-title {
	padding: 8px 10px;
	font-size: 12px;
	color: #999;
}

.menu-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px;
	margin-bottom: 3px;
	border-radius: 5px;
	font-size: 13px;
	color: #555;
	cursor: pointer;
	transition: all 0.2s;
}

.menu-item:hover {
	color: #1677ff;
	background: #f0f5ff;
}

.menu-item.active {
	color: #1677ff;
	font-weight: 600;
	background: #e6f4ff;
}

.new-tag {
	font-size: 10px;
	color: #1677ff;
}

/* 右侧内容 */
.component-content {
	flex: 1;
	min-width: 0;
	padding: 24px;
	overflow-y: auto;
}

.content-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	padding-bottom: 22px;
}

.component-title {
	font-size: 22px;
	font-weight: 600;
	color: #222;
}

.component-desc {
	margin-top: 9px;
	font-size: 13px;
	color: #888;
}

.demo-card,
.code-card,
.props-card {
	margin-bottom: 22px;
	border: 1px solid #eee;
	border-radius: 6px;
	overflow: hidden;
}

.section-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 15px 18px;
	border-bottom: 1px solid #f0f0f0;
}

.section-title {
	font-size: 15px;
	font-weight: 600;
}

.section-desc {
	margin-top: 5px;
	font-size: 12px;
	color: #999;
}

.demo-container {
	padding: 24px;
	min-height: 150px;
}

.demo-flex {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12px;
}

.input-demo {
	max-width: 400px;
}

.result-text {
	margin-top: 15px;
	color: #888;
	font-size: 13px;
}

.demo-menu {
	max-width: 320px;
}

.demo-modal-body {
	padding: 8px 0;
	color: #595959;
	line-height: 1.8;
}

.demo-table,
.demo-upload,
.demo-editor,
.demo-cron,
.demo-code-viewer {
	width: 100%;
}

.demo-cron {
	overflow-x: auto;
}

.code-actions {
	display: flex;
	align-items: center;
	gap: 10px;
}

.code-container {
	background: #1e1e1e;
	color: #d4d4d4;
}

.code-toolbar {
	display: flex;
	justify-content: space-between;
	padding: 10px 16px;
	font-size: 12px;
	color: #999;
	border-bottom: 1px solid #333;
}

.code-container pre {
	margin: 0;
	padding: 20px;
	overflow-x: auto;
	font-size: 13px;
	line-height: 1.8;
	tab-size: 2;
}

.code-container code {
	font-family: Consolas, Monaco, monospace;
	white-space: pre;
}

.props-card {
	padding-bottom: 10px;
}

.empty-content {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
}

@media (max-width: 768px) {
	.component-sidebar {
		width: 170px;
		min-width: 170px;
	}

	.component-content {
		padding: 14px;
	}
}
</style>
