<template>
	<div class="home-header">
		<a-page-header :title="greetingText + '，' + userInfo.name">
			<template #subTitle>
				<a-typography-text
					type="secondary"
					style="margin-left: 20px"
				>
					所属部门：{{ userInfo.dept }}
				</a-typography-text>
			</template>
			<template #extra>
				<a-typography-text type="secondary">{{ dayInfo }}</a-typography-text>
			</template>
			<a-row class="content">
				<p class="last-login-info"><AlertOutlined />上次登录时间：{{ userInfo.loginTime }} | IP：{{ userInfo.loginIp }}</p>
			</a-row>
		</a-page-header>
	</div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBackendStore } from '@/store/_ls/store'

// 问候语
const greetingText = computed(() => {
	const hour = new Date().getHours()
	if (hour < 6) return '凌晨好'
	if (hour < 9) return '早上好'
	if (hour < 12) return '上午好'
	if (hour < 14) return '中午好'
	if (hour < 18) return '下午好'
	return '晚上好'
})

// 日期信息
const dayInfo = computed(() => {
	// 创建Date对象
	const date = new Date();
	// 获取年份
	const year = date.getFullYear(); // 返回四位数年份，例如2026
	// 获取月份（注意：0表示1月，所以需要加1）
	const month = date.getMonth() + 1; // 返回1-12
	// 获取日期
	const day = date.getDate(); // 返回1-31
	// 获取星期几（0-6，0表示星期日）
	const weekDayNumber = date.getDay();
	// 将数字映射为中文星期
	const weekDays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
	const weekDay = weekDays[weekDayNumber];

	return `${year}-${month}-${day} 星期${weekDay}`;
})

// 用户信息
const userInfo = ref({})
const backendStore = useBackendStore()

onMounted(async () => {
	// 获取用户信息
	const user = await backendStore.getUserInfo()
	userInfo.value = user.data
})
</script>

<style scoped>
/* 顶部 */
.home-header {
	background: #fff;
	border-radius: 8px;
}

.home-header .last-login-info {
  font-size: 13px;
  color: #333;
  overflow-wrap: break-word;
  padding: 0;
  margin: 1px 0 0 0;
}
</style>
