<template>
	<AntdModel
		v-model:open="open"
		title="代码预览"
		top="10vh"
		width="80%"
		maxHeight="80vh"
		enableDrag
	>
		<div class="container">
			<div class="container-left">
				<a-directory-tree
					blockNode
					:treeData="treeData"
			        v-model:expandedKeys="expandedKeys"
					v-model:selectedKeys="selectedKeys"
					@select="handleNodeSelected"
				/>
			</div>
			<div class="container-right">
				<div class="container-right-header">
					<a-button type="primary" @click="handleCopy">复制</a-button>
					<a-button type="primary" @click="handleDownload">下载</a-button>
				</div>
				<CodeViewer
				  	:code="code"
				  	:lang="language"
				  	:wrap="false"
				  	width="100%"
				  	height="calc(100% - 80px)"
				  	:line-number="true"
				  	theme="dark"
				/>
			</div>
		</div>
		<template #footer>
			<a-button @click="handleBack">返回</a-button>
		</template>
	</AntdModel>
</template>

<script setup>
import { ref, nextTick } from 'vue'

// 组件
import { AntdModel } from '@/components/_ls/ls-components'
import CodeViewer from '@/components/_ls/viewer/LSCodeViewer.vue'

// 接口
import { download } from '@/api/backend/_ls/developer/codeGeneration.js'
import { message } from 'ant-design-vue';

// 打开对话框
const open = defineModel('open')

// 展开
const expandedKeys = ref([])
// 选中
const selectedKeys = ref([])

// 代码
const code = ref()
const language = ref('')
const treeData = ref([])
const codeData = ref([])
const menuInfo = ref({})

// 初始化
const init = async (data = [], menu = {}) => {
	await nextTick()
	code.value = ''
	language.value = ''
	codeData.value = data
	treeData.value = buildTreeData(data)
	menuInfo.value = menu

	selectedKeys.value = []
	// 全部展开
	expandedKeys.value = getAllKeys(treeData.value)

	// 默认选中第一个子节点（叶子节点）
	const firstLeaf = getFirstLeaf(treeData.value)

	if (firstLeaf) {
		selectedKeys.value = [firstLeaf.key]
		code.value = firstLeaf.data?.content || ''
		language.value = firstLeaf.data?.language || ''
	} else {
		selectedKeys.value = []
	}
}

// 选中节点
const handleNodeSelected = (selectedKeys, node) => {
	// console.log('选中节点', selectedKeys, node)
	if (node.node.isLeaf) {
		// 选中叶子节点，显示代码内容
		code.value = node.node.data.content || ''
		language.value = node.node.data.language || ''
	}
}

// 递归获取所有节点的 key（包括父节点和子节点）
const getAllKeys = (treeData) => {
    const keys = []
    const traverse = (nodes) => {
        nodes.forEach(node => {
            keys.push(node.key)
            if (node.children && node.children.length > 0) {
                traverse(node.children)
            }
        })
    }
    traverse(treeData)
    return keys
}

// 获取第一个叶子节点
const getFirstLeaf = (nodes) => {
	for (const node of nodes) {
		// 当前节点没有 children，说明是叶子节点
		if (!node.children || node.children.length === 0) {
			return node
		}

		// 递归查找第一个叶子节点
		const leaf = getFirstLeaf(node.children)
		if (leaf) {
			return leaf
		}
	}

	return null
}

/**
 * 将文件列表转换成 Ant Design Vue Tree 数据
 *
 * 特性：
 * 1. 按 path 的 / 分隔目录
 * 2. filename 作为叶子节点
 * 3. 自动合并只有一个子目录的目录
 * 4. 文件节点保存完整文件信息
 * 5. key 使用完整路径，保证唯一
 */
function buildTreeData(fileList) {
	const root = {
		name: '',
		path: '',
		children: new Map(),
		files: []
	}

	// 1. 构建原始目录树
	for (const file of fileList) {
		const pathParts = file.path
			.split('/')
			.filter(Boolean)

		let current = root

		for (const part of pathParts) {
			if (!current.children.has(part)) {
				current.children.set(part, {
					name: part,
					path: current.path
						? `${current.path}/${part}`
						: `/${part}`,
					children: new Map(),
					files: []
				})
			}

			current = current.children.get(part)
		}

		current.files.push(file)
	}

	// 2. 转换成 Ant Design Vue Tree
	function convertNode(node) {
		const children = []

		// 目录
		for (const child of node.children.values()) {
			children.push(convertNode(child))
		}

		// 文件
		for (const file of node.files) {
			const filePath = `${file.path}/${file.filename}`

			children.push({
				title: file.filename,
				key: filePath,
				isLeaf: true,
				data: file,
				class: 'file-node',
				language: file.language
			})
		}

		// 当前目录名称
		let title = node.name
		let key = node.path

		// 3. VSCode compact folders
		// 如果当前目录只有一个子目录，并且没有文件
		// 就不断向下合并
		if (
			node.files.length === 0 &&
			node.children.size === 1
		) {
			let current = node

			while (
				current.files.length === 0 &&
				current.children.size === 1
			) {
				const next = [...current.children.values()][0]

				title += `/${next.name}`
				key = next.path

				current = next
			}

			// 重新获取合并后的子节点
			children.length = 0

			for (const child of current.children.values()) {
				children.push(convertNode(child))
			}

			for (const file of current.files) {
				const filePath = `${file.path}/${file.filename}`

				children.push({
					title: file.filename,
					key: filePath,
					isLeaf: true,
					data: file,
					class: 'file-node',
					language: file.language
				})
			}
		}

		return {
			title,
			key,
			children
		}
	}

	return [...root.children.values()].map(convertNode)
}

// 复制
const handleCopy = async () => {
	await navigator.clipboard.writeText(code.value)
	message.success('已复制到剪切板')

}

// 下载
const handleDownload = async () => {
	const resp = await download({
		genCodeList: codeData.value
	})

	const blob = new Blob([resp.data], {
		type: 'application/zip'
	})

	const currentDate = new Date()
	const year = currentDate.getFullYear()
	var month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
	var day = currentDate.getDate().toString().padStart(2, '0')
	var hours = currentDate.getHours().toString().padStart(2, '0')
	var minutes = currentDate.getMinutes().toString().padStart(2, '0')
	var seconds = currentDate.getSeconds().toString().padStart(2, '0')

	const url = window.URL.createObjectURL(blob)

	const link = document.createElement('a')
	link.href = url
	link.download = `ls代码生成-${menuInfo.value.menuName || 'unknown'}-${year}${month}${day}${hours}${minutes}${seconds}.zip`

	document.body.appendChild(link)
	link.click()

	document.body.removeChild(link)
	window.URL.revokeObjectURL(url)
}

// 返回
const handleBack = () => {
	open.value = false
}

defineExpose({ init })
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(80vh - 120px);
	background-color: #fff;
	border-radius: 5px;
	display: flex;
}

.container-left {
	border: 1px solid #e8e8e8;
	width: 300px;
	height: 100%;
	overflow-y: auto;
	flex-shrink: 0; /* 禁止收缩 */
}

.container-right {
	margin-left: 10px;
	max-width: calc(100% - 300px);
	height: 100%;
	position: relative;
	flex: 1;
}

.container-right-header {
	padding: 10px 0;
	height: 52px;
}

.container-right-header button {
	margin-right: 10px;
}

/* 确保加上图标后整行宽度不缩小 */
:deep(.ant-tree-treenode) {
	min-width: calc(100% + 60px);
}

/* 确保图标和文字不换行 */
:deep(.ant-tree-node-content-wrapper) {
	white-space: nowrap;
}

/* 子节点文字蓝色 */
:deep(.file-node .anticon) {
	color: #78b0ff;
}
:deep(.ant-tree-treenode-selected.file-node .anticon) {
	color: #fff;
}
</style>
