<template>
	<div class="container">
		<div>
			<p class="title">Leaf 后台管理系统</p>
			<p class="desc">基于 Spring Boot3 + Vue3搭建的中后台脚手架</p>
			<div class="operation">
				<a-button @click="$router.push({ path: '/backend/index' })">
					进入后台
				</a-button>
			</div>
		</div>
	</div>
</template>

<script setup>
import '@/styles/index.css'
</script>

<style scoped lang="scss">
.container {
	margin: 0 auto;
	width: 80%;
	height: 100%;
	// 子元素水平垂直居中
	display: flex;
	justify-content: center;
	align-items: center;

	.title {
		text-align: center;
	}

	.desc {
		height: 200px;
		color: rgb(207, 207, 207);
	}

	.operation {
		// 子元素水平居中
		display: flex;
		justify-content: center;
	}
}
</style>
