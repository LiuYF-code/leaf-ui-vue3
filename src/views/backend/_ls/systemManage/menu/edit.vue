<template>
	<div class="container">
		<div class="container-header">
			<a-button v-if="type !== 'view'" type="primary" @click="handleSave" :loading="loading">保存</a-button>
			<a-button @click="handleBack">返回</a-button>
		</div>
		<a-form
			class="container-form"
			ref="formRef"
			:model="form"
			layout="vertical"
			:rules="rules"
		>
			<a-row :gutter="16">
				<a-col :span="12">
					<a-form-item name="menuName" label="菜单名称">
						<a-input
							v-model:value="form.menuName"
							:disabled="formDisabled"
						/>
					</a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item name="parentMenuId" label="父级菜单">
						<a-select
							show-search
							allow-clear
							v-model:value="form.parentMenuId"
							placeholder="请选择"
							@search="loadParentData"
							:filter-option="false"
							:disabled="formDisabled"
						>
							<a-select-option
								v-for="item in parentMenuSelectList"
								:key="item.id"
								:value="item.id"
							>
								<span style="float: right">{{ item.id }}</span>
								<a-breadcrumb>
									<a-breadcrumb-item v-if="item.id">{{ item.parentMenuName }}</a-breadcrumb-item>
									<a-breadcrumb-item>{{ item.menuName }}</a-breadcrumb-item>
								</a-breadcrumb>
							</a-select-option>
						</a-select>
					</a-form-item>
				</a-col>
			</a-row>
			<a-row :gutter="16">
				<a-col :span="12">
					<a-form-item name="type" label="类型">
						<a-select v-model:value="form.type" :disabled="formDisabled">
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
							:disabled="formDisabled"
						/>
					</a-form-item>
				</a-col>
			</a-row>
			<!-- 条件: 菜单目录 | 菜单项 | iframe | 此页面 | 新页面 -->
			<a-row v-if="form.type === '1' || form.type === '2' || form.type === '3' || form.type === '4' || form.type === '5'" :gutter="16">
				<a-col :span="12">
					<a-form-item name="icon" label="菜单图标">
						<AntdIconPicker v-model:value="form.icon" :disabled="formDisabled" />
					</a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item name="isShow" label="显示">
						<a-switch
							v-model:checked="form.isShow"
							checkedValue="1"
							unCheckedValue="0"
							:disabled="formDisabled"
						/>
					</a-form-item>
				</a-col>
				<!-- 菜单项 | iframe | 此页面 | 新页面 -->
				<a-col v-if="form.type === '2' || form.type === '3' || form.type === '4' || form.type === '5'" :span="12">
					<a-form-item name="url" label="url">
						<a-input
							v-model:value="form.url"
							:disabled="formDisabled"
						/>
					</a-form-item>
				</a-col>
				<!-- 菜单项 | 此页面 | 新页面 -->
				<a-col v-if="form.type === '2' || form.type === '4' || form.type === '5'" :span="12">
					<a-form-item name="component" label="组件">
						<a-input
							v-model:value="form.component"
							placeholder="例如：/backend/demo/index.vue"
							:disabled="formDisabled"
						/>
					</a-form-item>
				</a-col>
			</a-row>
			<!-- 条件: 菜单项 -->
			<a-row v-if="form.type === '2'" :gutter="16">
				<a-col :span="12">
					<a-form-item name="pageCachable" label="页面缓存">
						<a-select v-model:value="form.pageCachable" :disabled="formDisabled">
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
							:disabled="formDisabled"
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
							:disabled="formDisabled"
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
							:disabled="formDisabled"
							:rows="5"
							:maxlength="500"
							placeholder="最多输入 500 个字符"
						/>
					</a-form-item>
				</a-col>
			</a-row>
			<a-row :gutter="16">
				<a-col :span="24">
					<a-form-item v-if="type !== 'add'" label="排序">
						<a-input v-model:value="form.sort" disabled />
					</a-form-item>
				</a-col>
			</a-row>
		</a-form>
	</div>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 工具类
import { path } from '@/utils/_ls/path'
import { StringUtils, debounce } from '@/utils/_ls/index'

// 接口
import { get, update, add, getPage } from '@/api/backend/_ls/systemManage/menu'

// 组件
import { AntdIconPicker } from '@/components/_ls/ls-components'

// 路由
const route = useRoute()
const router = useRouter()

// 加载
const loading = ref(false)

// 编辑类型  add-添加 update-修改 view-查看
const type = route.params.type

const id = route.params.id

// 表单禁用
const formDisabled = computed(() => type === 'view')

// 表单数据
const form = ref({})
const formRef = ref(null)

// 菜单选择列表
const parentMenuSelectList = ref([])
const activeMenuSelectList = ref([])

// 表单验证规则
const rules = computed(() => {
	const baseRules = {
        menuName: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 100, message: '长度不能超过 100 个字符', trigger: 'change' },
        ],
        component: [
            { max: 200, message: '长度不能超过 200 个字符', trigger: 'change' },
        ],
        link: [
            { max: 500, message: '长度不能超过 500 个字符', trigger: 'change' },
        ],
        type: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        permissionKey: [
            { max: 200, message: '长度不能超过 200 个字符', trigger: 'change' },
        ],
        isShow: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        memo: [
            { max: 500, message: '长度不能超过 500 个字符', trigger: 'change' },
        ],
	}
	return baseRules
})

// 初始化
onMounted(async () => {
	if (type !== 'add') {
		await loadData()
	} else {
		form.value = {
			isShow: '0',
		}
	}
	await loadParentData(null)
	await loadActiveMenu(null)
})

// 加载数据
const loadData = async () => {
	loading.value = true
	const resp = await get(id)

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	form.value = resp.data || {}

	loading.value = false
}

// 加载父级菜单列表（防抖）
const loadParentData = debounce(async (search) => {
	parentMenuSelectList.value = []

	const resp = await getPage({
		pageNum: 1,
		pageSize: 15,
		menuName: search,
	})

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	parentMenuSelectList.value = resp.data || []

	if (
		StringUtils.isNotEmpty(form.value.parentMenuId) &&
		!parentMenuSelectList.value.some(
			(item) => item.id === form.value.parentMenuId
		)
	) {
		const parentResp = await get(form.value.parentMenuId)

		if (parentResp.success && parentResp.data) {
			parentMenuSelectList.value.unshift({
				id: parentResp.data.id,
				menuName: parentResp.data.menuName,
			})
		}
	}
}, 0, true)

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
})

// 保存
const handleSave = async () => {
	// 表单验证
	try {
		await formRef.value.validate()
	} catch (error) {
		return
	}

	loading.value = true
	if (type === 'add') {
		const resp = await add(form.value)
		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}
	} else {
		const resp = await update(form.value)
		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}
	}
	message.success('保存成功')
	loading.value = false
	handleBack()
}

// 返回
const handleBack = () => {
	router.push({
		path: path(route, 2),
	})
}
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 10px);
	background-color: #fff;
	border-radius: 5px;
}

.container .container-header {
	padding: 10px 0;
	height: 52px;
}

.container .container-header button {
	margin-right: 10px;
}

.container .container-form {
	height: calc(100% - 60px);
	overflow-x: hidden;
	overflow-y: auto;
}
</style>
