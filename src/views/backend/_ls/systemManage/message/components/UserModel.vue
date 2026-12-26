<template>
    <AntdModel
        v-model:open="open"
        title="选择用户"
        enableDrag
		width="1300px"
		height="calc(100vh - 300px)"
		maxHeight="100vh"
        @init="init"
    >
		<a-tabs v-model:activeKey="activeKey" @change="handTabChange" class="tabs">
		    <a-tab-pane key="user" tab="用户">
				<UserSelect
					ref="userSelectRef"
					v-model:tableSelectedRows="userTableSelectedRows"
				/>
			</a-tab-pane>
		    <a-tab-pane key="role" tab="角色">
				<RoleSelect
					ref="roleSelectRef"
					v-model:tableSelectedRows="roleTableSelectedRows"
				/>
			</a-tab-pane>
			<a-tab-pane key="dept" tab="部门">
				<DeptSelect
					ref="deptSelectRef"
					v-model:tableSelectedRows="deptTableSelectedRows"
				/>
			</a-tab-pane>
	  	</a-tabs>
		<template #footer>
            <a-button type="primary" @click="handleSave">保存</a-button>
            <a-button @click="handleBack">返回</a-button>
        </template>
    </AntdModel>
</template>

<script setup>
import { ref, defineEmits, nextTick } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'

// 组件
import UserSelect from './UserSelect.vue';
import RoleSelect from './RoleSelect.vue';
import DeptSelect from './DeptSelect.vue';

const props = defineProps({})

const emit = defineEmits(['refresh'])

// 打开对话框
const open = defineModel('open')
const rangeByType = defineModel('rangeByType', {
	type: Object,
	default: {}
})

const activeKey = ref('user')

const userSelectRef = ref()
const roleSelectRef = ref()
const deptSelectRef = ref()

const userTableSelectedRows = ref([])
const roleTableSelectedRows = ref([])
const deptTableSelectedRows = ref([])

// 初始化
const init = () => {
	userTableSelectedRows.value = rangeByType.value?.["1"] || []
	roleTableSelectedRows.value = rangeByType.value?.['2'] || []
	deptTableSelectedRows.value = rangeByType.value['3'] || []
	activeKey.value = 'user'
	handTabChange()
}

// 修改tab页
const handTabChange = async () => {
	await nextTick()
	switch (activeKey.value) {
		case 'user':
			userSelectRef.value?.init()
			break
		case 'role':
			roleSelectRef.value?.init()
			break
		case 'dept':
			deptSelectRef.value?.init()
			break
	}
}

// 保存
const handleSave = async () => {
	rangeByType.value = {
		'1': userTableSelectedRows.value,
		'2': roleTableSelectedRows.value,
		'3': deptTableSelectedRows.value,
	}
    handleBack()
}

// 返回
const handleBack = () => {
    open.value = false
}
</script>

<style scoped>
/* 让tab页撑满 */
.tabs {
	height: 100%;
}
.tabs :deep(.ant-tabs-content-holder) {
	height: 100%;
}
.tabs :deep(.ant-tabs-content) {
	height: 100%;
}
.tabs :deep(.ant-tabs-tabpane) {
	height: 100%;
}
</style>
