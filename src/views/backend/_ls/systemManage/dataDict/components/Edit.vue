<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}数据字典`"
        enableDrag
		width="500px"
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
                    <a-form-item name="code" label="编码">
                        <a-input
                            v-model:value="form.code"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="name" label="名称">
                        <a-input
                            v-model:value="form.name"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="isEnable" label="是否启用">
                        <a-switch
                            v-model:checked="form.isEnable"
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
import { get, update, add } from '@/api/backend/_ls/systemManage/dataDict'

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
        code: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 100, message: '长度不能超过 100 个字符', trigger: 'change' },
        ],
        name: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 200, message: '长度不能超过 200 个字符', trigger: 'change' },
        ],
        isEnable: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        memo: [
            { max: 500, message: '长度不能超过 500 个字符', trigger: 'change' },
        ],
    }
    return baseRules
})

// 初始化
const init = async () => {
    form.value = {
		isEnable: '1'
	}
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
