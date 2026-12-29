<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}系统-部门`"
        enableDrag
        @init="init"
    >
        <a-form
            :model="form"
            ref="formRef"
            layout="vertical"
            :rules="rules"
            autoComplete="off"
            style="width: calc(100% - 10px)"
        >
            <a-row :gutter="16">
                <a-col :span="24">
                    <a-form-item name="parentId" label="上级部门">
                        <a-tree-select
						    v-model:value="form.parentId"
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
                <a-col :span="24">
                    <a-form-item name="deptName" label="部门名称">
                        <a-input
                            v-model:value="form.deptName"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="managerId" label="负责人">
						<a-select
						    v-model:value="form.managerId"
						    style="width: 100%"
							showSearch
							allowClear
							:autoClearSearchValue="false"
  							:filterOption="false"
							@search="(search) => {
								userPagination.pageNum = 1
								userSearchParams.name = search
								loadUserList()
							}"
							:disabled="formDisabled"
					  	>
							<a-select-option v-for="value in userList" :value="value.value">{{ value.label }}({{value.value}})</a-select-option>
							<!-- 自定义下拉选项渲染 -->
							<template #dropdownRender="{ menuNode }">
    							<component :is="menuNode" />

								<div class="pagination" @mousedown.prevent>
									<a-pagination
										v-model:current="userPagination.pageNum"
										v-model:pageSize="userPagination.pageSize"
										:total="userPagination.total"
										size="small"
										:show-size-changer="false"
										@change="loadUserList"
							    	/>
								</div>
							</template>
						</a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="isDisable" label="是否禁用">
                        <a-switch
                            v-model:checked="form.isDisable"
                            checkedValue="1"
                            unCheckedValue="0"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="24">
                    <a-form-item name="sort" label="排序">
						<a-input-number
							v-model:value="form.sort"
							:min="0"
                            :disabled="formDisabled"
						/>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="memo" label="备注">
                        <a-input
                            v-model:value="form.memo"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
            </a-row>
        </a-form>
        <template #footer>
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
import { get, update, add, getTree } from '@/api/backend/_ls/systemManage/dept'
import { getPage as getUserPage } from '@/api/backend/_ls/systemManage/user'

const props = defineProps({
    id: {
        type: [String, Number],
        default: ''
    },
    type: {
        type: String,
        default: 'view'
    },
	parentId: {
		type: Number,
		default: null
	},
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

// 部门树
const deptTree = ref([])

// 表单验证规则
const rules = computed(() => {
    const baseRules = {
        deptName: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        managerId: [
        ],
        isDisable: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        memo: [
            { max: 500, message: '长度不能超过 500 个字符', trigger: 'change' },
        ],
    }
    return baseRules
})

// 初始化
const init = async() => {
    form.value = {
		parentId: props.parentId,
        isDisable: '0',
    }
    // 清除表单验证状态
    formRef.value?.clearValidate()
    await loadData()
	loadDeptTree()
	loadUserList()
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
    }

	loading.value = false
}

// 加载部门树
const loadDeptTree = async () => {
	deptTree.value = []
	const resp = await getTree()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	deptTree.value = resp.data
}

// 加载用户列表
const userList = ref([])
const userPagination = ref({
	// 当前页码
	pageNum: 1,
	// 每页条数
  	pageSize: 50,
	// 数据总数
  	total: 0,
})
const userSearchParams = ref({})

const loadUserList = async () => {
	userList.value = []
	const params = {
		PageNum: userPagination.value.pageNum,
		PageSize: userPagination.value.pageSize,
		...userSearchParams.value
	}
	const resp = await getUserPage(params)

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	userPagination.value.total = resp.count
	userList.value = resp.data.map(item => ({
		label: item.name,
		value: item.id,
	}))

	// 保留回填的 manager 选项（若不在当前页）
    const managerId = form.value.managerId

    if (managerId) {
        const exist = userList.value.some(item => item.value === managerId)
        if (!exist) {
			userList.value.unshift({
				label: form.value.managerName,
				value: managerId,
			})
		}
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
    handleBack()
}

// 返回
const handleBack = () => {
    open.value = false
}
</script>

<style scoped>
</style>
