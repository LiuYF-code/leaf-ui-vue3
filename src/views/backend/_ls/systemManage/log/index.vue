<template>
    <div class="container">
        <!-- 主区域：左右布局 -->
        <div class="log-layout">
            <!-- 左侧：日志目录树 - 固定 300px -->
            <div class="tree-panel">
                <div class="panel-header">
                    <FolderOutlined /> 日志目录
                </div>
                <div class="panel-body">
                    <a-spin :spinning="treeLoading">
                        <a-directory-tree
                            v-if="treeData.length"
                            :treeData="treeData"
                            :fieldNames="{
								children: 'children',
								title: 'name',
								key: 'path',
							}"
                            :selectedKeys="selectedKeys"
							:expandedKeys="expandedKeys"
                            @select="handleTreeSelect"
                            @rightClick="handleTreeRightClick"
							@expand="handleExpand"
                        >
							<template #title="{ name, type, updateTime }">
						        <span class="tree-node-title">
						            <span class="node-name">{{ name }}</span>
						            <span v-if="type === 'file' && updateTime" class="node-time">
						                {{ updateTime }}
						            </span>
						        </span>
						    </template>
						</a-directory-tree>
                        <a-empty v-else description="暂无日志目录" />
                    </a-spin>
                </div>
            </div>

            <!-- 右侧：日志预览 -->
            <div class="preview-panel">
                <div class="panel-header">
                    <span v-if="selectedFile">
                        <FileTextOutlined /> {{ selectedFile.name }}
                        <a-tag color="blue" style="margin-left: 8px">{{ selectedFile.path }}</a-tag>
                    </span>
                    <span v-else><FileTextOutlined /> 日志预览</span>
                    <a-space v-if="selectedFile">
                        <a-button type="link" size="small" @click="handleRename(selectedFile)">
                            <EditOutlined /> 重命名
                        </a-button>
                        <a-button type="link" size="small" danger @click="handleDelete(selectedFile)">
                            <DeleteOutlined /> 删除
                        </a-button>
                    </a-space>
                </div>
                <div ref="previewBodyRef" class="panel-body preview-body">
					<div v-if="previewContentLoading" class="preview-loading"><a-spin /></div>
                    <div v-else-if="selectedFile" ref="logPreviewRef" class="log-preview">
                        <pre>{{ previewContent }}</pre>
                    </div>
                    <a-empty v-else description="请点击左侧日志文件进行预览" />
                </div>
            </div>
        </div>

        <!-- 右键菜单 -->
        <a-dropdown
            v-model:open="contextMenuVisible"
            :trigger="['contextmenu']"
            :overlay-style="contextMenuStyle"
        >
            <div :style="contextMenuStyle" style="position: fixed; width: 1px; height: 1px;"></div>
            <template #overlay>
                <a-menu>
                    <a-menu-item key="rename" @click="handleContextRename">
                        <EditOutlined /> 重命名
                    </a-menu-item>
                    <a-menu-item key="delete" danger @click="handleContextDelete">
                        <DeleteOutlined /> 删除
                    </a-menu-item>
                </a-menu>
            </template>
        </a-dropdown>

        <!-- 重命名弹窗 -->
        <a-modal
            v-model:open="renameModalVisible"
            title="重命名日志文件"
            :confirm-loading="renameLoading"
            @ok="handleRenameConfirm"
			okText="确定"
			cancelText="取消"
        >
            <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
                <a-form-item label="原文件名">
                    <a-input :value="renameForm.oldName" disabled />
                </a-form-item>
                <a-form-item label="新文件名">
                    <a-input v-model:value="renameForm.newName" placeholder="请输入新名称" />
                </a-form-item>
            </a-form>
        </a-modal>
    </div>
</template>

<script setup>
import { ref, onMounted, onActivated, nextTick } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
    FolderOutlined,
    FileTextOutlined,
    EditOutlined,
    DeleteOutlined,
} from '@ant-design/icons-vue'

// 接口
import { getLog, del, rename, getLogContent } from '@/api/backend/_ls/systemManage/log'

// 加载状态
const treeLoading = ref(false)
const renameLoading = ref(false)
const previewContentLoading = ref(false)

// ref
const previewBodyRef = ref(null)

// 树数据
const treeData = ref([])

// 当前选中的文件
const selectedFile = ref(null)
const selectedKeys = ref([])

// 展开状态
const expandedKeys = ref([])

// 预览内容
const previewContent = ref('')

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuStyle = ref({ left: '0px', top: '0px' })
const contextMenuNode = ref(null)

// 重命名弹窗
const renameModalVisible = ref(false)
const renameForm = ref({
    oldName: '',
    newName: '',
    node: null,
})

// 初始化
onActivated(() => {
    loadTree()
})

onMounted(() => {
    loadTree()
})

// 加载日志目录树
const loadTree = async () => {
    treeLoading.value = true
    const resp = await getLog()

    if (!resp.success) {
    	treeLoading.value = false
		return
	}

    treeData.value = processTreeData(resp.data)
	// 默认展开
    expandedKeys.value = collectDirKeys(treeData.value)
    treeLoading.value = false
}

// 处理树数据，为目录生成 path 作为 key
const processTreeData = (nodes, parentPath = '') => {
    return nodes.map((node) => {
        let nodePath = node.path
        if (node.type === 'dir') {
            nodePath = parentPath ? `${parentPath}/${node.name}` : node.name
        }
        return {
            ...node,
            path: nodePath,
            children: node.children ? processTreeData(node.children, nodePath) : null,
        }
    })
}

// 树节点点击 - 修复：第二个参数 e 上有 node 属性
const handleTreeSelect = (keys, e) => {
    // e.node 是当前节点，e.node.data 才是原始数据
    const nodeData = e?.node
    if (!nodeData) return

    if (nodeData.type === 'file') {
        selectedFile.value = nodeData
        selectedKeys.value = [nodeData.path]
        loadLogContent(nodeData)
    } else {
        selectedKeys.value = [nodeData.path]
    }
}

// 计算默认展开的 key：
// 1. 前两个根目录本身展开
// 2. 第二个根目录下，沿着"第一个子目录"一直往下展开一条链
const collectDirKeys = (nodes) => {
    const keys = []
    const dirRoots = nodes.filter((n) => n.type === 'dir')

    // 前两个根目录本身展开
    dirRoots.slice(0, 2).forEach((root) => {
        keys.push(root.path)
    })

    // 第二个根目录下，沿着第一个子目录递归展开
    const secondRoot = dirRoots[1]
    if (secondRoot && secondRoot.children && secondRoot.children.length) {
        let current = secondRoot.children.find((n) => n.type === 'dir')
        while (current) {
            keys.push(current.path)
            // 继续找当前节点下的第一个子目录
            current =
                current.children && current.children.length
                    ? current.children.find((n) => n.type === 'dir')
                    : null
        }
    }

    return keys
}

// 手动展开/收起时同步状态
const handleExpand = (keys) => {
    expandedKeys.value = keys
}

// 加载日志内容
const loadLogContent = async (file) => {
	previewContentLoading.value = true
    const resp = await getLogContent(file.path)
    previewContent.value = resp

	previewContentLoading.value = false

	// 等 DOM 更新完成后滚动到底部
    await nextTick()
    scrollToBottom()
}

// 滚动到底部
const scrollToBottom = () => {
    const el = previewBodyRef.value
	console.log(el)
    if (!el) return
    el.scrollTop = el.scrollHeight
}

// 树节点右键 - 修复参数解构
const handleTreeRightClick = (e) => {
    // e 包含 event, node, ... 其中 node 是节点数据
    const event = e.event
    const nodeData = e.node?.data

    if (!event || !nodeData) return
    if (nodeData.type !== 'file') return

    event.preventDefault()
    contextMenuNode.value = nodeData
    contextMenuStyle.value = {
        left: `${event.clientX}px`,
        top: `${event.clientY}px`,
    }
    contextMenuVisible.value = true
}

// 右键菜单 - 重命名
const handleContextRename = () => {
    if (contextMenuNode.value) {
        handleRename(contextMenuNode.value)
    }
    contextMenuVisible.value = false
}

// 右键菜单 - 删除
const handleContextDelete = () => {
    if (contextMenuNode.value) {
        handleDelete(contextMenuNode.value)
    }
    contextMenuVisible.value = false
}

// 重命名
const handleRename = (file) => {
    renameForm.value = {
        oldName: file.name,
        newName: file.name,
        node: file,
    }
    renameModalVisible.value = true
}

// 重命名确认
const handleRenameConfirm = async () => {
    const { node, newName } = renameForm.value
    if (!node) return

    const trimmed = newName.trim()
    if (!trimmed) {
        message.warning('文件名不能为空')
        return
    }
    if (!trimmed.endsWith('.log')) {
        message.warning('日志文件应保留 .log 后缀')
        return
    }

    renameLoading.value = true
    try {
        const resp = await rename({
			path: node.path,
			name: trimmed
		})
        if (!resp.success) {
            message.error(resp.msg)
            return
        }

        const oldPath = node.path
		const pathSegments = oldPath.split('/')
		pathSegments[pathSegments.length - 1] = trimmed
		const newPath = pathSegments.join('/')

		// 递归更新树节点
		const updateNode = (nodes) => {
		    for (const item of nodes) {
		        if (item.path === oldPath) {
		            item.name = trimmed
		            item.path = newPath

		            // 如果是目录，子节点路径也需要同步更新
		            const updateChildrenPath = (children, parentPath) => {
		                if (!children) return

		                children.forEach(child => {
		                    const childPath = child.path.split('/')
		                    child.path = `${parentPath}/${childPath[childPath.length - 1]}`

		                    if (child.children?.length) {
		                        updateChildrenPath(child.children, child.path)
		                    }
		                })
		            }

		            updateChildrenPath(item.children, newPath)
		            return true
		        }

		        if (item.children?.length && updateNode(item.children)) {
		            return true
		        }
		    }

		    return false
		}

		updateNode(treeData.value)

		// 同步当前选中文件
		if (selectedFile.value?.path === oldPath) {
		    selectedFile.value = {
		        ...selectedFile.value,
		        name: trimmed,
		        path: newPath
		    }

		    selectedKeys.value = [newPath]
		}

        message.success(`重命名为成功`)
        renameModalVisible.value = false
    } catch (error) {
        message.error('重命名失败')
    } finally {
        renameLoading.value = false
    }
}

// 删除
const handleDelete = (file) => {
    Modal.confirm({
        title: '删除确认',
        content: `确定要删除日志文件 "${file.name}" 吗？此操作不可撤销。`,
        okText: '删除',
        okType: 'danger',
        cancelText: '取消',
        onOk: async () => {
            try {
                const resp = await del({ path: file.path })

                if (!resp.success) {
                    message.error(resp.msg)
                    return
                }

                const removeNode = (nodes, targetPath) => {
                    for (let i = 0; i < nodes.length; i++) {
                        const node = nodes[i]
                        if (node.path === targetPath) {
                            nodes.splice(i, 1)
                            return true
                        }
                        if (node.children && node.children.length) {
                            const removed = removeNode(node.children, targetPath)
                            if (removed) return true
                        }
                    }
                    return false
                }

                const success = removeNode(treeData.value, file.path)
                if (success) {
                    if (selectedFile.value && selectedFile.value.path === file.path) {
                        selectedFile.value = null
                        previewContent.value = ''
                        selectedKeys.value = []
                    }
                    message.success(`删除成功`)
                } else {
                    message.error('删除失败：未找到文件节点')
                }
            } catch (error) {
                message.error('删除失败')
            }
        },
    })
}
</script>

<style scoped>
.container {
    padding: 10px;
    height: calc(100% - 20px);
    background-color: #fff;
    border-radius: 5px;
}

/* 左右布局 */
.log-layout {
    display: flex;
    height: 100%;
    gap: 12px;
}

/* 左侧树面板 - 固定 300px */
.tree-panel {
    width: 450px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid #f0f0f0;
    border-radius: 5px;
    overflow: hidden;
}

/* 右侧预览面板 - 自适应 */
.preview-panel {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid #f0f0f0;
    border-radius: 5px;
    overflow: hidden;
}

.panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background-color: #fafafa;
    border-bottom: 1px solid #f0f0f0;
    font-size: 14px;
    font-weight: 500;
    flex-shrink: 0;
    min-height: 45px;
}

.panel-body {
    flex: 1;
    overflow: auto;
    padding: 8px;
}

.preview-body {
    padding: 0;
    background-color: #fafafa;
}

.tree-node-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.node-name {
    font-size: 14px;
}

.preview-loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    min-height: 200px; /* 可选，避免父容器高度不足时贴顶 */
}

.log-preview {
    padding: 16px;
    font-family: 'Menlo', 'Consolas', 'Monaco', monospace;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
    color: #1e2b3c;
}

.log-preview pre {
    margin: 0;
    font-family: inherit;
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

.tree-node-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 100%;
}

.node-name {
    font-size: 14px;
}

.node-time {
    font-size: 12px;
    color: #999;
    flex-shrink: 0;
}

@media (max-width: 768px) {
	.container {
		height: auto;
		min-height: calc(100% - 20px);
		padding: 8px;
		box-sizing: border-box;
	}

	.log-layout {
		height: auto;
		flex-direction: column;
		gap: 10px;
	}

	.tree-panel {
		width: 100%;
		height: clamp(240px, 40dvh, 340px);
		flex: none;
		box-sizing: border-box;
	}

	.preview-panel {
		width: 100%;
		height: clamp(360px, 62dvh, 620px);
		flex: none;
		box-sizing: border-box;
	}

	.panel-header {
		height: auto;
		min-height: 45px;
		padding: 8px 10px;
		flex-wrap: wrap;
		gap: 6px 10px;
		line-height: 1.5;
		box-sizing: border-box;
	}

	.panel-header > span {
		min-width: 0;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px;
	}

	.panel-header :deep(.ant-tag) {
		max-width: 100%;
		margin-left: 4px !important;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.panel-header :deep(.ant-space) {
		margin-left: auto;
	}

	.panel-body {
		min-height: 0;
	}

	.log-preview {
		padding: 12px;
		font-size: 12px;
		line-height: 1.65;
	}
}
</style>
