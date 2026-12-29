<template>
	<div class="container">
		<div class="container-left">
			<div class="container-left-header">
				菜单树
				<div class="container-left-header-btn">
					<a-input
						v-model:value="searchValue"
						placeholder="输入ID或菜单名称进行搜索"
						style="width: 200px;"
					>
						<template #suffix>
							<SearchOutlined />
				      </template>
					</a-input>
				</div>
			</div>
			<div class="container-left-content">
				<a-tree
					draggable
					blockNode
					showIcon
					:fieldNames="fieldNames"
					:treeData="filterTreeData"
					:selectedKeys="selectedKeys"
					v-model:expandedKeys="expandedKeys"
					@select="handleNodeSelected"
					@dragenter="handleDragEnter"
					@drop="handleDrop"
				>
					<template #switcherIcon="{ switcherCls }"><DownOutlined :class="switcherCls" /></template>
				    <template #icon="{ type }">
						<template v-if="type === '1'">
							<FolderOutlined style="color: orange;" />
						</template>
						<template v-if="type === '2' || type === '3' || type === '4' || type === '5'">
							<FileTwoTone />
						</template>
						<template v-if="type === '6'">
							<ControlOutlined />
						</template>
				    </template>
					<template #title="{ id, menuName, type }">
						<span v-if="searchValue === id" style="color: blue;">{{ menuName }}</span>
						<span v-else-if="searchValue && menuName.toLowerCase().indexOf(searchValue.toLowerCase()) > -1">
			          		{{ menuName.substring(0, searchInterceptionIndex(menuName, searchValue).start) }}<!-- 清除换行产生的空格
							--><span style="color: #f50;">
								{{ menuName.substring(searchInterceptionIndex(menuName, searchValue).start, searchInterceptionIndex(menuName, searchValue).end) }}
							</span><!--
							-->{{ menuName.substring(searchInterceptionIndex(menuName, searchValue).end) }}
			        	</span>
			        	<span v-else>{{ menuName }}</span>
					</template>
				</a-tree>
			</div>
		</div>
		<div class="container-right">
			<div class="container-right-header">
				<a-button type="primary" @click="handleSave" :loading="loading">
					<SaveOutlined v-if="currentNodeId" />
					<PlusOutlined v-else />
					{{ currentNodeId ? '保存' : '添加' }}
				</a-button>
				<a-button
                    v-permission="'lspk:ls:menu:add'"
					type="primary"
					@click="handleClearSelectedNode"
					:loading="loading"
				>添加根节点</a-button>
				<a-button
                    v-permission="'lspk:ls:menu:add'"
					type="primary"
					@click="handleAddNode"
					:disabled="!selectedKeys.length"
					:loading="loading"
				>添加节点</a-button>
				<a-button
                    v-permission="'lspk:ls:menu:delete'"
					type="primary"
					@click="handleDelete"
					:disabled="!selectedKeys.length"
					:loading="loading"
				>删除</a-button>
			</div>
			<a-form
				class="container-form"
				ref="formRef"
				:model="form"
				layout="vertical"
				:rules="rules"
			>
				<a-row :gutter="16">
					<a-col v-if="currentNodeId" :span="24">
						<a-form-item name="id" label="ID">
							<a-input v-model:value="form.id" disabled/>
						</a-form-item>
					</a-col>
					<a-col :span="12">
						<a-form-item name="menuName" label="菜单名称">
							<a-input v-model:value="form.menuName" />
						</a-form-item>
					</a-col>
					<a-col :span="12">
						<a-form-item name="parentMenuName" label="父级菜单">
							<a-input v-model:value="form.parentMenuName" disabled />
						</a-form-item>
					</a-col>
				</a-row>
				<a-row :gutter="16">
					<a-col :span="12">
						<a-form-item name="type" label="类型">
							<a-select v-model:value="form.type">
								<a-select-option value="1"
									>菜单目录</a-select-option
								>
								<a-select-option value="2">菜单项</a-select-option>
								<a-select-option value="3">iframe</a-select-option>
								<a-select-option value="4">此页面</a-select-option>
								<a-select-option value="5">新页面</a-select-option>
								<a-select-option value="6">功能权限</a-select-option>
							</a-select>
						</a-form-item>
					</a-col>
					<a-col :span="12">
						<a-form-item name="permissionKey" label="权限键">
							<a-input
								v-model:value="form.permissionKey"
							/>
						</a-form-item>
					</a-col>
				</a-row>
				<!-- 条件: 菜单目录 | 菜单项 | iframe | 此页面 | 新页面 -->
				<a-row v-if="form.type === '1' || form.type === '2' || form.type === '3' || form.type === '4' || form.type === '5'" :gutter="16">
					<a-col :span="12">
						<a-form-item name="icon" label="菜单图标">
							<AntdIconPicker v-model:value="form.icon" />
						</a-form-item>
					</a-col>
					<a-col :span="12">
						<a-form-item name="isShow" label="显示">
							<a-switch
								v-model:checked="form.isShow"
								checkedValue="1"
								unCheckedValue="0"
							/>
						</a-form-item>
					</a-col>
					<!-- 菜单项 | iframe | 此页面 | 新页面 -->
					 <a-col v-if="form.type === '2' || form.type === '3' || form.type === '4' || form.type === '5'" :span="12">
						<a-form-item name="url" label="url">
							<a-input
								v-model:value="form.url"
							/>
						</a-form-item>
					</a-col>
					<!-- 菜单项 | 此页面 | 新页面 -->
					 <a-col v-if="form.type === '2' || form.type === '4' || form.type === '5'" :span="12">
						<a-form-item name="component" label="组件">
							<a-input
								v-model:value="form.component"
								placeholder="例如：/backend/demo/index.vue"
							/>
						</a-form-item>
					</a-col>
				</a-row>
				<!-- 条件: 菜单项 -->
				<a-row v-if="form.type === '2'" :gutter="16">
					<a-col :span="12">
						<a-form-item name="pageCachable" label="页面缓存">
							<a-select v-model:value="form.pageCachable">
								<a-select-option value="0">关闭</a-select-option>
								<a-select-option value="1">开启</a-select-option>
							</a-select>
						</a-form-item>
					</a-col>
				</a-row>
				<!-- 条件: iframe | 此页面 | 新页面 -->
				<a-row v-if="form.type === '3' || form.type === '4' || form.type === '5'" :gutter="16">
					<a-col :span="12">
						<a-form-item name="link" label="链接">
							<a-input
								v-model:value="form.link"
								placeholder="不配置默认为url"
							/>
						</a-form-item>
					</a-col>
				</a-row>
				<!-- 条件: 菜单项 | iframe 且 不显示 -->
				<a-row v-if="(form.type === '2' || form.type === '3') && form.isShow !== '1'" :gutter="16">
					<a-col :span="12">
						<a-form-item name="activeMenuId" label="激活菜单">
							<a-select
								show-search
								allow-clear
								v-model:value="form.activeMenuId"
								placeholder="不配置默认为父级菜单"
								@search="loadActiveMenu"
								:filter-option="false"
							>
								<a-select-option
									v-for="item in activeMenuSelectList"
									:key="item.id"
									:value="item.id"
								>
									{{ item.id }} - {{ item.menuName }}
								</a-select-option>
							</a-select>
						</a-form-item>
					</a-col>
				</a-row>
				<a-row :gutter="16">
					<a-col :span="24">
						<a-form-item name="memo" label="备注">
							<a-textarea
								v-model:value="form.memo"
								:rows="5"
								:maxlength="500"
								placeholder="最多输入 500 个字符"
							/>
						</a-form-item>
					</a-col>
				</a-row>
				<a-row :gutter="16">
					<a-col v-if="currentNodeId" :span="24">
						<a-form-item label="排序">
							<a-input v-model:value="form.sort" disabled />
						</a-form-item>
					</a-col>
				</a-row>
			</a-form>
		</div>
	</div>
</template>
<script setup>
import { ref, onMounted, onActivated, computed } from 'vue'
import { message } from 'ant-design-vue'
import { confirmModal } from '@/utils/_ls/antd'

// 工具类
import { StringUtils, debounce } from '@/utils/_ls/index'

// 接口
import { getTree, get, getPage, sort, update, add, del } from '@/api/backend/_ls/systemManage/menu'

// 组件
import { AntdIconPicker } from '@/components/_ls/ls-components'

// 菜单树字段名
const fieldNames = {
	key: 'id',
	title: 'menuName',
	type: 'type',
	children: 'children',
}

// 加载
const loading = ref(false)

// 菜单树数据
const treeData = ref()

// 表单数据
const form = ref({})
const formRef = ref()

// 当前选中节点ID
const currentNodeId = ref()
const selectedKeys = ref([])
const expandedKeys = ref([])

// 菜单选择列表
const parentMenuSelectList = ref([])
const activeMenuSelectList = ref([])

// 表单验证规则
const rules = computed(() => {
	const baseRules = {
		menuName: [
			{ required: true, message: '此项为必填项', trigger: 'change' },
			{ max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
		],
		url: [
			{ max: 250, message: '长度不能超过 250 个字符', trigger: 'change' },
		],
		permissionKey: [
			{ max: 100, message: '长度不能超过 50 个字符', trigger: 'change' },
		],
		type: [{ required: true, message: '此项为必填项', trigger: 'change' }],
		isShow: [
			{ required: true, message: '此项为必填项', trigger: 'change' },
		],
	}
	return baseRules
})

// 搜索
const searchValue = ref()

// 搜索后的菜单树数据
const filterTreeData = computed(() => {
	return filterTree(treeData.value, searchValue.value)
})

// 初始化
onActivated(async () => {
	await loadTree()
	await loadActiveMenu(null)
})

onMounted(async () => {
	await loadTree()
	await loadActiveMenu(null)
})

// 加载菜单树
const loadTree = async () => {
	loading.value = true
	const resp = await getTree()

	if (!resp.success) {
		message.error(resp.msg)
	}

	loading.value = false
	treeData.value = resp.data
}

// 加载数据
const loadData = async (id) => {
	loading.value = true
	const resp = await get(id)

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	form.value = resp.data || {}
	currentNodeId.value = id

	// 查询父级菜单名称
	if (form.value.parentMenuId) {
		const parentResp = await get(form.value.parentMenuId)

		if (parentResp.success && parentResp.data) {
			form.value.parentMenuName = parentResp.data.menuName
		}
	}

	await loadActiveMenuIfNotExist()
	loading.value = false
}

// 加载激活菜单列表（防抖）
const loadActiveMenu = debounce(async (search) => {
	activeMenuSelectList.value = []

	const resp = await getPage({
		pageNum: 1,
		pageSize: 15,
		menuName: search,
	})

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	activeMenuSelectList.value = resp.data || []

	await loadActiveMenuIfNotExist()
})

// 将激活菜单添加到选择器(如果不存在)
const loadActiveMenuIfNotExist = async () => {
	if (
		StringUtils.isNotEmpty(form.value.activeMenuId) &&
		!activeMenuSelectList.value.some(
			(item) => item.id === form.value.activeMenuId
		)
	) {
		const activeResp = await get(form.value.activeMenuId)

		if (activeResp.success && activeResp.data) {
			activeMenuSelectList.value.unshift({
				id: activeResp.data.id,
				menuName: activeResp.data.menuName,
			})
		}
	}
}

// 添加节点
const handleAddNode = async () => {
	// 选中节点
	const selectedId = selectedKeys.value[0] || null

	if (!selectedId) {
		message.warning('请先选择一个节点')
		return
	}

	loading.value = true
	currentNodeId.value = null
	form.value = {
		isShow: '1',
	}
	const resp = await get(selectedId)

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	form.value.parentMenuId = selectedId
	form.value.parentMenuName = resp.data.menuName
	loading.value = false
}

// 选中节点
const handleNodeSelected = (keys) => {
	form.value = {}

	if (keys && keys.length > 0)
	// 选中节点
	{
		selectedKeys.value = keys
		loadData(keys[0])
	} else
	// 取消选中节点
	{
		// 如果没有 currentNodeId，则不要取消选中状态，只需要重新加载数据
		if (!currentNodeId.value) {
			loadData(selectedKeys.value[0])
		} else {
			selectedKeys.value = keys
			currentNodeId.value = null
		}
	}
}

// 删除
const handleDelete = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: '确定删除选择的节点？',
  	})

	if (!confirmResult) {
		return
	}

	const resp = await del(selectedKeys.value[0])

	if (resp.success) {
		message.success('删除成功')
		loadTree()
	} else {
		message.error(resp.msg)
	}
}

// 清空选中节点
const handleClearSelectedNode = () => {
	selectedKeys.value = []
	currentNodeId.value = null
	form.value = {
		isShow: '1',
	}
}

/**
 * 树结构模糊搜索
 * 规则：
 * 1. 当前节点命中 → 保留
 * 2. 子节点命中 → 父节点保留
 * 3. 未命中且无命中子节点 → 丢弃
 */
const filterTree = (treeData, search) => {
	if (!search || search === '') {
		return treeData
	}

  	const lowerKeyword = search.toLowerCase()

  	const dfs = (nodes) => {
  	  const result = []

  	  for (const node of nodes || []) {
  	    // 当前节点是否匹配
  	    const selfMatched =
			node.menuName?.toLowerCase().includes(lowerKeyword) ||
			node.id === search
  	    // 父节点符合要求直接返回子节点
  	    let children

  	    if (selfMatched) {
			// 当前节点匹配
  	      	children = node.children || []
  	    } else {
			// 当前节点不匹配则查找匹配的子节点
  	      	children = dfs(node.children || [])
  	    }

  	    if (selfMatched || children.length > 0) {
  	      	result.push({
  	      	  	...node,
  	      	  	children,
  	      	})
  	    }
  	  }
  	  return result
  	}

  	return dfs(treeData)
}

// 通过搜索截取索引
const searchInterceptionIndex = (name, search) => {
	// 开始索引
	const start = name.toLowerCase().indexOf(search.toLowerCase())
	// 结束索引
	const end = name.toLowerCase().indexOf(search.toLowerCase()) + search.length
	return { start, end }
}

// 拖动后
const handleDragEnter = (info) => {
	// console.log('onDragEnter', info)
}

// 拖动结束
const handleDrop = (info) => {
	console.log('onDrop', info)
	handleDrag(info)
}

const handleDrag = async (info) => {
	loading.value = true
	// 拖动菜单
	const dragMenu = info.dragNode
	// 目标菜单
	const targetMenu = info.node
	// 父级菜单ID
	let parentMenuId
	// 新顺序
	let newSort
	// 原顺序
	const oldSort = parseInt(dragMenu.dataRef.sort)
	// 菜单ID
	const menuId = dragMenu.key
	console.log(info.dropToGap, targetMenu)

	// 是否是移到间隙里面
	if (info.dropToGap) {
		parentMenuId = targetMenu.parentMenuId
		const dropPos = targetMenu.pos.split('-')
		// 拖动位置 上:-1;内:0;下:1
		const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1])
		newSort = parseInt(targetMenu.dataRef.sort)
		// console.log(`拖动后的位置索引: ${info.dropPosition}, 目标菜单索引: ${dropPos[dropPos.length - 1]}`)
		// console.log(`拖动在“${targetMenu.dataRef.menuName}”位置的${dropPosition === 1 ? '下' : dropPosition === -1 ? '上' : '内'}面`)

		if (dropPosition === 1) {
			// 上
			if (oldSort < newSort) {
				newSort -= 1
			}
		} else if (dropPosition === -1) {
			// 下
			if (oldSort > targetMenu.dataRef.sort) {
				newSort += 1
			}
		}
	} else {
		parentMenuId = targetMenu.key

		// 如果有子节点
		if (
			targetMenu.dataRef.children &&
			targetMenu.dataRef.children.length > 0
		) {
			newSort = parseInt(targetMenu.dataRef.children[0].sort)
		}
	}
	console.log('菜单ID', menuId, '父级菜单ID', parentMenuId, '原顺序', oldSort, '新顺序', newSort)
	const resp = await sort(true, {
		id: menuId,
		parentMenuId: parentMenuId,
		// oldSort: oldSort,
		newSort: newSort || oldSort,
	})

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	message.success('修改成功')
	loadTree()
	loading.value = false
}

// 保存
const handleSave = async () => {
	// 表单验证
	try {
		await formRef.value.validate()
	} catch (error) {
		return
	}

	loading.value = true
	if (!currentNodeId.value)
	// 添加
	{
		const resp = await add(form.value)
		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}

		// 添加成功后，选中新增的节点
		currentNodeId.value = resp.data.id
		selectedKeys.value = [resp.data.id]
		message.success('添加成功')
	} else
	// 修改
	{
		const resp = await update(form.value)
		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}
		message.success('保存成功')
	}
	loading.value = false
	loadTree()
}
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 5px);
	background-color: #fff;
	border-radius: 5px;
	display: flex;
}

.container-left {
	width: 400px;
	height: 100%;
	border: 1px solid #dfe2e8;
}

.container-left-header {
	padding: 0 10px;
	width: 100%;
	height: 40px;
	border-bottom: 1px solid #dfe2e8;
	font-size: 18px;
	line-height: 40px;
	color: #484848;
}

.container-left-header-btn {
	height: 100%;
	float: right;
	/* 启用Flex布局 */
	display: flex;
	/* 垂直居中 */
	align-items: center;
}

.container-left-content {
	padding: 10px;
	height: calc(100% - 40px);
	overflow-y: auto;
}

.container-right {
	margin-left: 10px;
	padding: 20px;
	height: 100%;
	position: relative;
	flex: 1;
	overflow-y: auto;
}

.container-right-header {
	padding: 10px 0;
	height: 52px;
}

.container-right-header button {
	margin-right: 10px;
}

@media (max-width: 768px) {
	.container {
		padding: 8px;
		height: auto;
		min-height: calc(100% - 5px);
		flex-direction: column;
		gap: 10px;
		box-sizing: border-box;
	}

	.container-left {
		width: 100%;
		height: auto;
		max-height: 310px;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.container-left-header {
		height: auto;
		min-height: 48px;
		padding: 8px 10px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		line-height: normal;
		font-size: 16px;
		box-sizing: border-box;
	}

	.container-left-header-btn {
		height: auto;
		float: none;
		flex: 1;
		justify-content: flex-end;
		min-width: 0;
	}

	.container-left-header-btn :deep(.ant-input-affix-wrapper) {
		width: 100% !important;
		max-width: 220px;
	}

	.container-left-content {
		height: auto;
		max-height: 250px;
		overflow-y: auto;
	}

	.container-right {
		width: 100%;
		height: auto;
		min-height: 0;
		margin-left: 0;
		padding: 8px;
		overflow: visible;
		box-sizing: border-box;
	}

	.container-right-header {
		height: auto;
		padding: 8px 0 12px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.container-right-header button {
		margin-right: 0;
	}

	.container-form :deep(.ant-col-12) {
		flex: 0 0 100%;
		max-width: 100%;
	}

	.container-form :deep(.ant-col-24) {
		flex: 0 0 100%;
		max-width: 100%;
	}
}
</style>
