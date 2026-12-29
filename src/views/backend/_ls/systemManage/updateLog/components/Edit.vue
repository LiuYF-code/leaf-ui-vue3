<template>
    <AntdModel
        v-model:open="open"
        :title="`${type === 'add' ? '新增' : type === 'update' ? '编辑' : '查看'}系统-更新日志`"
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
                <a-col :span="12">
                    <a-form-item name="platform" label="平台">
						<a-select
                            v-model:value="form.platform"
							show-search
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option v-for="item in platformDict" :value="item.value">{{ item.name }}</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="version" label="版本号">
                        <a-input
                            v-model:value="form.version"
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
                            <a-select-option value="1">重大更新</a-select-option>
                            <a-select-option value="2">功能更新</a-select-option>
                            <a-select-option value="3">bug修改</a-select-option>
                            <a-select-option value="4">优化</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="releaseDate" label="发布日期">
                        <a-date-picker
                            v-model:value="form.releaseDate"
                            :disabled="formDisabled"
                            format="YYYY年MM月DD日"
                            value-format="YYYY-MM-DD"
                            style="width: 100%"
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="24">
                    <a-form-item name="content" label="内容">
                        <a-textarea
							v-model:value="form.content"
							:disabled="formDisabled"
							:rows="5"
						/>
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="isReleased" label="是否发布">
                        <a-switch
                            v-model:checked="form.isReleased"
                            checkedValue="1"
                            unCheckedValue="0"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="isForce" label="是否强制更新">
                        <a-switch
                            v-model:checked="form.isForce"
                            checkedValue="1"
                            unCheckedValue="0"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="minVersion" label="最低兼容版本">
                        <a-input
                            v-model:value="form.minVersion"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="url" label="url">
                        <a-input
                            v-model:value="form.url"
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
import { get, update, add } from '@/api/backend/_ls/systemManage/updateLog'
import { getDict } from '@/api/backend/_ls/systemManage/dataDict'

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
        platform: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        version: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
		type: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        isReleased: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        isForce: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        minVersion: [
            { max: 255, message: '长度不能超过 255 个字符', trigger: 'change' },
        ],
        url: [
            { max: 300, message: '长度不能超过 300 个字符', trigger: 'change' },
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
		type: '1',
        isRealeased: '0',
        isForce: '0',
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
    }

	loading.value = false
}

// 加载字典
const platformDict = ref([])

const loadDict = async () => {
	const resp = await getDict('SYS_UPDATELOG_PLATFORM')

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	platformDict.value = resp.data || []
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
