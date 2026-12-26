<template>
	<a-modal
		v-model:open="visible"
		title="修改登录密码"
		:confirmLoading="loading"
		@ok="handleSave"
		@cancel="handleReset"
		destroy-on-close
	>
		<a-form
			ref="formRef"
			:model="form"
			:rules="rules"
			layout="vertical"
		>
			<a-form-item label="原密码" name="oldPassword">
				<a-input-password
					v-model:value="form.oldPassword"
					placeholder="请输入原密码"
				/>
			</a-form-item>
			<a-form-item label="新密码" name="password">
				<a-input-password
					v-model:value="form.password"
					placeholder="请输入新密码"
				/>
			</a-form-item>
			<a-form-item label="确认新密码" name="confirmPassword">
				<a-input-password
					v-model:value="form.confirmPassword"
					placeholder="请再次输入新密码"
				/>
			</a-form-item>
		</a-form>
	</a-modal>
</template>

<script setup>
import { ref, reactive, defineModel } from 'vue'
import router from '@/router'

// 接口
import { updatePassword } from '@/api/backend/_ls/systemManage/user'
import { message } from 'ant-design-vue'

const formRef = ref()

const loading = ref(false)
const visible = defineModel('visible')

// 修改密码表单
const form = reactive({
	oldPassword: '',
	password: '',
})

const validateConfirmPassword = async (_rule, value) => {
	if (value !== form.password) {
		throw new Error('两次输入的密码不一致')
	}
}

const rules = {
	oldPassword: [{ required: true, message: '请输入原密码' }],
	password: [
		{ required: true, message: '请输入新密码' },
		{ min: 6, message: '密码长度不能少于 6 位' },
		{
			validator: async (_rule, value) => {
				if (value && value === form.oldPassword) {
					throw new Error('新密码不能与原密码相同')
				}
			},
		},
	],
	confirmPassword: [
		{ required: true, message: '请确认新密码' },
		{ validator: validateConfirmPassword },
	],
}

// 提交修改密码
const handleSave = async () => {
	try {
		await formRef.value.validate()
		loading.value = true

		const resp = await updatePassword({
			oldPassword: form.oldPassword,
			password: form.password,
		})

		if (!resp.success) {
			message.error(resp.msg)
			loading.value = false
			return
		}

		message.success('修改成功')
		visible.value = false
		handleReset()
		router.push({
	        path: '/backend/login',
	    })
	} catch (error) {
		if (error?.errorFields) return
		message.error('密码修改失败')
	} finally {
		loading.value = false
	}
}

// 重置密码表单
const handleReset = () => {
	Object.assign(form, {
		oldPassword: '',
		password: '',
		confirmPassword: '',
	})
	formRef.value?.clearValidate()
}
</script>
