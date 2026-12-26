<template>
  	<div
  	  	class="code-viewer"
  	  	:class="[
  	  	  	`theme-${theme}`,
  	  	  	{
  	  	  	  	'show-line-number': lineNumber,
  	  	  	  	'code-wrap': wrap,
  	  	  	  	'code-scroll': !wrap
  	  	  	}
  	  	]"
  	  	:style="{
  	  	  	width,
  	  	  	height
  	  	}"
  	>
  	  <div class="code-content">
  	    <div
  	      	v-for="(line, index) in codeLines"
  	      	:key="index"
  	      	class="code-line"
  	    >
  	      	<!-- 行号 -->
  	      	<span
  	      	  	v-if="lineNumber"
  	      	  	class="line-number"
  	      	>
  	      	  	{{ index + 1 }}
  	      	</span>
  	      	<!-- 代码 -->
  	      	<span
  	      	  	class="line-content"
  	      	  	v-html="line"
  	      	/>
  	    </div>
  	  </div>
  	</div>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import hljs from 'highlight.js/lib/core'

// 按需加载语言
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import java from 'highlight.js/lib/languages/java'
import sql from 'highlight.js/lib/languages/sql'
import json from 'highlight.js/lib/languages/json'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import python from 'highlight.js/lib/languages/python'
import bash from 'highlight.js/lib/languages/bash'
import 'highlight.js/styles/github-dark.css'
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('js', javascript)

hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('ts', typescript)

hljs.registerLanguage('java', java)

hljs.registerLanguage('sql', sql)

hljs.registerLanguage('json', json)

hljs.registerLanguage('html', xml)
hljs.registerLanguage('xml', xml)

hljs.registerLanguage('css', css)

hljs.registerLanguage('python', python)

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('shell', bash)

const props = defineProps({
  	/**
  	 * 代码内容
  	 */
  	code: {
  	  	type: String,
  	  	default: ''
  	},
  	/**
  	 * 代码语言
  	 *
  	 * java
  	 * javascript
  	 * typescript
  	 * sql
  	 * json
  	 * html
  	 * css
  	 * python
  	 * bash
  	 */
  	lang: {
  	  	type: String,
  	  	default: 'javascript'
  	},
  	/**
  	 * 超出是否换行
  	 *
  	 * true  ：换行
  	 * false ：横向滚动
  	 */
  	wrap: {
  	  	type: Boolean,
  	  	default: false
  	},
  	/**
  	 * 宽度
  	 *
  	 * 例如：
  	 * 100%
  	 * 800px
  	 * 50vw
  	 */
  	width: {
  	  	type: String,
  	  	default: '100%'
  	},
  	/**
  	 * 高度
  	 *
  	 * 例如：
  	 * 300px
  	 * 50vh
  	 * auto
  	 */
  	height: {
  	  	type: String,
  	  	default: 'auto'
  	},
  	/**
  	 * 是否显示行号
  	 */
  	lineNumber: {
  	  	type: Boolean,
  	  	default: true
  	},
  	/**
  	 * 主题
  	 *
  	 * dark
  	 * light
  	 */
  	theme: {
  	  	type: String,
  	  	default: 'dark'
  	}
})

const highlightedCode = ref('')

/**
 * HTML 转义
 *
 * 用于不支持的语言或者高亮失败时
 */
const escapeHtml = (value) => {
  	return value
    	.replace(/&/g, '&amp;')
    	.replace(/</g, '&lt;')
    	.replace(/>/g, '&gt;')
    	.replace(/"/g, '&quot;')
    	.replace(/'/g, '&#039;')
}

/**
 * 高亮代码
 */
const highlightCode = () => {
  	if (!props.code) {
  	  	highlightedCode.value = ''
  	  	return
  	}

  	const language = props.lang?.toLowerCase()

  	try {
  	  	if (language && hljs.getLanguage(language)) {
			// console.log('高亮', language)
  	  	  	highlightedCode.value = hljs.highlight(
  	  	  	  	props.code,
  	  	  	  	{
  	  	  	  	  	language,
  	  	  	  	  	ignoreIllegals: true
  	  	  	  	}
  	  	  	).value
  	  	} else {
  	  	  	highlightedCode.value = escapeHtml(props.code)
  	  	}
  	} catch (error) {
  	  	console.error('代码高亮失败:', error)
  	  	highlightedCode.value = escapeHtml(props.code)
  	}
}

/**
 * 按行拆分
 */
const codeLines = computed(() => {
  	if (!highlightedCode.value) {
  	  	return []
  	}
  	return highlightedCode.value.split('\n')
})

watch(
  	() => [props.code, props.lang],
  		highlightCode,
  	{
  	  	immediate: true
  	}
)
</script>

<style scoped>
/* =========================
 * 基础
 * ========================= */
.code-viewer {
  	position: relative;
  	box-sizing: border-box;
  	overflow: hidden;
  	border-radius: 6px;
  	font-family:
  	  	'JetBrains Mono',
  	  	'Fira Code',
  	  	Consolas,
  	  	'Courier New',
  	  	monospace;
  	font-size: 14px;
  	line-height: 1.6;
}

/* =========================
 * 代码容器
 * ========================= */
.code-content {
  	width: 100%;
  	height: 100%;
  	box-sizing: border-box;
  	padding: 12px 0;
  	overflow-y: auto;
}

/* =========================
 * 不换行
 * ========================= */
.code-scroll .code-content {
  	overflow-x: auto;
}

.code-scroll .code-line {
  	width: max-content;
	min-width: 100%;
}

/* =========================
 * 换行
 * ========================= */
.code-wrap .code-content {
  	overflow-x: hidden;
}

.code-wrap .code-line {
  	width: 100%;
}

/* =========================
 * 行
 * ========================= */
.code-line {
  	display: flex;
  	box-sizing: border-box;
  	min-height: 22px;
}

/* =========================
 * 行号
 * ========================= */
.line-number {
  	flex: 0 0 50px;
  	width: 50px;
  	padding-right: 12px;
  	box-sizing: border-box;
  	text-align: right;
  	color: #6e7681;
  	border-right: 1px solid #30363d;
  	user-select: none;
}

/* =========================
 * 代码
 * ========================= */
.line-content {
  	display: block;
  	box-sizing: border-box;
  	padding: 0 16px;
  	text-align: left;
  	min-width: 0;
}

/* =========================
 * 换行模式
 * ========================= */
.code-wrap .line-content {
  	white-space: pre-wrap;
  	overflow-wrap: anywhere;
}

/* =========================
 * 滚动模式
 * ========================= */
.code-scroll .line-content {
  	white-space: pre;
}

/* =========================
 * 深色主题
 * ========================= */
.theme-dark {
  	background: #0d1117;
  	color: #c9d1d9;
}

.theme-dark .code-content {
  	background: #0d1117;
}

.theme-dark .line-number {
  	color: #6e7681;
  	border-color: #30363d;
}

/* =========================
 * 浅色主题
 * ========================= */
.theme-light {
  	background: #ffffff;
  	color: #24292f;
  	border: 1px solid #d0d7de;
}

.theme-light .code-content {
  	background: #ffffff;
}

.theme-light .line-number {
  	color: #8c959f;
  	border-color: #d8dee4;
}

/* =========================
 * 滚动条
 * ========================= */
.code-content::-webkit-scrollbar {
  	width: 8px;
  	height: 8px;
}

.code-content::-webkit-scrollbar-track {
  	background: transparent;
}

.code-content::-webkit-scrollbar-thumb {
  	background: #8b949e;
  	border-radius: 4px;
}

.code-content::-webkit-scrollbar-thumb:hover {
  	background: #6e7681;
}
</style>
