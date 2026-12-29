<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}系统-定时任务日志`"
        enableDrag
        @init="init"
    >
        <a-form
            :model="form"
            ref="formRef"
            layout="vertical"
            :rules="rules"
            style="width: calc(100% - 10px)"
        >
            <a-row :gutter="16">
                <a-col :span="24">
                    <a-form-item name="timedTaskId" label="定时任务ID">
                        <a-input
                            v-model:value="form.timedTaskId"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="methodPath" label="方法路径">
                        <a-textarea
                            v-model:value="form.methodPath"
							:row="5"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="24">
                    <a-form-item name="result" label="结果">
                        <a-textarea
                            v-model:value="form.result"
							:row="5"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="startTime" label="开始时间">
                        <a-date-picker
                            v-model:value="form.startTime"
                            :disabled="formDisabled"
                            format="YYYY年MM月DD日"
                            value-format="YYYY-MM-DD"
                            show-time
                            style="width: 100%"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="endTime" label="结束时间">
                        <a-date-picker
                            v-model:value="form.endTime"
                            :disabled="formDisabled"
                            format="YYYY年MM月DD日"
                            value-format="YYYY-MM-DD"
                            show-time
                            style="width: 100%"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="status" label="状态">
                        <a-input
                            :value="form.status === '1' ? '成功' : '失败'"
							readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="type" label="类型">
                        <a-input
                            :value="form.type === '1' ? '自动' : '手动'"
                            readonly
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="time" label="耗时">
                        <a-input
                            v-model:value="form.time"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
            </a-row>
        </a-form>
        <template #footer>
            <a-button @click="handleBack">返回</a-button>
        </template>
    </AntdModel>
</template>

<script setup>
import { ref, computed, defineEmits } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import { message } from 'ant-design-vue'

// 接口
import { get } from '@/api/backend/_ls/systemManage/timedTaskLog'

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
        timedTaskId: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        methodPath: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        startTime: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        endTime: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        time: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        status: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        type: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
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
    }

	loading.value = false
}

// 返回
const handleBack = () => {
    open.value = false
}
</script>

<style scoped>
</style>
