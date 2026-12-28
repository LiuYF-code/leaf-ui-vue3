<template>
	<section class="home-author">
		<div class="author-main">
			<div class="author-avatar">Liu</div>

			<div class="author-info">
				<div class="author-heading">
					<span class="author-name">LiuYF</span>
					<span class="author-role">作者</span>
				</div>
				<div class="author-desc">
					Leaf System 后台管理系统作者，欢迎通过 GitHub 交流与反馈。
				</div>
			</div>

			<a
				class="author-github"
				href="https://github.com/LiuYF-code"
				target="_blank"
				rel="noopener noreferrer"
				title="访问 LiuYF 的 GitHub 主页"
			>
				<GithubOutlined />
				<span>GitHub</span>
			</a>
		</div>

		<div class="tech-selection">
			<div class="tech-selection-title">技术选型</div>

			<div class="tech-row">
				<span class="tech-label backend">后端</span>
				<div class="tech-list">
					<span v-for="item in backendTech" :key="item" class="tech-item">{{ item }}</span>
				</div>
			</div>

			<div class="tech-row">
				<span class="tech-label frontend">前端</span>
				<div class="tech-list">
					<span v-for="item in frontendTech" :key="item" class="tech-item">{{ item }}</span>
				</div>
			</div>

			<div class="feature-list">
				<span v-for="item in coreFeatures" :key="item" class="feature-item">{{ item }}</span>
			</div>
		</div>
	</section>
</template>

<script setup>
const backendTech = [
	'Java',
	'Spring Boot 3',
	'Spring MVC / AOP',
	'MyBatis-Plus',
	'MySQL',
	'Redis',
	'Redisson',
	'Quartz',
	'Maven',
]

const frontendTech = [
	'Vue 3',
	'Vite',
	'Pinia',
	'Vue Router',
	'Ant Design Vue',
	'Axios',
	'ECharts',
	'vue-i18n',
]

const coreFeatures = [
	'RBAC 权限控制',
	'Redis 缓存与会话',
	'分布式锁',
	'定时调度',
	'代码生成',
	'前后端分离',
]
</script>

<style scoped>
.home-author {
	margin-top: 10px;
	background: #fff;
	border-radius: 8px;
	overflow: hidden;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.author-main {
	min-height: 100px;
	padding: 18px 24px;
	display: flex;
	align-items: center;
	gap: 16px;
	box-sizing: border-box;
}

.author-avatar {
	width: 54px;
	height: 54px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background: linear-gradient(135deg, #1677ff, #69b1ff);
	color: #fff;
	font-size: 18px;
	font-weight: 700;
	letter-spacing: 1px;
	box-shadow: 0 4px 12px rgba(22, 119, 255, 0.22);
}

.author-info {
	flex: 1;
	min-width: 0;
}

.author-heading {
	display: flex;
	align-items: center;
	gap: 8px;
}

.author-name {
	color: #262626;
	font-size: 17px;
	font-weight: 600;
}

.author-role {
	padding: 1px 8px;
	border-radius: 10px;
	background: #e6f4ff;
	color: #1677ff;
	font-size: 12px;
	line-height: 20px;
}

.author-desc {
	margin-top: 6px;
	color: #8c8c8c;
	font-size: 13px;
	line-height: 1.6;
}

.author-github {
	height: 36px;
	padding: 0 16px;
	flex-shrink: 0;
	display: inline-flex;
	align-items: center;
	gap: 7px;
	border: 1px solid #d9d9d9;
	border-radius: 18px;
	background: #fff;
	color: #262626;
	font-size: 13px;
	text-decoration: none;
	transition: all 0.2s;
}

.author-github:hover {
	border-color: #1677ff;
	color: #1677ff;
	background: #f0f7ff;
}

.tech-selection {
	padding: 18px 24px 22px;
	border-top: 1px solid #f0f0f0;
	background: linear-gradient(180deg, #fafcff 0%, #fff 100%);
}

.tech-selection-title {
	margin-bottom: 14px;
	color: #262626;
	font-size: 15px;
	font-weight: 600;
}

.tech-row {
	display: flex;
	align-items: flex-start;
	gap: 12px;
	margin-top: 10px;
}

.tech-label {
	width: 48px;
	height: 26px;
	flex-shrink: 0;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	border-radius: 5px;
	font-size: 12px;
	font-weight: 600;
}

.tech-label.backend {
	background: #e6f4ff;
	color: #1677ff;
}

.tech-label.frontend {
	background: #f6ffed;
	color: #389e0d;
}

.tech-list {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}

.tech-item {
	padding: 2px 10px;
	border: 1px solid #e8e8e8;
	border-radius: 5px;
	background: #fff;
	color: #595959;
	font-size: 12px;
	line-height: 20px;
}

.feature-list {
	margin-top: 16px;
	padding-top: 14px;
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	border-top: 1px dashed #e8e8e8;
}

.feature-item {
	position: relative;
	padding: 4px 11px 4px 22px;
	border-radius: 14px;
	background: #f0f5ff;
	color: #2f54eb;
	font-size: 12px;
	line-height: 20px;
}

.feature-item::before {
	content: '';
	position: absolute;
	top: 50%;
	left: 10px;
	width: 5px;
	height: 5px;
	border-radius: 50%;
	background: #597ef7;
	transform: translateY(-50%);
}

@media (max-width: 576px) {
	.author-main {
		padding: 16px;
		flex-wrap: wrap;
	}

	.author-github {
		width: 100%;
		justify-content: center;
	}

	.tech-selection {
		padding: 16px;
	}

	.tech-row {
		flex-direction: column;
		gap: 7px;
	}
}
</style>
