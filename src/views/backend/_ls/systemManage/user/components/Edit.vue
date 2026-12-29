<template>
	<AntdModel
		v-model:open="open"
		:title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}用户`"
		enableDrag
		@init="init"
	>
		<a-form
		    :model="form"
			ref="formRef"
			layout="vertical"
			:rules="rules"
			style="width: calc(100% - 10px)"
			autoComplete="off"
	  	>
			<a-row :gutter="16">
				<a-col :span="12">
					<a-form-item
				      	label="名称"
				      	name="name"
				    >
				      	<a-input
							v-model:value="form.name"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="账号"
				      	name="account"
				    >
				      	<a-input
							v-model:value="form.account"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col v-if="type === 'add'" :span="12">
					<a-form-item
						label="密码"
						name="password"
				    >
				      	<a-input-password
							v-model:value="form.password"
							:disabled="formDisabled"
							autocomplete="off"
						/>
				    </a-form-item>
				</a-col>
			</a-row>
			<a-row :gutter="16">
				<a-col :span="12">
					<a-form-item
				      	label="头像"
				      	name="avatar"
				    >
						<LSUploadImage
							name="avatar"
							@upload="handleAvatarUpload"
							v-model:src="form.avatar"
							:disabled="formDisabled"
							:maxSize="10 * 1024"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
						label="角色"
						name="role"
				    >
				      	<a-select
						    v-model:value="form.roleIdList"
						    mode="multiple"
						    style="width: 100%"
						    placeholder="请选中角色"
						    :options="[...roleList]"
							showSearch
							allowClear
							:autoClearSearchValue="false"
  							:filterOption="false"
							@search="(search) => {
								rolePagination.pageNum = 1
								roleSearchParams.roleName = search
								loadRoleList()
							}"
							:disabled="formDisabled"
					  	>
							<!-- 自定义标签渲染 -->
							<template #tagRender="{ value, label, closable, onClose, option }">
								<a-tag :closable="closable" style="margin-right: 3px" @close="onClose">
					          		{{ roleCache.get(String(value))?.label ?? label ?? value }}
					        	</a-tag>
							</template>
							<!-- 自定义下拉选项渲染 -->
							<template #dropdownRender="{ menuNode }">
    							<component :is="menuNode" />

								<div class="pagination" @mousedown.prevent>
									<a-pagination
										v-model:current="rolePagination.pageNum"
										v-model:pageSize="rolePagination.pageSize"
										:total="rolePagination.total"
										size="small"
										:show-size-changer="false"
										@change="loadRoleList"
							    	/>
								</div>
							</template>
						</a-select>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
                    <a-form-item name="deptId" label="部门">
                        <a-tree-select
						    v-model:value="form.deptId"
						    :tree-data="deptTree"
							:field-names="{
						      	children: 'children',
						      	label: 'deptName',
						      	value: 'id',
						    }"
						    show-search
						    allow-clear
						    tree-default-expand-all
						    tree-node-filter-prop="deptName"
                            :disabled="formDisabled"
						    :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
						    style="width: 100%"
						></a-tree-select>
                    </a-form-item>
                </a-col>
				<a-col :span="12">
	                <a-form-item name="postId" label="岗位">
						<a-select
	                        v-model:value="form.postId"
							show-search
	                        :disabled="formDisabled"
	                        style="width: 100%"
	                    >
	                        <a-select-option v-for="item in postList" :value="item.id">{{ item.postName }}</a-select-option>
	                    </a-select>
	                </a-form-item>
	            </a-col>
			</a-row>
			<a-row :gutter="16">
				<a-col :span="24">
					<a-form-item
				      	label="个性签名"
				      	name="personalSignature"
				    >
				      	<a-textarea
							type="textare"
							v-model:value="form.personalSignature"
							:rows="3"
							:maxlength="250"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
			</a-row>
			<a-row :gutter="16">
				<a-col :span="12">
					<a-form-item
				      	label="生日"
				      	name="birthday"
				    >
						<a-date-picker
							v-model:value="form.birthday"
							format="YYYY月MM日DD"
							valueFormat="YYYY-MM-DD"
							:disabled="formDisabled"
							style="width: 100%"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="手机号"
				      	name="phone"
				    >
				      	<a-input
							v-model:value="form.phone"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="电子邮箱"
				      	name="email"
				    >
				      	<a-input
							v-model:value="form.email"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="真实姓名"
				      	name="realName"
				    >
				      	<a-input
							v-model:value="form.realName"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="身份证号"
				      	name="idcard"
				    >
				      	<a-input
							v-model:value="form.idcard"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="性别"
				      	name="sex"
				    >
						<a-select
							v-model:value="form.sex"
							:disabled="formDisabled"
							allowClear
						>
							<a-select-option value="1">男</a-select-option>
							<a-select-option value="2">女</a-select-option>
							<a-select-option value="3">未知</a-select-option>
						</a-select>
				    </a-form-item>
				</a-col>
				<a-col :span="12">
					<a-form-item
				      	label="是否禁用"
				      	name="isDisable"
				    >
						<a-switch
							v-model:checked="form.isDisable"
							checkedValue="1"
							unCheckedValue="0"
							:disabled="formDisabled"
						/>
				    </a-form-item>
				</a-col>
			</a-row>
	  	</a-form>
		<template #footer>
			<template v-if="type === 'add'">
				连续添加:
				<a-switch
					v-model:checked="keepAdd"
					style="margin-right: 10px;"
				/>
			</template>
			<a-button v-if="type !== 'view'" type="primary" @click="handleSave" :loading="loading">保存</a-button>
			<a-button @click="handleBack">返回</a-button>
		</template>
	</AntdModel>
</template>

<script setup>
import { ref, computed, defineEmits } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import { message } from 'ant-design-vue'

// 接口
import { get, add, update } from '@/api/backend/_ls/systemManage/user'
import { getPage } from '@/api/backend/_ls/systemManage/role'
import { getTree as getDeptTree } from '@/api/backend/_ls/systemManage/dept'
import { getList as getPostList } from '@/api/backend/_ls/systemManage/post'
import { upload } from '@/api/backend/_ls/common'

// 组件
import LSUploadImage from '@/components/_ls/common/LSUploadImage.vue'

const props = defineProps({
	id: {
		type: [String, Number],
		default: ''
	},
	type: {
		type: String,
		default: 'view'
	}
})

const emit = defineEmits(['refresh'])

// 打开对话框
const open = defineModel('open')

// 加载
const loading = ref(false)

// 表单禁用
const formDisabled = computed(() => props.type === 'view')

// 表单数据
const form = ref({})
const formRef = ref(null)

// 分页
const rolePagination = ref({
	// 当前页码
	pageNum: 1,
	// 每页条数
  	pageSize: 100,
	// 数据总数
  	total: 0,
})

// 搜索条件
const roleSearchParams = ref({})

// 角色数据
const roleList = ref([])
// 角色缓存：仅用于已选项名称回显
const roleCache = ref(new Map())

// 部门树
const deptTree = ref([])

// 岗位
const postList = ref([])

// 表单验证规则
const rules = computed(() => {
	const baseRules = {
		name: [
			{ required: true, message: '此项为必填项', trigger: 'change' },
			{ max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
		],
		account: [
			{ required: true, message: '此项为必填项', trigger: 'change' },
			{ max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
		],
	}

	if (props.type === 'add') {
		baseRules.password = [
			{ required: true, message: '此项为必填项', trigger: 'change' },
			{ max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
		]
	}
	return baseRules
})

// 连续添加
const keepAdd = ref(false)

// 初始化
const init = async () => {
	keepAdd.value = false
	form.value = {
		isDisable: '0',
	}
	// 清除表单验证状态
	formRef.value?.clearValidate()
	await loadData()
	loadRoleList()
	loadDeptTree()
	loadPost()
}

// 加载数据
const loadData = async () => {
	loading.value = true

	if (props.type === 'view' || props.type === 'update') {
		const resp = await get(props.id)

		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}

		form.value = resp.data || {}
		form.value.roleIdList = []
		// 缓存已有角色，仅用于回显
		resp.data.roleList?.forEach(role => {
			form.value.roleIdList.push(role.id)
			roleCache.value.set(String(role.id), {
				label: role.roleName,
				value: role.id
			})
		})
	}

	loading.value = false
}

// 加载角色列表
const loadRoleList = async () => {
	roleList.value = []
	const params = {
		PageNum: rolePagination.value.pageNum,
		PageSize: rolePagination.value.pageSize,
		...roleSearchParams.value
	}
	const resp = await getPage(params)

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	rolePagination.value.total = resp.count
	roleList.value = resp.data.map(role => ({
		label: role.roleName,
		value: role.id,
	}))
}

// 加载部门树
const loadDeptTree = async () => {
	deptTree.value = []
	const resp = await getDeptTree()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	deptTree.value = resp.data
}

// 加载岗位列表
const loadPost = async () => {
	const resp = await getPostList()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	postList.value = resp.data || []
}

// 上传头像
const handleAvatarUpload = async (options) => {
	const { file, onProgress, onSuccess, onError } = options
	const resp = await upload({
		isOldName: false,
		file: file,
	})

	if (resp.success) {
		onSuccess(resp.data)
	} else {
		onError(new Error(resp.msg))
	}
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
	if (props.type === 'add') {
		const resp = await add(form.value)

		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}
	} else if (props.type === 'update') {
		const resp = await update(form.value)

		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}
	}
	message.success('保存成功')
	loading.value = false
  	emit('refresh')

	if (!keepAdd.value) {
		handleBack()
	}
}

// 返回
const handleBack = () => {
	open.value = false
}
</script>

<style scoped>
.pagination {
	display: flex;
	justify-content: flex-end;
	padding: 2px 0;
	border-top: 1px solid #f0f0f0;
}
</style>
