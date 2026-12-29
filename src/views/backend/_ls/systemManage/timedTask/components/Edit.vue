<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}系统-定时任务`"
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
                <a-col :span="12">
                    <a-form-item name="name" label="任务名称">
                        <a-input
                            v-model:value="form.name"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="taskGroup" label="任务分组">
						<a-select
                            v-model:value="form.taskGroup"
							show-search
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option v-for="item in groupDict" :value="item.value">{{ item.name }}</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="methodPath" label="方法路径" tooltip="例如: leaf.biz.Demo.demo('ls', 100, 100l, 100.1f, 100.1d, 2026-11-22 11:11:11) 入参支持string、int、long、float、double、LocalDate和LocalDateTime类型">
						<a-textarea
							v-model:value="form.methodPath"
							:rows="3"
							:disabled="formDisabled"
						/>
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="status" label="状态">
                        <a-select
                            v-model:value="form.status"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option value="1">启动</a-select-option>
                            <a-select-option value="2">暂停</a-select-option>
                            <a-select-option value="3">终止</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="misfirePolicy" label="故障策略">
                        <a-select
                            v-model:value="form.misfirePolicy"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option value="1">默认</a-select-option>
                            <a-select-option value="2">立即执行</a-select-option>
                            <a-select-option value="3">执行一次</a-select-option>
                            <a-select-option value="4">放弃执行</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="concurrentExecute" label="并发执行">
                        <a-switch
                            v-model:checked="form.concurrentExecute"
                            checkedValue="1"
                            unCheckedValue="0"
		                    :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="isLog" label="是否记录日志">
                        <a-switch
                            v-model:checked="form.isLog"
                            checkedValue="1"
                            unCheckedValue="0"
		                    :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="cronExpression" label="Cron表达式">
						<LSCronEditor
				          	v-model:value="form.cronExpression"
                            :disabled="formDisabled"
				        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="memo" label="备注">
                        <a-textarea
							v-model:value="form.memo"
							:rows="5"
							:maxlength="250"
							placeholder="最多输入 250 个字符"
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
import { get, update, add } from '@/api/backend/_ls/systemManage/timedTask'
import { getDict } from '@/api/backend/_ls/systemManage/dataDict'

// 组件
import LSCronEditor from '@/components/_ls/common/LSCronEditor/index.vue'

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
        name: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        taskGroup: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        methodPath: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 250, message: '长度不能超过 250 个字符', trigger: 'change' },
        ],
        cronExpression: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        status: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        misfirePolicy: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        concurrentExecute: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        isLog: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
    }
    return baseRules
})

// 初始化
const init = async () => {
    form.value = {
		cronExpression: '* * * * * ? *',
	}
    // 清除表单验证状态
    formRef.value?.clearValidate()
    await loadData()
	loadDict()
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
		form.value.status = '1'
		form.value.misfirePolicy = '1'
		form.value.concurrentExecute = '0'
		form.value.isLog = '0'
	}

	loading.value = false
}

// 加载字典
const groupDict = ref([])

const loadDict = async () => {
	const resp = await getDict('SYS_TIMEDTASK_GROUP')

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	groupDict.value = resp.data || []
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
