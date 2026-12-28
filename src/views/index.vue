<template>
	<div class="welcome-page">
		<!-- 背景装饰 -->
		<div class="background-grid" aria-hidden="true"></div>
		<div class="orb orb-blue" aria-hidden="true"></div>
		<div class="orb orb-cyan" aria-hidden="true"></div>
		<div class="orb orb-purple" aria-hidden="true"></div>

		<header class="welcome-header">
			<div class="brand">
				<div class="brand-mark" aria-hidden="true">LS</div>
				<div>
					<div class="brand-name">Leaf System</div>
				</div>
			</div>

			<a
				class="github-link"
				href="https://github.com/LiuYF-code"
				target="_blank"
				rel="noopener noreferrer"
			>
				<GithubOutlined />
				<span>LiuYF-code</span>
			</a>
		</header>

		<main class="welcome-main">
			<section class="hero-section">
				<div class="eyebrow">
					<span class="status-dot"></span>
					Spring Boot 3 + Vue 3
				</div>

				<h1 class="hero-title">
					让后台管理
					<span>更简单、更高效</span>
				</h1>

				<p class="hero-description">
					Leaf System 是一套现代化的前后端分离中后台解决方案，集成权限管理、多布局主题、页面缓存、代码生成与丰富的通用业务组件。
				</p>

				<div class="hero-actions">
					<button type="button" class="primary-action" @click="enterBackend">
						<span>进入后台</span>
						<ArrowRightOutlined />
					</button>
					<a
						class="secondary-action"
						href="https://github.com/LiuYF-code"
						target="_blank"
						rel="noopener noreferrer"
					>
						<GithubOutlined />
						<span>查看 GitHub</span>
					</a>
				</div>

				<div class="stats-row">
					<div v-for="item in stats" :key="item.label" class="stat-item">
						<div class="stat-value">{{ item.value }}</div>
						<div class="stat-label">{{ item.label }}</div>
					</div>
				</div>

				<div class="feature-list">
					<div v-for="item in features" :key="item.title" class="feature-item">
						<div class="feature-icon">
							<component :is="item.icon" />
						</div>
						<div>
							<div class="feature-title">{{ item.title }}</div>
							<div class="feature-desc">{{ item.description }}</div>
						</div>
					</div>
				</div>
			</section>

			<section class="access-card">
				<div class="card-border-glow" aria-hidden="true"></div>

				<div class="access-content">
					<div class="access-icon">
						<LoginOutlined />
					</div>
					<div class="access-eyebrow">WELCOME BACK</div>
					<h2>准备好开始了吗？</h2>
					<p class="access-description">
						登录管理后台，在一个统一、清晰且高效的工作空间中处理日常工作。
					</p>

					<ul class="benefit-list">
						<li v-for="item in benefits" :key="item">
							<CheckCircleFilled />
							<span>{{ item }}</span>
						</li>
					</ul>

					<button type="button" class="card-action" @click="enterBackend">
						<span>立即进入后台</span>
						<ArrowRightOutlined />
					</button>

					<div class="security-tip">
						<LockOutlined />
						<span>通过账号权限安全访问管理端</span>
					</div>
				</div>
			</section>
		</main>

		<footer class="welcome-footer">
			<span>Leaf System · 现代化中后台管理系统</span>
			<span>Designed &amp; Developed by LiuYF</span>
		</footer>
	</div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const stats = [
	{ value: '3', label: '种菜单布局' },
	{ value: '12', label: '个公共组件' },
	{ value: '多页签', label: '页面缓存支持' },
]

const features = [
	{
		icon: 'SafetyCertificateOutlined',
		title: '安全可控',
		description: 'RBAC 权限模型与细粒度按钮权限',
	},
	{
		icon: 'AppstoreOutlined',
		title: '灵活布局',
		description: '默认、顶部、分组三种菜单模式',
	},
	{
		icon: 'ThunderboltOutlined',
		title: '高效开发',
		description: '代码生成与可复用业务组件',
	},
]

const benefits = [
	'统一的数据看板与消息中心',
	'多页签与页面缓存协同工作',
	'独立主题配置，适配不同使用习惯',
]

const enterBackend = () => {
	router.push({ path: '/backend/index' })
}
</script>

<style scoped>
.welcome-page {
	position: relative;
	min-height: 100vh;
	padding: 0 56px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-sizing: border-box;
	background:
		radial-gradient(circle at 12% 18%, rgba(37, 99, 235, 0.16), transparent 28%),
		radial-gradient(circle at 88% 78%, rgba(6, 182, 212, 0.12), transparent 26%),
		#07111f;
	color: #e5edf9;
	isolation: isolate;
}

.background-grid {
	position: absolute;
	inset: 0;
	z-index: -3;
	background-image:
		linear-gradient(rgba(148, 163, 184, 0.055) 1px, transparent 1px),
		linear-gradient(90deg, rgba(148, 163, 184, 0.055) 1px, transparent 1px);
	background-size: 48px 48px;
	mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.8), transparent 88%);
}

.orb {
	position: absolute;
	z-index: -2;
	border-radius: 50%;
	filter: blur(12px);
	pointer-events: none;
	animation: orb-float 14s ease-in-out infinite alternate;
}

.orb-blue {
	top: -180px;
	left: 30%;
	width: 420px;
	height: 420px;
	background: radial-gradient(circle, rgba(37, 99, 235, 0.24), transparent 68%);
}

.orb-cyan {
	top: 42%;
	right: -130px;
	width: 360px;
	height: 360px;
	background: radial-gradient(circle, rgba(6, 182, 212, 0.18), transparent 68%);
	animation-delay: -5s;
}

.orb-purple {
	bottom: -210px;
	left: 8%;
	width: 430px;
	height: 430px;
	background: radial-gradient(circle, rgba(124, 58, 237, 0.16), transparent 68%);
	animation-delay: -9s;
}

.welcome-header {
	position: relative;
	z-index: 2;
	width: 100%;
	max-width: 1320px;
	height: 88px;
	margin: 0 auto;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.brand {
	display: flex;
	align-items: center;
	gap: 12px;
}

.brand-mark {
	position: relative;
	width: 40px;
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	border: 1px solid rgba(255, 255, 255, 0.26);
	border-radius: 12px;
	background: linear-gradient(135deg, #3b82f6, #06b6d4);
	color: #fff;
	font-size: 20px;
	font-weight: 800;
	box-shadow: 0 8px 28px rgba(37, 99, 235, 0.35);
}

.brand-mark::after {
	content: '';
	position: absolute;
	top: -18px;
	left: -24px;
	width: 22px;
	height: 80px;
	background: rgba(255, 255, 255, 0.24);
	transform: rotate(32deg);
	animation: logo-shine 5s ease-in-out infinite;
}

.brand-name {
	color: #fff;
	font-size: 17px;
	font-weight: 700;
	letter-spacing: 0.3px;
}

.github-link {
	height: 38px;
	padding: 0 15px;
	display: inline-flex;
	align-items: center;
	gap: 8px;
	border: 1px solid rgba(148, 163, 184, 0.2);
	border-radius: 20px;
	background: rgba(15, 23, 42, 0.44);
	color: #b8c4d8;
	font-size: 13px;
	text-decoration: none;
	backdrop-filter: blur(12px);
	transition: all 0.25s ease;
}

.github-link:hover {
	border-color: rgba(96, 165, 250, 0.65);
	background: rgba(30, 64, 175, 0.2);
	color: #fff;
	transform: translateY(-1px);
}

.welcome-main {
	position: relative;
	z-index: 1;
	width: 100%;
	max-width: 1320px;
	flex: 1;
	margin: 0 auto;
	display: grid;
	grid-template-columns: minmax(0, 1.12fr) minmax(360px, 0.72fr);
	align-items: center;
	gap: clamp(50px, 8vw, 120px);
	padding: 42px 0 54px;
	box-sizing: border-box;
}

.hero-section {
	max-width: 720px;
	animation: reveal-up 0.75s ease both;
}

.eyebrow {
	width: fit-content;
	padding: 6px 12px;
	display: flex;
	align-items: center;
	gap: 8px;
	border: 1px solid rgba(96, 165, 250, 0.25);
	border-radius: 18px;
	background: rgba(30, 64, 175, 0.15);
	color: #93c5fd;
	font-size: 12px;
	letter-spacing: 0.7px;
}

.status-dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: #38bdf8;
	box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.12);
	animation: status-pulse 2s ease-in-out infinite;
}

.hero-title {
	margin: 25px 0 0;
	color: #fff;
	font-size: clamp(42px, 5.3vw, 74px);
	font-weight: 750;
	line-height: 1.13;
	letter-spacing: -2px;
}

.hero-title span {
	display: block;
	background: linear-gradient(100deg, #60a5fa 0%, #22d3ee 55%, #a78bfa 100%);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.hero-description {
	max-width: 640px;
	margin: 24px 0 0;
	color: #9fb0c8;
	font-size: 16px;
	line-height: 1.9;
}

.hero-actions {
	margin-top: 32px;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12px;
}

.primary-action,
.secondary-action,
.card-action {
	height: 46px;
	padding: 0 22px;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
	border-radius: 11px;
	font-family: inherit;
	font-size: 14px;
	font-weight: 600;
	cursor: pointer;
	box-sizing: border-box;
	transition: all 0.25s ease;
}

.primary-action {
	border: 0;
	background: linear-gradient(120deg, #2563eb, #0891b2);
	color: #fff;
	box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
}

.primary-action:hover {
	box-shadow: 0 14px 34px rgba(14, 165, 233, 0.38);
	transform: translateY(-2px);
}

.primary-action .anticon,
.card-action .anticon {
	transition: transform 0.25s ease;
}

.primary-action:hover .anticon,
.card-action:hover .anticon {
	transform: translateX(4px);
}

.secondary-action {
	border: 1px solid rgba(148, 163, 184, 0.24);
	background: rgba(15, 23, 42, 0.4);
	color: #d7e2f2;
	text-decoration: none;
	backdrop-filter: blur(8px);
}

.secondary-action:hover {
	border-color: rgba(147, 197, 253, 0.5);
	background: rgba(30, 41, 59, 0.72);
	color: #fff;
	transform: translateY(-2px);
}

.stats-row {
	margin-top: 38px;
	display: flex;
	align-items: center;
	gap: 0;
}

.stat-item {
	min-width: 120px;
	padding: 0 24px;
	border-left: 1px solid rgba(148, 163, 184, 0.18);
}

.stat-item:first-child {
	padding-left: 0;
	border-left: 0;
}

.stat-value {
	color: #f8fafc;
	font-size: 21px;
	font-weight: 700;
}

.stat-label {
	margin-top: 4px;
	color: #718096;
	font-size: 12px;
}

.feature-list {
	margin-top: 34px;
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 12px;
}

.feature-item {
	display: flex;
	align-items: flex-start;
	gap: 10px;
	padding: 14px;
	border: 1px solid rgba(148, 163, 184, 0.12);
	border-radius: 12px;
	background: rgba(15, 23, 42, 0.34);
	backdrop-filter: blur(8px);
}

.feature-icon {
	width: 30px;
	height: 30px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 8px;
	background: rgba(59, 130, 246, 0.14);
	color: #60a5fa;
	font-size: 15px;
}

.feature-title {
	color: #e2e8f0;
	font-size: 13px;
	font-weight: 600;
}

.feature-desc {
	margin-top: 4px;
	color: #718096;
	font-size: 11px;
	line-height: 1.5;
}

.access-card {
	position: relative;
	justify-self: end;
	width: 100%;
	max-width: 450px;
	padding: 1px;
	border-radius: 24px;
	background: linear-gradient(
		145deg,
		rgba(96, 165, 250, 0.7),
		rgba(148, 163, 184, 0.12) 38%,
		rgba(34, 211, 238, 0.42)
	);
	box-shadow: 0 32px 90px rgba(2, 8, 23, 0.55);
	animation: reveal-up 0.85s 0.12s ease both;
}

.card-border-glow {
	position: absolute;
	inset: -45px;
	z-index: -1;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(37, 99, 235, 0.2), transparent 64%);
	filter: blur(18px);
}

.access-content {
	position: relative;
	padding: 38px 36px 32px;
	overflow: hidden;
	border-radius: 23px;
	background: rgba(10, 20, 36, 0.94);
	backdrop-filter: blur(22px);
}

.access-content::before {
	content: '';
	position: absolute;
	top: -80px;
	right: -70px;
	width: 210px;
	height: 210px;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(14, 165, 233, 0.16), transparent 68%);
	pointer-events: none;
}

.access-icon {
	width: 48px;
	height: 48px;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 1px solid rgba(96, 165, 250, 0.25);
	border-radius: 14px;
	background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(6, 182, 212, 0.12));
	color: #7dd3fc;
	font-size: 21px;
	box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.access-eyebrow {
	margin-top: 25px;
	color: #60a5fa;
	font-size: 10px;
	font-weight: 700;
	letter-spacing: 2px;
}

.access-content h2 {
	margin: 8px 0 0;
	color: #fff;
	font-size: 27px;
	font-weight: 700;
}

.access-description {
	margin: 13px 0 0;
	color: #8fa1b9;
	font-size: 13px;
	line-height: 1.8;
}

.benefit-list {
	margin: 24px 0 0;
	padding: 0;
	list-style: none;
}

.benefit-list li {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-top: 12px;
	color: #c5d1e2;
	font-size: 13px;
}

.benefit-list .anticon {
	color: #38bdf8;
	font-size: 14px;
}

.card-action {
	width: 100%;
	margin-top: 28px;
	border: 0;
	background: linear-gradient(115deg, #3b82f6, #06b6d4);
	color: #fff;
	box-shadow: 0 12px 30px rgba(14, 116, 144, 0.28);
}

.card-action:hover {
	box-shadow: 0 16px 36px rgba(37, 99, 235, 0.4);
	transform: translateY(-2px);
}

.security-tip {
	margin-top: 17px;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 7px;
	color: #63748b;
	font-size: 11px;
}

.welcome-footer {
	width: 100%;
	max-width: 1320px;
	min-height: 60px;
	margin: 0 auto;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
	border-top: 1px solid rgba(148, 163, 184, 0.09);
	color: #526178;
	font-size: 11px;
	letter-spacing: 0.25px;
}

.primary-action:focus-visible,
.secondary-action:focus-visible,
.card-action:focus-visible,
.github-link:focus-visible {
	outline: 2px solid #60a5fa;
	outline-offset: 3px;
}

@keyframes reveal-up {
	from {
		opacity: 0;
		transform: translateY(24px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

@keyframes orb-float {
	from {
		transform: translate3d(-18px, -10px, 0) scale(1);
	}
	to {
		transform: translate3d(24px, 18px, 0) scale(1.08);
	}
}

@keyframes status-pulse {
	0%,
	100% {
		opacity: 0.65;
		transform: scale(0.9);
	}
	50% {
		opacity: 1;
		transform: scale(1.15);
	}
}

@keyframes logo-shine {
	0%,
	65% {
		transform: translateX(-20px) rotate(32deg);
	}
	100% {
		transform: translateX(90px) rotate(32deg);
	}
}

@media (max-width: 1024px) {
	.welcome-page {
		padding: 0 32px;
	}

	.welcome-main {
		grid-template-columns: 1fr;
		gap: 48px;
		padding-top: 56px;
	}

	.hero-section {
		max-width: 780px;
		text-align: center;
		margin: 0 auto;
	}

	.eyebrow {
		margin: 0 auto;
	}

	.hero-description {
		margin-left: auto;
		margin-right: auto;
	}

	.hero-actions {
		justify-content: center;
	}

	.stats-row {
		justify-content: center;
	}

	.access-card {
		justify-self: center;
	}
}

@media (max-width: 640px) {
	.welcome-page {
		padding: 0 18px;
	}

	.welcome-header {
		height: 76px;
	}

	.github-link span {
		display: none;
	}

	.github-link {
		width: 38px;
		padding: 0;
		justify-content: center;
	}

	.welcome-main {
		padding: 38px 0 44px;
	}

	.hero-title {
		font-size: 39px;
		letter-spacing: -1px;
	}

	.hero-description {
		font-size: 14px;
		line-height: 1.8;
	}

	.hero-actions {
		flex-direction: column;
	}

	.primary-action,
	.secondary-action {
		width: 100%;
	}

	.stats-row {
		align-items: stretch;
	}

	.stat-item {
		min-width: 0;
		flex: 1;
		padding: 0 10px;
	}

	.stat-value {
		font-size: 17px;
	}

	.stat-label {
		font-size: 10px;
	}

	.feature-list {
		grid-template-columns: 1fr;
		text-align: left;
	}

	.access-content {
		padding: 30px 24px 26px;
	}

	.welcome-footer {
		padding: 18px 0;
		flex-direction: column;
		justify-content: center;
		text-align: center;
	}
}

@media (prefers-reduced-motion: reduce) {
	.orb,
	.status-dot,
	.brand-mark::after {
		animation: none;
	}

	.hero-section,
	.access-card {
		animation-duration: 0.01ms;
	}

	.primary-action,
	.secondary-action,
	.card-action,
	.github-link {
		transition: none;
	}
}
</style>
