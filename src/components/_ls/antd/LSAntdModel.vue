<!-- 模态框组件 -->
<template>
	<a-modal
		v-model:open="open"
		:width="fullscreen ? '100%' : width"
		:centered="centered"
		:wrap-class-name="getClassName()"
		:keyboard="keyboard"
		:mask="mask"
		:maskClosable="maskClosable"
		:style="{
			top: fullscreen ? '0' : top,
			'--ls-modal-radius': radius ? radius : `${toString(lsGlobalConfig.borderRadius) || '8'}px`
		}"
	>
		<!-- 标题 -->
	    <template #title>
	      	<div ref="modalTitleRef" :class="validEnableDrag() ? 'modal-drag-header' : ''">
	      	  	<template v-if="title">{{ title }}</template>
	      	  	<slot v-else name="title"></slot>
	      	</div>
	    </template>
		<!-- 内容 -->
	    <div class="modal-content" :style="{ height: height, maxHeight: maxHeight }">
	      	<slot></slot>
	    </div>

		<!-- 包裹 modal 实现 transform -->
	    <template v-if="validEnableDrag()" #modalRender="{ originVNode }">
	      	<div :style="transformStyle"><component :is="originVNode"/></div>
	    </template>
		<!-- 页脚 -->
		<template #footer>
			<slot name="footer"></slot>
		</template>
	</a-modal>
</template>

<script setup>
import { ref, computed, watch, nextTick, defineEmits, inject } from 'vue'

const props = defineProps({
	// 标题
	title: { type: String, default: null },
	// 距离顶部大小
	top: { type: String, default: '100px' },
	// 宽度
	width: { type: String, default: "800px" },
	// 高度
	height: { type: String, default: 'auto' },
	// 最大高度
	maxHeight: { type: String, default: '60vh' },
	// 圆角
	radius: { type: String, default: null },
	// 垂直居中显示
	centered: { type: Boolean, default: false },
	// 是否全屏
	fullscreen: { type: Boolean, default: false },
	// 是否支持键盘 esc 关闭
	keyboard: { type: Boolean, default: true },
	// 是否展示遮罩
	mask: { type: Boolean, default: true },
	// 点击蒙层是否允许关闭
	maskClosable: { type: Boolean, default: false },
	// 开启拖拽
	enableDrag: { type: Boolean, default: false },
})

const emit = defineEmits(['init'])

const lsGlobalConfig = inject('lsGlobalConfig')

// 获取 ClassName
const getClassName = () => {
	return ['ls-modal', props.fullscreen ? 'full-modal' : null].join(' ')
}

// 数字转字符串（为空返回null）
const toString = (val) => {
	if (!val && val !== 0) {
		return null
	}
	return val.toString()
}

// ---------- 拖拽逻辑 ----------

const open = defineModel("open", { default: false })

const modalTitleRef = ref(null)

const transformX = ref(0)
const transformY = ref(0)

const startX = ref(0)
const startY = ref(0)

const dragging = ref(false)

let dragRect = {
	left: 0,
	right: 0,
	top: 0,
	bottom: 0
}

// transform 样式
const transformStyle = computed(() => {
	return {
		transform: `translate(${transformX.value}px, ${transformY.value}px)`
	}
})

// 打开弹窗初始化拖拽
watch(open, async (val) => {
  	if (val) {
		emit('init')
  	  	await nextTick()

		// 开启拖拽
		if (validEnableDrag()) {
			const titleEl = modalTitleRef.value
	  	  	if (!titleEl) return

	  	  	titleEl.onmousedown = startDrag
		}
  	}
})

// 开始拖拽
function startDrag(e) {
  	const modal = modalTitleRef.value?.closest(".ant-modal")
  	if (!modal) return

  	dragging.value = true

  	startX.value = e.clientX
  	startY.value = e.clientY

  	const modalRect = modal.getBoundingClientRect()

  	const windowWidth = window.innerWidth
  	const windowHeight = window.innerHeight

  	// 计算可拖拽边界（核心）
  	dragRect.left = -modalRect.left
  	dragRect.right = windowWidth - modalRect.right
  	dragRect.top = -modalRect.top
  	dragRect.bottom = windowHeight - modalRect.bottom

  	document.addEventListener("mousemove", onMove)
  	document.addEventListener("mouseup", stopDrag)
}

// 拖拽移动
function onMove(e) {
  	if (!dragging.value) return

  	let moveX = e.clientX - startX.value
  	let moveY = e.clientY - startY.value

  	let x = transformX.value + moveX
  	let y = transformY.value + moveY

  	// 边界限制
  	x = Math.min(Math.max(dragRect.left, x), dragRect.right)
  	y = Math.min(Math.max(dragRect.top, y), dragRect.bottom)

  	transformX.value = x
  	transformY.value = y

  	startX.value = e.clientX
  	startY.value = e.clientY
}

// 停止拖拽
function stopDrag() {
  	dragging.value = false

  	document.removeEventListener("mousemove", onMove)
  	document.removeEventListener("mouseup", stopDrag)
}

// 验证是否可以拖拽
// 验证条件：开启拖拽且不为全屏
const validEnableDrag = () => {
	return props.enableDrag && !props.fullscreen
}
</script>

<style>
.ls-modal .ant-modal-content {
  border-radius: var(--ls-modal-radius);
}

.ls-modal.full-modal .ant-modal {
    margin: 0;
    max-width: 100%;
    top: 0;
    padding-bottom: 0;
}
.ls-modal.full-modal .ant-modal-content {
    display: flex;
    flex-direction: column;
    height: calc(100vh);
}
.ls-modal.full-modal .ant-modal-body {
    flex: 1;
}

.ls-modal .modal-content {
	overflow-y: auto;
}

.ls-modal .ant-modal-close button {
    appearance: auto;
    text-rendering: auto;
    color: buttontext;
    letter-spacing: normal;
    word-spacing: normal;
    line-height: normal;
    text-transform: none;
    text-indent: 0px;
    text-shadow: none;
    display: inline-block;
    text-align: center;
    cursor: default;
    box-sizing: border-box;
    background-color: buttonface;
    margin: 0em 0em 0em 0em;
    padding-block: 1px;
    padding-inline: 6px;
}

.ls-modal .modal-drag-header {
	width: 100%;
	cursor: move;
	user-select: none;
}

@media (max-width: 768px) {
	.ls-modal .ant-modal {
		width: calc(100vw - 24px) !important;
		max-width: calc(100vw - 24px);
		margin: 0 auto;
		top: 16px !important;
		padding-bottom: 0;
	}

	.ls-modal .modal-content {
		max-height: calc(100dvh - 150px) !important;
	}

	.ls-modal.full-modal .ant-modal {
		width: 100vw !important;
		max-width: 100vw;
		top: 0 !important;
	}

	.ls-modal.full-modal .modal-content {
		max-height: none !important;
	}
}
</style>
