<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}系统-消息`"
		top="50px"
		width="90%"
		height="calc(100vh - 200px)"
		maxHeight="100vh"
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
                <a-col :span="12">
                    <a-form-item name="title" label="标题">
                        <a-input
                            v-model:value="form.title"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="type" label="类型">
                        <a-select
                            v-model:value="form.type"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option v-for="item in typeDict" :value="item.value">{{ item.name }}</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="visibleRange" label="可见范围">
                        <a-select
                            v-model:value="form.visibleRange"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option value="1">全部用户</a-select-option>
                            <a-select-option value="2">指定用户</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item label="选择用户">
						<a-button
							type="primary"
							@click="() => {
								userOpen = true
							}"
							:disabled="formDisabled || form.visibleRange !== '2'"
						>选择</a-button>
						<UserModel
					        v-model:open="userOpen"
							v-model:rangeByType="form.rangeByType"
					    />
					</a-form-item>
				</a-col>
				<a-col :span="12" v-if="type !== 'add'">
                    <a-form-item name="status" label="状态">
						<a-select
                            v-model:value="form.status"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option value="1">正常</a-select-option>
                            <a-select-option value="2">关闭</a-select-option>
                            <a-select-option value="3">失败</a-select-option>
                            <a-select-option value="4">草稿</a-select-option>
                            <a-select-option value="5">待发送</a-select-option>
                            <a-select-option value="6">发送中</a-select-option>
                        </a-select>
					</a-form-item>
				</a-col>
				<a-col :span="24">
                    <a-form-item name="content" label="内容">
						<LSWangEditor
							v-model:value="form.content"
							:insertKeys="['sourceMode']"
							:disabled="formDisabled"
							height="300px"
							@upload="handleUpload"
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
import { ref, computed, defineEmits, onMounted } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import { message } from 'ant-design-vue'

// 接口
import { get, update, add } from '@/api/backend/_ls/systemManage/message'
import { getDict } from '@/api/backend/_ls/systemManage/dataDict'
import { upload } from '@/api/backend/_ls/common'

// 组件
import LSWangEditor from '@/components/_ls/common/LSWangEditor.vue'
import UserModel from './UserModel.vue'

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
const userOpen = ref(false)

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
        title: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 200, message: '长度不能超过 200 个字符', trigger: 'change' },
        ],
        content: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        type: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
		visibleRange: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
    }
    return baseRules
})

// 字典
const typeDict = ref([])

onMounted(() => {
	init()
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

	await loadDict()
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

// 加载字典
const loadDict = async () => {
	const resp = await getDict('SYS_MESSAGE_TYPE')

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	typeDict.value = resp.data || []
}

// 上传文件
const handleUpload = async (file, insertFn) => {
	const res = await upload({
		file: file
	})
	insertFn(res.data)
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

	const params = {
		title: form.value.title,
		content: form.value.content,
		type: form.value.type,
		status: form.value.status,
		visibleRange: form.value.visibleRange,
		rangeByType: form.value.rangeByType,
	}

    if (props.type === 'add') {
        const resp = await add(params)

        if (!resp.success) {
            message.error(resp.msg)
            loading.value = false
            return
        }
    } else if (props.type === 'update') {
        const resp = await update({
			id: props.id,
			...params,
		})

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
