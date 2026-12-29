<template>
    <AntdModel
        v-model:open="open"
		:title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}角色`"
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
                    <a-form-item name="roleName" label="角色名称">
                        <a-input
                            v-model:value="form.roleName"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="24">
					<a-form-item name="dataScope" label="数据范围">
						<a-select
		                    v-model:value="form.dataScope"
		                    :disabled="formDisabled"
		                    style="width: 100%"
		                >
		                    <a-select-option value="1">全部</a-select-option>
		                    <a-select-option value="2">本部门及以下</a-select-option>
		                    <a-select-option value="3">本部门</a-select-option>
		                    <a-select-option value="4">本人</a-select-option>
		                </a-select>
					</a-form-item>
				</a-col>
                <a-col :span="12">
                    <a-form-item name="isAllowLoginBackend" label="是否允许登录后台">
                        <a-switch
                            v-model:checked="form.isAllowLoginBackend"
                            checkedValue="1"
                            unCheckedValue="0"
		                    :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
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
                    <a-form-item name="memo" label="备注">
                        <a-textarea
                            v-model:value="form.memo"
                            :disabled="formDisabled"
							showCount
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
import { get, update, add } from '@/api/backend/_ls/systemManage/role'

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

// 表单验证规则
const rules = computed(() => {
	const baseRules = {
        roleName: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        isAllowLoginBackend: [
		],
        isDisable: [
		],
        memo: [
            { max: 500, message: '长度不能超过 500 个字符', trigger: 'change' },
        ],
    }
    return baseRules
})

// 初始化
const init = async () => {
    form.value = {}
    // 清除表单验证状态
    formRef.value?.clearValidate()
    await loadData()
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
    } else {
		form.value.isAllowLoginBackend = '1'
		form.value.isDisable = '0'
	}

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
