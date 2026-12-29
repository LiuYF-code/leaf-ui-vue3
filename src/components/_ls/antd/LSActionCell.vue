<template>
	<div class="ls-action-cell">
		<div class="ls-action-desktop">
			<slot></slot>
			<a-button
				v-if="sortable"
				class="row-drag-handle ls-action-drag"
				type="text"
				size="small"
				title="按住拖动排序"
				aria-label="拖动排序"
				@click.stop
			>
				<template #icon><HolderOutlined /></template>
			</a-button>
		</div>

		<div class="ls-action-mobile">
			<a-dropdown
				v-model:open="menuOpen"
				:trigger="['click']"
				placement="bottomRight"
				overlay-class-name="ls-mobile-action-dropdown"
			>
				<a-button
					class="ls-action-more"
					type="text"
					size="small"
					aria-label="更多操作"
					@click.stop
				>
					<template #icon><EllipsisOutlined /></template>
				</a-button>

				<template #overlay>
					<div class="ls-mobile-action-panel" @click="handleActionClick">
						<slot></slot>
					</div>
				</template>
			</a-dropdown>
			<a-button
				v-if="sortable"
				class="row-drag-handle ls-action-drag"
				type="text"
				size="small"
				title="按住拖动排序"
				aria-label="拖动排序"
				@click.stop
			>
				<template #icon><HolderOutlined /></template>
			</a-button>
		</div>
	</div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
	sortable: {
		type: Boolean,
		default: false,
	},
})

const menuOpen = ref(false)

const handleActionClick = (event) => {
	const button = event.target.closest?.('button')

	if (!button) {
		return
	}

	// 危险操作通常还包裹 Popconfirm，等待用户确认后再关闭菜单
	if (button.classList.contains('ant-btn-dangerous')) {
		return
	}

	setTimeout(() => {
		menuOpen.value = false
	}, 30)
}
</script>

<style scoped>
.ls-action-cell {
	width: 100%;
}

.ls-action-desktop {
	display: flex;
	align-items: center;
	justify-content: center;
}

.ls-action-mobile {
	display: none;
	align-items: center;
	justify-content: center;
	gap: 2px;
}

.ls-action-more,
.ls-action-drag {
	width: 32px;
	height: 32px;
	padding: 0 !important;
	font-size: 17px;
}

@media (max-width: 768px) {
	.ls-action-desktop {
		display: none;
	}

	.ls-action-mobile {
		display: flex;
	}
}
</style>

<style>
.ls-mobile-action-panel {
	min-width: 140px;
	max-width: calc(100vw - 32px);
	max-height: min(360px, calc(100dvh - 80px));
	padding: 6px;
	display: flex;
	flex-direction: column;
	gap: 2px;
	overflow-y: auto;
	border: 1px solid #f0f0f0;
	border-radius: 8px;
	background: #fff;
	box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.ls-mobile-action-panel .ant-btn {
	width: 100%;
	height: 40px;
	margin: 0 !important;
	padding: 0 12px !important;
	justify-content: flex-start;
	text-align: left;
}

.ls-mobile-action-panel .ant-btn[title] {
	font-size: 0;
}

.ls-mobile-action-panel .ant-btn[title]::after {
	content: attr(title);
	font-size: 14px;
}

.ls-mobile-action-panel .ant-btn .anticon {
	font-size: 14px !important;
}

.ls-mobile-action-panel .row-drag-handle {
	display: none;
}

@media (max-width: 768px) {
	.ls-antd-table:has(.ls-action-column) colgroup col:last-child {
		width: 48px !important;
		min-width: 48px !important;
		max-width: 48px !important;
	}

	.ls-antd-table:has(.ls-action-column) .ant-table-thead > tr > th:last-child,
	.ls-antd-table:has(.ls-action-column) .ant-table-tbody > tr > td:last-child {
		width: 48px !important;
		min-width: 48px !important;
		max-width: 48px !important;
		padding-right: 4px !important;
		padding-left: 4px !important;
	}
}
</style>
