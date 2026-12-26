const prop = (name, description, type, defaultValue = '-') => ({
	name,
	description,
	type,
	defaultValue,
})

// 组件列表
export const componentGroups = [
	{
		name: '基础展示',
		children: [
			{
				key: 'LSAntdIcon',
				name: 'Ant Design 图标',
				description: '根据图标名称动态渲染 Ant Design Vue 图标，支持透传图标属性。',
				fileName: 'LSAntdIcon.vue',
				code: `
<template>
	<LSAntdIcon
		type="SearchOutlined"
		:style="{ fontSize: '24px', color: '#1677ff' }"
	/>
</template>

<script setup>
import { AntdIcon as LSAntdIcon } from '@/components/_ls/ls-components'
</script>
`,
				props: [
					prop('type', '图标名称，支持 PascalCase、camelCase 或 kebab-case', 'String', "''"),
					prop('$attrs', '其余属性会透传给 Ant Design 图标，例如 style、class 和事件', 'Object', '-'),
				],
			},
			{
				key: 'LSCodeViewer',
				name: '代码查看器',
				description: '基于 highlight.js 的代码高亮组件，支持语言识别、行号、换行和主题切换。',
				fileName: 'LSCodeViewer.vue',
				code: `
<template>
	<LSCodeViewer
		:code="code"
		lang="javascript"
		height="260px"
		theme="dark"
		:line-number="true"
	/>
</template>

<script setup>
import { ref } from 'vue'
import LSCodeViewer from '@/components/_ls/viewer/LSCodeViewer.vue'

const code = ref('const message = "Hello Leaf UI"\\nconsole.log(message)')
</script>
`,
				props: [
					prop('code', '需要展示的代码文本', 'String', "''"),
					prop('lang', '代码语言，支持 javascript、typescript、java、sql、json、html、css、python、bash', 'String', "'javascript'"),
					prop('wrap', '代码超出宽度时是否自动换行', 'Boolean', 'false'),
					prop('width', '组件宽度，可使用 px、%、vw 等单位', 'String', "'100%'"),
					prop('height', '组件高度，可使用 px、vh 或 auto', 'String', "'auto'"),
					prop('lineNumber', '是否显示代码行号', 'Boolean', 'true'),
					prop('theme', '代码主题，可选 dark、light', 'String', "'dark'"),
				],
			},
		],
	},
	{
		name: '数据录入',
		children: [
			{
				key: 'LSAntdIconPicker',
				name: '图标选择器',
				description: '支持搜索、分类浏览和清空的 Ant Design 图标选择器。',
				fileName: 'LSAntdIconPicker.vue',
				code: `
<template>
	<LSAntdIconPicker v-model:value="icon" size="middle" />
</template>

<script setup>
import { ref } from 'vue'
import { AntdIconPicker as LSAntdIconPicker } from '@/components/_ls/ls-components'

const icon = ref('SearchOutlined')
</script>
`,
				props: [
					prop('v-model:value', '当前选中的图标组件名称，清空后为 null', 'String | null', 'undefined'),
					prop('size', '输入框尺寸，可选 small、middle、large', 'String', "'middle'"),
				],
			},
			{
				key: 'LSUpload',
				name: '文件上传',
				description: '通用文件上传组件，支持数量与大小校验、上传进度、图片预览和文件列表管理。',
				fileName: 'LSUpload.vue',
				code: `
<template>
	<LSUpload
		v-model:urlList="fileList"
		accept=".pdf,.docx,.png,.jpg"
		:multiple="true"
		:max-count="5"
		:max-size="10"
		upload-text="上传附件"
		tip="单个文件不超过 10MB"
		@upload="handleUpload"
	/>
</template>

<script setup>
import { ref } from 'vue'
import LSUpload from '@/components/_ls/common/LSUpload.vue'

const fileList = ref([])

const handleUpload = ({ file, onSuccess, onError, onProgress }) => {
	// 在此调用项目上传接口，成功后执行 onSuccess(返回地址)
	onProgress?.({ percent: 100 })
	onSuccess?.({ url: URL.createObjectURL(file) })
}
</script>
`,
				props: [
					prop('v-model:urlList', '已上传文件地址列表，模板中也可写作 v-model:url-list', 'String[]', '[]'),
					prop('disabled', '是否禁用上传和删除操作', 'Boolean', 'false'),
					prop('accept', '允许选择的文件类型，格式同原生 input accept；* 表示不限制', 'String', "'*'"),
					prop('multiple', '是否允许一次选择多个文件', 'Boolean', 'false'),
					prop('maxCount', '最大文件数量，-1 表示不限制', 'Number', '-1'),
					prop('maxSize', '单文件最大体积，单位 MB，-1 表示不限制', 'Number', '-1'),
					prop('showUploadList', '是否显示组件内置的文件预览列表', 'Boolean', 'true'),
					prop('preview', '是否允许预览文件；图片使用内部预览，其他文件在新窗口打开', 'Boolean', 'true'),
					prop('uploadText', '上传按钮文字', 'String', "'选择文件'"),
					prop('tip', '上传按钮下方的提示文字', 'String', "''"),
					prop('beforeUpload', '上传前校验函数，返回 false 可阻止上传', 'Function', 'null'),
				],
			},
			{
				key: 'LSUploadImage',
				name: '图片上传',
				description: '图片专用上传组件，支持图片预览、大小限制以及可选的旋转、缩放和比例裁剪。',
				fileName: 'LSUploadImage.vue',
				code: `
<template>
	<LSUploadImage
		v-model:src="avatar"
		width="120px"
		:max-size="2048"
		:cropper="true"
		:aspect-ratio="1"
		:round="true"
		output-type="png"
		@upload="handleUpload"
	/>
</template>

<script setup>
import { ref } from 'vue'
import LSUploadImage from '@/components/_ls/common/LSUploadImage.vue'

const avatar = ref('')

const handleUpload = ({ file, onSuccess, onError }) => {
	// 在此调用项目上传接口，成功后执行 onSuccess({ url: '图片地址' })
	onSuccess?.({ url: URL.createObjectURL(file) })
}
</script>
`,
				props: [
					prop('v-model:src', '当前图片地址，也支持 v-model:src', 'String | null', "''"),
					prop('disabled', '是否禁用上传和删除操作', 'Boolean', 'false'),
					prop('accept', '允许选择的图片类型', 'String', "'.jpg,.jpeg,.png,.gif,.bmp'"),
					prop('maxSize', '图片最大体积，单位 KB，-1 表示不限制', 'Number', '-1'),
					prop('beforeUpload', '上传前校验函数，返回 false 可阻止上传', 'Function', 'null'),
					prop('width', '图片容器宽高，CSS 尺寸字符串', 'String', "'100px'"),
					prop('cropper', '是否启用上传前图片裁剪', 'Boolean', 'false'),
					prop('free', '是否允许自由比例裁剪', 'Boolean', 'false'),
					prop('aspectRatio', '固定裁剪比例，例如 1、1.5、16 / 9', 'Number', '1'),
					prop('round', '是否输出圆形图片；圆形裁剪必须使用 1:1 比例', 'Boolean', 'false'),
					prop('outputType', '裁剪后的图片格式，例如 jpeg、png、webp', 'String', "'jpeg'"),
					prop('outputQuality', '裁剪后的图片质量，范围 0 到 1', 'Number', '0.9'),
				],
			},
			{
				key: 'LSWangEditor',
				name: '富文本编辑器',
				description: '基于 wangEditor 5 封装的富文本编辑器，支持源码模式、只读禁用、上传扩展和自定义工具栏。',
				fileName: 'LSWangEditor.vue',
				isNew: true,
				code: `
<template>
	<LSWangEditor
		v-model:value="value"
		height="320px"
		placeholder="请输入内容..."
		mode="default"
		@upload="handleUpload"
	/>
</template>

<script setup>
import { ref } from 'vue'
import LSWangEditor from '@/components/_ls/common/LSWangEditor.vue'

const value = ref('<p>欢迎使用富文本编辑器！</p>')

const handleUpload = (file, insertFn) => {
	// 上传图片或视频后调用 insertFn 插入内容
	insertFn(URL.createObjectURL(file))
}
</script>
`,
				props: [
					prop('v-model:value', '编辑器 HTML 内容', 'String', 'undefined'),
					prop('height', '编辑区域固定高度，数字会转换为 px', 'String | Number', 'null'),
					prop('minHeight', '编辑区域最小高度，数字会转换为 px', 'String | Number', 'null'),
					prop('maxHeight', '编辑区域最大高度，数字会转换为 px', 'String | Number', 'null'),
					prop('placeholder', '编辑器为空时的占位文字', 'String', "'请输入内容...'"),
					prop('mode', '编辑器模式，默认 default，也可设为 simple', 'String', "'default'"),
					prop('disabled', '是否禁用整个编辑器', 'Boolean', 'false'),
					prop('readOnly', '是否只读显示', 'Boolean', 'false'),
					prop('toolbarConfig', '传给 wangEditor Toolbar 的配置', 'Object', '{}'),
					prop('config', '追加或覆盖 wangEditor 的 MENU_CONF 配置', 'Object', '{}'),
					prop('insertKeys', '追加到工具栏的自定义菜单 key', 'String[]', '[]'),
				],
			},
			{
				key: 'LSCronEditor',
				name: 'Cron 表达式编辑器',
				description: '通过可视化方式配置秒、分、时、日、月、周，并生成或解析 Quartz Cron 表达式。',
				fileName: 'LSCronEditor.vue',
				code: `
<template>
	<LSCronEditor v-model:value="cron" :disabled="false" />
</template>

<script setup>
import { ref } from 'vue'
import LSCronEditor from '@/components/_ls/common/LSCronEditor/index.vue'

const cron = ref('0 0 12 * * ?')
</script>
`,
				props: [
					prop('v-model:value', 'Cron 表达式；组件变化时通过 update:value 同步', 'String', "'* * * * * ? *'"),
					prop('disabled', '是否禁用可视化编辑', 'Boolean', 'false'),
				],
			},
		],
	},
	{
		name: '数据展示',
		children: [
			{
				key: 'LSAntdMenu',
				name: '递归菜单',
				description: '根据数据递归渲染 a-menu，支持自定义字段映射、隐藏判断和点击事件。',
				fileName: 'LSAntdMenu.vue',
				code: `
<template>
	<a-menu mode="inline" :selectedKeys="['user']">
		<LSAntdMenu
			:data="menus"
			:model="menuModel"
			@itemClick="handleItemClick"
		/>
	</a-menu>
</template>

<script setup>
import { AntdMenu as LSAntdMenu } from '@/components/_ls/ls-components'

const menus = [
	{ id: 'system', name: '系统管理', type: '1', visible: true, children: [
		{ id: 'user', name: '用户管理', type: '2', visible: true },
	]},
]

const menuModel = {
	key: 'id',
	label: 'name',
	icon: 'icon',
	children: 'children',
	hidden: item => item.visible,
	isItem: item => item.type !== '1',
}

const handleItemClick = item => console.log(item)
</script>
`,
				props: [
					prop('data', '菜单元数据数组', 'Object[]', '必填'),
					prop('model.key', '菜单项唯一标识字段名', 'String', "'key'"),
					prop('model.label', '菜单标题字段名', 'String', "'label'"),
					prop('model.icon', '菜单图标字段名', 'String', "'icon'"),
					prop('model.children', '子菜单数组字段名', 'String', "'children'"),
					prop('model.hidden', '返回 true 时显示该菜单项', 'Function', 'item => item.hidden'),
					prop('model.isItem', '返回 true 时渲染为叶子菜单，否则渲染为子菜单', 'Function', 'item => item.isItem'),
				],
			},
			{
				key: 'LSAntdTable',
				name: '增强表格',
				description: '基于 a-table 封装，统一固定高度、分页默认值、初始化事件、行点击和列宽调整能力。',
				fileName: 'LSAntdTable.vue',
				code: `
<template>
	<LSAntdTable
		row-key="id"
		:columns="columns"
		:data-source="dataSource"
		:scroll="{ x: 600, y: 260 }"
		:pagination="false"
		@init="handleInit"
		@rowClick="handleRowClick"
	/>
</template>

<script setup>
import { AntdTable as LSAntdTable } from '@/components/_ls/ls-components'

const columns = [
	{ title: '姓名', dataIndex: 'name' },
	{ title: '账号', dataIndex: 'account' },
]

const dataSource = [
	{ id: '1', name: '管理员', account: 'admin' },
]

const handleInit = () => console.log('表格初始化完成')
const handleRowClick = (record, index) => console.log(record, index)
</script>
`,
				props: [
					prop('rowKey', '行数据唯一标识字段或取值函数', 'String | Function', 'null'),
					prop('pagination', '分页配置；传 false 可关闭分页，其余配置会与组件默认值合并', 'Object | Boolean', '默认分页对象'),
					prop('class', '追加到 a-table 根节点的类名', 'String', "''"),
					prop('fixedHeight', '是否启用固定表体高度；需要同时传入 scroll.y', 'Boolean', 'true'),
					prop('v-model:wrapperRef', '获取 a-table 组件实例引用', 'Object', 'null'),
					prop('$attrs', '未声明的属性、事件和插槽会透传给 a-table，例如 columns、dataSource、scroll', 'Object', '-'),
				],
			},
			{
				key: 'LSTableOperator',
				name: '表格操作栏',
				description: '统一放置表格操作按钮，并提供刷新、全屏、列显隐控制和表格插槽。',
				fileName: 'LSTableOperator.vue',
				code: `
<template>
	<LSTableOperator
		v-model:tableColumns="columns"
		enable-refresh
		enable-full-screen
		enable-column-display
		btn-right-size="small"
		@handleRefresh="loadList"
	>
		<template #btnGroup>
			<a-button type="primary">新建</a-button>
		</template>
		<template #table>
			<a-table :columns="visibleColumns" :data-source="dataSource" />
		</template>
	</LSTableOperator>
</template>

<script setup>
import { computed, ref } from 'vue'
import { LSTableOperator } from '@/components/_ls/ls-components'

const columns = ref([
	{ key: 'name', title: '姓名', visible: true },
	{ key: 'account', title: '账号', visible: true },
])

const visibleColumns = computed(() => columns.value.filter(item => item.visible))
const dataSource = ref([])
const loadList = () => console.log('刷新表格')
</script>
`,
				props: [
					prop('v-model:tableColumns', '列配置数组，每项通过 visible 控制对应列是否显示', 'Object[]', 'undefined'),
					prop('btnRightSize', '右侧图标按钮尺寸，可选 large、default、small', 'String', "'default'"),
					prop('enableRefresh', '是否显示刷新按钮', 'Boolean', 'false'),
					prop('enableFullScreen', '是否显示全屏与退出全屏按钮', 'Boolean', 'false'),
					prop('enableColumnDisplay', '是否显示列展示下拉菜单', 'Boolean', 'false'),
				],
			},
		],
	},
	{
		name: '弹窗交互',
		children: [
			{
				key: 'LSAntdModel',
				name: '增强弹窗',
				description: '基于 a-modal 封装，支持全屏、圆角、标题插槽、页脚插槽以及有边界的标题拖拽。',
				fileName: 'LSAntdModel.vue',
				code: `
<template>
	<LSAntdModel
		v-model:open="open"
		title="编辑信息"
		width="640px"
		max-height="70vh"
		enable-drag
		@init="handleInit"
	>
		<a-form layout="vertical">
			<a-form-item label="名称">
				<a-input />
			</a-form-item>
		</a-form>
		<template #footer>
			<a-button type="primary" @click="open = false">确定</a-button>
			<a-button @click="open = false">取消</a-button>
		</template>
	</LSAntdModel>
</template>

<script setup>
import { ref } from 'vue'
import { AntdModel as LSAntdModel } from '@/components/_ls/ls-components'

const open = ref(false)
const handleInit = () => console.log('弹窗已打开')
</script>
`,
				props: [
					prop('v-model:open', '控制弹窗显示与关闭', 'Boolean', 'false'),
					prop('title', '弹窗标题；未提供时使用 title 插槽', 'String | null', 'null'),
					prop('top', '弹窗距离视口顶部的距离，全屏时固定为 0', 'String', "'100px'"),
					prop('width', '弹窗宽度，全屏时自动变为 100%', 'String', "'800px'"),
					prop('height', '内容区域高度', 'String', "'auto'"),
					prop('maxHeight', '内容区域最大高度，超出后内部滚动', 'String', "'60vh'"),
					prop('radius', '弹窗圆角，未设置时读取全局配置 borderRadius', 'String | null', 'null'),
					prop('centered', '是否垂直居中显示', 'Boolean', 'false'),
					prop('fullscreen', '是否全屏显示；全屏时禁用拖拽', 'Boolean', 'false'),
					prop('keyboard', '是否允许按 Esc 关闭', 'Boolean', 'true'),
					prop('mask', '是否显示遮罩层', 'Boolean', 'true'),
					prop('maskClosable', '点击遮罩层是否允许关闭', 'Boolean', 'false'),
					prop('enableDrag', '是否允许通过标题栏拖拽弹窗', 'Boolean', 'false'),
				],
			},
			{
				key: 'LSImageCropperModal',
				name: '图片裁剪弹窗',
				description: '基于 vue-cropper 的图片裁剪弹窗，支持旋转、缩放、固定或自由比例以及圆形图片输出。',
				fileName: 'LSImageCropperModal.vue',
				code: `
<template>
	<LSImageCropperModal
		v-model:open="open"
		:file="file"
		:aspect-ratio="1"
		round
		output-type="png"
		@confirm="handleConfirm"
		@cancel="handleCancel"
	/>
</template>

<script setup>
import { ref } from 'vue'
import LSImageCropperModal from '@/components/_ls/common/LSImageCropperModal.vue'

const open = ref(false)
const file = ref(null)

const handleConfirm = croppedFile => {
	console.log('裁剪后的文件', croppedFile)
}

const handleCancel = () => {
	console.log('已取消裁剪')
}
</script>
`,
				props: [
					prop('v-model:open', '控制裁剪弹窗显示与关闭', 'Boolean', 'false'),
					prop('file', '待裁剪的原始图片 File 对象', 'File | null', 'null'),
					prop('free', '是否启用自由比例裁剪', 'Boolean', 'false'),
					prop('aspectRatio', '固定裁剪比例，例如 1、1.5、16 / 9', 'Number', '1'),
					prop('round', '是否输出圆形图片；圆形裁剪必须使用 1:1 比例', 'Boolean', 'false'),
					prop('outputType', '输出图片格式，例如 jpeg、png、webp', 'String', "'jpeg'"),
					prop('outputQuality', '输出图片质量，范围 0 到 1', 'Number', '0.9'),
				],
			},
		],
	},
]
