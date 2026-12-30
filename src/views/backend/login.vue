<template>
  	<div class="login-container">
  	  	<div class="login-card">
			<div class="logo">
				<img :src="configMap['ls-backendLogo']" alt="logo" style="height: 32px"/>
	  	  	  	<h2 class="title">{{ configMap['ls-backendName'] }}</h2>
			</div>
  	  	  	<a-form
  	  	  	  	:model="form"
  	  	  	  	:rules="rules"
  	  	  	  	ref="formRef"
  	  	  	  	layout="vertical"
  	  	  	>
  	  	  	 	<a-form-item label="账号" name="account">
  	    		<a-input v-model:value="form.account" placeholder="请输入账号"/>
  	  	  	 	</a-form-item>
  	  	  	 	<a-form-item label="密码" name="password">
  	  	  	 	  	<a-input-password v-model:value="form.password" placeholder="请输入密码"/>
  	  	  	 	</a-form-item>
  	  	  	 	<a-form-item v-if="configMap['ls-enableBackendLoginValid'] === '1'" label="验证码" name="captcha">
  	  	  	 	  	<div class="captcha-row">
  	  	  	 	  	  	<a-input v-model:value="form.captcha" placeholder="请输入验证码"/>
  	  	  	 	  	  	<img :src="captchaUrl" class="captcha-img" @click="refreshCaptcha"/>
  	  	  	 	  	</div>
  	  	  	 	</a-form-item>
				<a-form-item>
					<a-checkbox v-model:checked="rememberPassword">记住我</a-checkbox>
					<a-checkbox v-model:checked="isSaveLoginStatus">保持登录状态</a-checkbox>
				</a-form-item>
  	  	  	 	<a-form-item>
  	  	  	 	  	<a-button type="primary" block @click="handleLogin" :loading="loading">登录</a-button>
  	  	  	 	</a-form-item>
  	  	  	</a-form>
  	  	</div>
  	</div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import router, { initRouter } from '@/router'

// 工具类
import { StringUtils } from '@/utils/_ls/index'
import { aesEncryptCBC, aesDecryptCBC, rsaEncrypt } from '@/utils/_ls/crypto'

// 常量
import { LOCAL_STORAGE_KEY } from '@/constants/storage'

// 接口
import { login } from '@/api/backend/_ls/auth'
import { getConfigMap } from '@/api/backend/_ls/systemManage/config'
import { getValidateCode } from '@/api/backend/_ls/auth'

const formRef = ref()

const form = ref({
	account: '',
	password: '',
	captcha: '',
})

const loading = ref(false)

// 验证码 url
const captchaUrl = ref('')

// 记住密码
const rememberPassword = ref(false)

// 保持登录状态
const isSaveLoginStatus = ref(true)

// 配置
const configMap = ref({})

const rules = {
	account: [{ required: true, message: '请输入账号' }],
	password: [{ required: true, message: '请输入密码' }],
	captcha: [{ required: true, message: '请输入验证码' }]
}

// 初始化
onMounted(async () => {
	// 获取配置Map
	const resp = await getConfigMap([
			'ls-enableBackendLoginValid',
			'ls-backendName',
			'ls-backendLogo',
		])

	if (resp.success) {
		configMap.value = resp.data

		// 切换浏览器logo
		const link = document.querySelector("link[rel*='icon']")
	    link.href = configMap.value['ls-backendLogo']
	} else {
		message.error(resp.msg)
	}

	if (configMap.value['ls-enableBackendLoginValid'] === '1') {
		refreshCaptcha()
	}

	const userInfoStorage = localStorage.getItem(LOCAL_STORAGE_KEY.LS_BACKEND_LOGIN_USER_INFO)

	if (StringUtils.isNotEmpty(userInfoStorage)) {
		const userInfo = JSON.parse(userInfoStorage)

		if (userInfo.remember) {
			rememberPassword.value = true
			form.value.account = await aesDecryptCBC(userInfo.account) || ''
			form.value.password = await aesDecryptCBC(userInfo.password) || ''
		}
	}
})

const refreshCaptcha = async () => {
  	const resp = await getValidateCode()
	if (resp.success) {
		captchaUrl.value = `data:image/png;base64,${resp.data.img}`
		form.value.validateParam = resp.data.validateParam
	}
}

const handleLogin = () => {
  	formRef.value
  	  	.validate()
  	  	.then(async () => {
			loading.value = true
			// 记住我
			if (rememberPassword.value) {
                localStorage.setItem(LOCAL_STORAGE_KEY.LS_BACKEND_LOGIN_USER_INFO, JSON.stringify({
					account: await aesEncryptCBC(form.value.account),
					password: await aesEncryptCBC(form.value.password),
					remember: true
				}))
            } else {
                localStorage.removeItem(LOCAL_STORAGE_KEY.LS_BACKEND_LOGIN_USER_INFO)
            }

  	  	  	const resp = await login({
				...form.value,
				password: await rsaEncrypt(form.value.password),
				isSaveLoginStatus: isSaveLoginStatus.value,
			})

			if (resp.success) {
				// 重置动态路由
				await initRouter()

				// 上一个路由信息
				const lastRoute = router.options.history.state.back
				if (
					lastRoute &&
					lastRoute.startsWith('/backend') &&
					lastRoute !== '/backend/login'
				) {
					router.push(lastRoute)
				} else {
					router.push('/backend')
				}
			} else {
				message.error(resp.msg)
				refreshCaptcha()
				form.value.captcha = ''
			}
			loading.value = false
  	  	})
  	  	.catch(() => {
  	  	  	// console.error('登录表单校验失败 => ', form.value)
  	  	})
}
</script>

<style scoped>
.login-container {
  	height: 100vh;
  	display: flex;
  	justify-content: center;
  	align-items: center;
  	background: #f5f7fa;
  	background-image: url('/public/img/system/background001.png');
  	background-size: 100% 100%;
}

.login-card {
  	width: 360px;
  	padding: 32px 24px;
  	background: #fff;
  	border-radius: 12px;
  	box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.title {
	margin-left: 10px;
  	margin-bottom: 24px;
  	font-weight: 500;
}

.captcha-row {
	display: flex;
	gap: 8px;
}

.captcha-img {
 	width: 100px;
 	height: 40px;
 	cursor: pointer;
 	border-radius: 4px;
 	border: 1px solid #eee;
}

@media (max-width: 576px) {
	.login-container {
		height: 100dvh;
		min-height: 100dvh;
		padding: 16px;
		box-sizing: border-box;
		background-size: cover;
		background-position: center;
	}

	.login-card {
		width: min(360px, 100%);
		padding: 26px 20px;
		box-sizing: border-box;
	}

	.logo {
		height: auto;
		min-height: 48px;
		flex-wrap: wrap;
		gap: 8px;
	}

	.title {
		margin: 0 0 20px;
		font-size: 20px;
		line-height: 1.5;
		text-align: center;
		overflow-wrap: anywhere;
	}

	.captcha-row {
		align-items: center;
	}

	.captcha-img {
		width: 96px;
		flex-shrink: 0;
	}
}

@media (max-width: 360px) {
	.login-container {
		padding: 12px;
	}

	.login-card {
		padding: 22px 16px;
	}
}

@media (max-height: 620px) {
	.login-container {
		height: auto;
		min-height: 100dvh;
		align-items: flex-start;
		padding-top: 16px;
		padding-bottom: max(16px, env(safe-area-inset-bottom));
		box-sizing: border-box;
	}
}
</style>
