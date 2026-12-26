<!-- 全局 Loading 组件 - LiuYF - 2026-08-18 -->
<template>
	<div class="global-loading">
		<a-spin size="large" tip="初始化中..." />
	</div>
</template>

<script setup>
</script>

<style scoped>
.global-loading {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	z-index: 9999;
	background: rgba(255, 255, 255, 0.8);
	display: flex;
	align-items: center;
	justify-content: center;
}
</style>
