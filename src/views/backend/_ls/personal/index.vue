<template>
	<div class="profile-page">
		<a-row :gutter="16">
			<!-- 左侧用户信息 -->
			<a-col :xs="24" :lg="7" :xl="6">
				<a-card :bordered="false" class="profile-card">
					<div class="user-info">
						<LSUploadImage
							@upload="handleAvatarUpload"
							v-model:src="userInfo.avatar"
							:maxSize="1024 * 2"
							cropper
						    :aspectRatio="1"
						    round
						>
							<div class="avatar-wrapper">
								<a-avatar :size="100" :src="userInfo.avatar">{{ initialUserInfo.name?.charAt(0) }}</a-avatar>
								<div class="avatar-mask">
									<camera-outlined />
									<span>修改头像</span>
								</div>
							</div>
						</LSUploadImage>
						<div class="user-name">{{ initialUserInfo.name }}</div>
						<div class="user-account">{{ initialUserInfo.account }}</div>
						<div class="user-role">
							<a-tag v-for="item in initialUserInfo?.roleList" color="blue">{{ item.roleName }}</a-tag>
						</div>
					</div>
					<a-divider />
					<div class="user-detail">
						<div class="detail-item">
							<span>手机号码</span>
							<span>{{ initialUserInfo.phone || '未绑定' }}</span>
						</div>
						<div class="detail-item">
							<span>电子邮箱</span>
							<span>{{ initialUserInfo.email || '未绑定' }}</span>
						</div>
						<div class="detail-item">
							<span>注册时间</span>
							<span> - </span>
						</div>
					</div>
				</a-card>
			</a-col>
			<!-- 右侧功能区域 -->
			<a-col :xs="24" :lg="17" :xl="18">
				<a-card :bordered="false" class="content-card">
					<a-tabs v-model:activeKey="activeKey">
						<!-- 基本资料 -->
						<a-tab-pane key="profile" tab="基本资料">
							<div class="tab-content">
								<div class="section-title">基本信息</div>
								<a-form
									ref="formRef"
									:model="userInfo"
									:rules="rules"
									:label-col="{ span: 4 }"
									:wrapper-col="{ span: 14 }"
								>
									<a-form-item label="账号">
										<a-input v-model:value="userInfo.account" disabled />
									</a-form-item>
									<a-form-item label="昵称" name="name">
										<a-input
											v-model:value="userInfo.name"
											placeholder="请输入昵称"
										/>
									</a-form-item>
									<a-form-item label="个人简介">
										<a-textarea
											v-model:value="userInfo.personalSignature"
											placeholder="请输入个人简介"
											:rows="4"
											:maxlength="200"
											show-count
										/>
									</a-form-item>
									<a-form-item label="出生日期">
										<a-date-picker
											v-model:value="userInfo.birthday"
											format="YYYY月MM日DD"
											valueFormat="YYYY-MM-DD"
											style="width: 100%"
											placeholder="请选择出生日期"
										/>
								    </a-form-item>
									<a-form-item label="性别">
										<a-radio-group v-model:value="userInfo.sex">
											<a-radio value="1">男</a-radio>
											<a-radio value="2">女</a-radio>
											<a-radio value="3">未知</a-radio>
										</a-radio-group>
									</a-form-item>
									<a-form-item :wrapper-col="{ offset: 4, span: 14 }">
										<a-space>
											<a-button
												type="primary"
												:loading="saving"
												@click="saveProfile"
											>保存修改</a-button>
											<a-button @click="resetProfile">重置</a-button>
										</a-space>
									</a-form-item>
								</a-form>
							</div>
						</a-tab-pane>
						<!-- 账号安全 -->
						<a-tab-pane key="security" tab="账号安全">
							<div class="tab-content">
								<div class="section-title">账号安全</div>
								<div class="security-item">
									<div class="security-icon"><lock-outlined /></div>
									<div class="security-info">
										<div class="security-name">登录密码</div>
										<div class="security-desc">定期修改密码可以提高账号安全性</div>
									</div>
									<a-button @click="passwordVisible = true">修改密码</a-button>
								</div>
								<a-divider />
								<div class="security-item">
									<div class="security-icon"><mobile-outlined /></div>
									<div class="security-info">
										<div class="security-name">手机号码</div>
										<div class="security-desc">{{ userInfo.phone || '暂未绑定手机号码'}}</div>
									</div>
									<a-button @click="() => {}" disabled>{{ userInfo.phone ? '修改' : '绑定' }}</a-button>
								</div>
								<a-divider />
								<div class="security-item">
									<div class="security-icon"><mail-outlined /></div>
									<div class="security-info">
										<div class="security-name">电子邮箱</div>
										<div class="security-desc">{{ userInfo.email ||'暂未绑定电子邮箱' }}</div>
									</div>
									<a-button @click="() => {}" disabled>{{ userInfo.email ? '修改' : '绑定' }}</a-button>
								</div>
							</div>
						</a-tab-pane>
					</a-tabs>
				</a-card>
			</a-col>
		</a-row>
		<PasswordModal v-model:visible="passwordVisible" />
	</div>
</template>

<script setup>
import { onMounted, ref, inject } from 'vue'
import { message } from 'ant-design-vue'
import {
	CameraOutlined,
	LockOutlined,
	MobileOutlined,
	MailOutlined,
} from '@ant-design/icons-vue'

// 接口
import { getLoginInfo } from '@/api/backend/_ls/auth'
import { updatePersonal, updateAvatar } from '@/api/backend/_ls/systemManage/user'
import { upload } from '@/api/backend/_ls/common'

// 组件
import PasswordModal from './components/PasswordModal.vue'
import LSUploadImage from '@/components/_ls/common/LSUploadImage.vue'

// 当前激活的标签
const activeKey = ref('profile')

// 表单引用
const formRef = ref()

// 加载状态
const saving = ref(false)
const passwordVisible = ref(false)

// 个人资料
const userInfo = ref({})

// 保存初始数据，用于重置
let initialUserInfo = ref({})

// 刷新用户信息
const refreshUserInfo = inject('ls.index.refreshUserInfo')

// 表单校验
const rules = {
	name: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
}

onMounted(async () => {
	await loadData()
})

// 加载数据
const loadData = async () => {
	const resp = await getLoginInfo()

	if (!resp.success) {
		message.error(resp.msg)
	}

	userInfo.value = resp.data
	initialUserInfo.value = { ...resp.data }
}

// 头像上传
const handleAvatarUpload = async (options) => {
	const { file, onProgress, onSuccess, onError } = options
	const resp = await upload({
		isOldName: false,
		file: file,
	})

	if (resp.success) {
		onSuccess(resp.data)

		// 调用接口修改头像
		const updateAvatarResp = await updateAvatar({ avatar: resp.data })

		if (updateAvatarResp.success) {
			initialUserInfo.value.avatar = resp.data
			refreshUserInfo()
			message.success('修改成功')
		} else {
			userInfo.value = initialUserInfo.value.avatar
			message.error(updateAvatarResp.msg)
		}
	} else {
		onError(new Error(resp.msg))
	}
}

// 保存个人资料
const saveProfile = async () => {
	try {
		await formRef.value.validate()
		saving.value = true
		const resp = await updatePersonal({
			name: userInfo.value.name,
			personalSignature: userInfo.value.personalSignature,
			birthday: userInfo.value.birthday,
			sex: userInfo.value.sex,
		})

		if (!resp.success) {
			message.error(resp.msg)
			return
		}

		loadData()
		refreshUserInfo()
		message.success('保存成功')
	} catch (error) {
		if (error?.errorFields) return
		message.error('保存失败')
	} finally {
		saving.value = false
	}
}

// 重置个人资料
const resetProfile = () => {
	userInfo.value = { ...initialUserInfo.value }
	formRef.value?.clearValidate()
}
</script>

<style scoped>
.profile-page {
  min-height: 100%;
  padding: 16px;
  background: var(--ls-page-bg, #f5f7fa);
}

.profile-card,
.content-card {
  border-radius: 6px;
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0 10px;
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-wrapper:hover .avatar-mask {
  opacity: 1;
}

.avatar-mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #fff;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.2s;
}

.user-name {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 600;
}

.user-account {
  margin: 6px 0 12px;
  font-size: 13px;
  color: #999;
}

.user-role {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	justify-content: center;
	gap: 5px;
	box-sizing: border-box;
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.detail-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.detail-item span:first-child {
  color: #999;
  flex-shrink: 0;
}

.detail-item span:last-child {
  text-align: right;
  word-break: break-all;
}

.tab-content {
  padding: 12px 8px;
}

.section-title {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
}

.security-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
}

.security-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #f0f5ff;
  color: #1677ff;
  font-size: 20px;
}

.security-info {
  flex: 1;
  min-width: 0;
}

.security-name {
  margin-bottom: 6px;
  font-weight: 500;
}

.security-desc {
  color: #999;
  font-size: 12px;
  word-break: break-all;
}

@media (max-width: 768px) {
  .profile-page {
    padding: 10px;
  }

  .tab-content {
    padding: 8px 0;
  }

  .security-item {
    gap: 10px;
  }
}
</style>
