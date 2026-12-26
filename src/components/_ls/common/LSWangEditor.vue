<template>
	<div style="border: 1px solid #ccc">
		<!-- 工具栏 -->
		<Toolbar
			:mode="mode"
			:editor="editorRef"
			:defaultConfig="toolbarConfig"
			style="border-bottom: 1px solid #ccc"
		/>
		<!-- 可视化编辑器 -->
		<Editor
			v-show="!sourceMode"
			v-model="valueHtml"
			:defaultConfig="editorConfig"
			:mode="mode"
			:style="editorStyle"
			@onCreated="handleCreated"
			@onChange="() => {}"
		/>
		<!-- HTML 源码编辑 -->
		<div
			v-show="sourceMode"
			:style="editorStyle"
			class="source-container"
		>
			<a-textarea
				v-model:value="sourceHtml"
				:placeholder="'请输入 HTML 源码...'"
				:auto-size="false"
				:disabled="disabled || readOnly"
				class="source-textarea"
			/>
		</div>
	</div>
</template>

<script setup>
import {
	ref,
	computed,
	onBeforeUnmount,
	shallowRef,
	getCurrentInstance,
	toHandlerKey,
	watch
 } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'

// CSS
import '@wangeditor/editor/dist/css/style.css'

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef()

const props = defineProps({
	// 编辑器高度
	height: {
		type: [String, Number],
		default: null
	},
	// 最小高度
	minHeight: {
		type: [String, Number],
		default: null
	},
	// 最大高度
	maxHeight: {
		type: [String, Number],
		default: null
	},
	// 占位文字
	placeholder: {
		type: String,
		default: '请输入内容...'
	},
	// 编辑器模式 default / simple
	mode: {
		type: String,
		default: 'default'
	},
	// 禁用
	disabled: {
		type: Boolean,
		default: false
	},
	// 只读
	readOnly: {
		type: Boolean,
		default: false
	},
	// 工具栏配置
	toolbarConfig: {
		type: Object,
		default: () => ({})
	},
	// 编辑器配置
	config: {
		type: Object,
		default: () => ({})
	},
	// 追加插入的菜单 key
	insertKeys: {
		type: Array,
		default: () => []
	}
})

// 内容 HTML
const valueHtml = defineModel('value')

const emit = defineEmits(['upload'])

const sourceMode = ref(false)
const sourceHtml = ref('')

// 样式
const editorStyle = computed(() => ({
	height: getSize(props.height),
	minHeight: getSize(props.minHeight),
	maxHeight: props.maxHeight == null
		? undefined
		: getSize(props.maxHeight),
	overflowY: 'auto'
}))

// 配置
const toolbarConfig = computed(() => {
	const userConfig = props.toolbarConfig || {}
	// 追加插入的菜单 key
	const insertKeys = {
		index: 99,
		keys: props.insertKeys || [], // 对应注册时的 key
		...(userConfig.insertKeys || {})
	}
	return {
		...userConfig,
		insertKeys,
	}
})
const editorConfig = computed(() => ({
	placeholder: props.placeholder,
	MENU_CONF: {
		// 只读或禁用
		readOnly: props.disabled || props.readOnly,
		// 上传图片配置
		uploadImage: {
			// 上传接口
			async customUpload(file, insertFn) {
				if (hasEventListener('upload')) {
					emit('upload', file, insertFn)
				} else {
					console.warn('请监听 upload 事件，处理图片上传逻辑')
				}
			},
			// 限制图片类型
			allowedFileTypes: ['image/*'],
		},
		// 上传视频配置
		uploadVideo: {
			async customUpload(file, insertFn) {
				if (hasEventListener('upload')) {
					emit('upload', file, insertFn)
				} else {
					console.warn('请监听 upload 事件，处理图片上传逻辑')
				}
			},
			allowedFileTypes: ['video/*'],
		},
		...props.config,
		insertKeys: {
	      index: 99,
	      keys: ['insertTime'], // 对应注册时的 key
	    //   ...(userConfig.insertKeys || {})
	    }
	},
}))

// 创建编辑器实例时的回调
const handleCreated = (editor) => {
	// 记录 editor 实例，重要！
	editorRef.value = editor
	// 注入源码模式禁用状态
	editor.__sourceModeDisabled = props.disabled || props.readOnly

	// 同步禁用状态
    updateDisabled()

	// 注入回调，供自定义菜单 exec 调用
	editor.__sourceModeHandler = toggleSourceMode
	// 同步初始激活态
	editor.__sourceModeActive = sourceMode.value
}

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
	const editor = editorRef.value
	if (editor == null) return
	editor.destroy()
})

// 修改是否禁用
const updateDisabled = () => {
    const editor = editorRef.value
    if (!editor) return

    const disabled = props.disabled || props.readOnly
    editor.__sourceModeDisabled = disabled

    if (disabled) {
        editor.disable()
    } else {
        editor.enable()
    }
}

// 监听禁用状态变化
watch(
    () => [props.disabled, props.readOnly],
    updateDisabled
)

// 切换源码模式
const toggleSourceMode = () => {
	const editor = editorRef.value

	if (!editor) return

	try {
		if (sourceMode.value) {
			// 源码 → 富文本：写回
			// valueHtml.value = sourceHtml.value
			editor.setHtml(sourceHtml.value)
		} else {
			// 富文本 → 源码：取编辑器实时 HTML
			sourceHtml.value = valueHtml.value ?? editor.getHtml() ?? ''
		}
	} catch (error) {
		console.warn('富文本解析失败', error)
	} finally {
		sourceMode.value = !sourceMode.value
		// 同步编辑器的激活态
	    editor.__sourceModeActive = sourceMode.value
	}
}

// 获取大小
const getSize = (value) => {
	if (value == null) return undefined
	return typeof value === 'number' ? `${value}px` : value
}

const instance = getCurrentInstance()

/**
 * 判断父组件是否监听指定事件
 *
 * @param {string} eventName 事件名称
 * @returns {boolean} 是否监听
 */
const hasEventListener = (eventName) => {
    return !!instance?.vnode.props?.[toHandlerKey(eventName)]
}
</script>

<style scoped>
/* 全屏 */
.w-e-full-screen-container {
	/* 确保层级在弹窗关闭按钮之上 */
	z-index: 1099;
}

.w-e-full-screen-container .source-container {
	height: 100% !important;
	border-radius: 0 !important;
}

.source-textarea {
	width: 100%;
	height: 100%;
	border: none;
	resize: none;
}
</style>
