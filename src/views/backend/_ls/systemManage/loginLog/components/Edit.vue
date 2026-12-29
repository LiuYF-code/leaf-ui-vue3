<template>
    <AntdModel
        v-model:open="open"
        :title="`查看登录日志`"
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
                    <a-form-item name="userId" label="用户ID">
                        <a-input
                            v-model:value="form.userId"
							readonly
                        />
                    </a-form-item>
                </a-col>
				<a-col :span="12">
                    <a-form-item name="userName" label="用户名称">
                        <a-input
                            v-model:value="form.userName"
                            readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="account" label="账号">
                        <a-input
                            v-model:value="form.account"
                            readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="loginTime" label="登录时间">
                        <a-date-picker
                            v-model:value="form.loginTime"
                            readonly
                            format="YYYY年MM月DD日 HH:mm:ss"
                            value-format="YYYY-MM-DD HH:mm:ss"
                            :show-time="{ format: 'HH:mm:ss' }"
                            style="width: 100%"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="loginIp" label="登录IP">
                        <a-input
                            v-model:value="form.loginIp"
                            readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="loginIpRegion" label="登录IP地区">
                        <a-input
                            v-model:value="form.loginIpRegion"
                            readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="userAgent" label="user-agent">
                        <a-textarea
                            v-model:value="form.userAgent"
							:row="5"
                            readonly
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="12">
                    <a-form-item name="result" label="结果">
                        <a-tag v-if="form.result === '1'" color="green">成功</a-tag>
						<a-tag v-if="form.result === '2'" color="red">成功</a-tag>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item name="memo" label="备注">
                        <a-textarea
                            v-model:value="form.memo"
							:row="5"
                            readonly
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
import { ref } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import { message } from 'ant-design-vue'

// 接口
import { get, update, add } from '@/api/backend/_ls/systemManage/loginLog'

const props = defineProps({
    id: {
        type: [String, Number],
        default: ''
    }
})

// 打开对话框
const open = defineModel('open')

// 加载
const loading = ref(false)

// 表单数据
const form = ref({})
const formRef = ref(null)

// 初始化
const init = async() => {
    form.value = {}
    await loadData()
}

// 加载数据
const loadData = async () => {
    loading.value = true
    const resp = await get(props.id)

    if (!resp.success) {
        message.error(resp.msg)
        loading.value = false
        return
    }

    form.value = resp.data || {}
	loading.value = false
}

// 返回
const handleBack = () => {
    open.value = false
}
</script>

<style scoped>
</style>
