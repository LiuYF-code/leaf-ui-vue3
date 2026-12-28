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
			autoComplete="off"
        >
            <a-row :gutter="16">
                <a-col :span="12">
                    <a-form-item name="configKey" label="配置键">
                        <a-input
                            v-model:value="form.configKey"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="configDesc" label="配置描述">
                        <a-input
                            v-model:value="form.configDesc"
                            :disabled="formDisabled"
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="accessLevel" label="访问等级">
                        <a-select
                            v-model:value="form.accessLevel"
                            :disabled="formDisabled"
                            style="width: 100%"
                        >
                            <a-select-option value="1">不可访问</a-select-option>
                            <a-select-option value="2">后台</a-select-option>
                            <a-select-option value="3">公开</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="configType" label="配置类型">
                        <a-select
                            v-model:value="form.configType"
                            :disabled="formDisabled"
							@onChange="handleTypeChange"
                            style="width: 100%"
                        >
                            <a-select-option value="1">文本</a-select-option>
                            <a-select-option value="2">开关</a-select-option>
                            <a-select-option value="3">文件</a-select-option>
                            <a-select-option value="4">图片</a-select-option>
                        </a-select>
                    </a-form-item>
                </a-col>
				<a-col :span="24">
                    <a-form-item name="configValue" label="配置值">
						<!-- 开关 -->
						<a-switch
							v-if="form.configType === '2'"
							v-model:checked="form.configValue"
							checkedValue="1"
							unCheckedValue="0"
							:disabled="formDisabled"
						/>
						<!-- 文件 -->
						<LSUpload
							v-else-if="form.configType === '3'"
							v-model:urlList="configValueList"
							:multiple="true"
							uploadText="上传附件"
							@upload="handleUpload"
							:disabled="formDisabled"
						/>
						<!-- 图片 -->
						 <LSUploadImage
							v-else-if="form.configType === '4'"
							@upload="handleUpload"
							v-model:src="form.configValue"
							:disabled="formDisabled"
						/>
						<!-- 文本 -->
						<a-textarea
							v-else
							v-model:value="form.configValue"
							:rows="10"
							:disabled="formDisabled"
						/>
                    </a-form-item>
                </a-col>
        		<a-divider />
				<!-- 其他配置 -->
			    <a-collapse
					ghost
					:bordered="false"
					expand-icon-position="end"
					style="width: 100%;"
			    >
			      	<a-collapse-panel key="advanced">
				        <template #header>
				          	<span class="advanced-title"><SettingOutlined /> 其他配置</span>
				        </template>
						<a-row :gutter="16">
							<a-col :span="24">
			                    <a-form-item name="memo" label="备注">
									<a-textarea
										v-model:value="form.memo"
										:rows="4"
										:disabled="formDisabled"
									/>
			                    </a-form-item>
			                </a-col>
						</a-row>
					</a-collapse-panel>
				</a-collapse>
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

// 接口
import { get, update, add } from '@/api/backend/_ls/systemManage/config'
import { upload } from '@/api/backend/_ls/common'

// 组件
import LSUpload from '@/components/_ls/common/LSUpload.vue'
import LSUploadImage from '@/components/_ls/common/LSUploadImage.vue'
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

// 配置值list
const configValueList = ref([])

// 表单验证规则
const rules = computed(() => {
    const baseRules = {
		configKey: [
            { required: true, message: '此项为必填项', trigger: 'change' },
            { max: 50, message: '长度不能超过 50 个字符', trigger: 'change' },
        ],
        configDesc: [
            { max: 300, message: '长度不能超过 300 个字符', trigger: 'change' },
        ],
        configType: [
            { required: true, message: '此项为必填项', trigger: 'change' },
        ],
        accessLevel: [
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
            configType: '1',
            accessLevel: '1',
        }
    }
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
	configValue2List()
    loading.value = false
}

// 配置类型变化
const handleTypeChange = () => {
	configValue2List()
}

// 配置值转list
const configValue2List = () => {
	if (form.value.configType === '3') {
		configValueList.value = JSON.parse(form.value.configValue) || []
	}
}

// list转配置值
const list2ConfigValue = () => {
	if (form.value.configType === '3') {
		form.value.configValue = JSON.stringify(configValueList.value) || null
	}
}

// ========== 文件 ==========
// 上传文件
const handleUpload = async (options) => {
	const { file, onSuccess, onError, onProgress } = options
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
	list2ConfigValue()

    if (type === 'add') {
        const resp = await add(form.value)
        if (!resp.success) {
            message.error(resp.msg)
            return
        }
    } else {
        const resp = await update(form.value)
        if (!resp.success) {
            message.error(resp.msg)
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
