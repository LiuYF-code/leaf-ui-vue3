<template>
	<div class="container">
		<div class="container-header">
			<a-button v-permission="'lspk:ls:codeGeneration:gen'" type="primary" @click="handleGenerate" :loading="loading">生成</a-button>
			<a-button @click="handleBack">返回</a-button>
			<a-button v-permission="'lspk:ls:codeGeneration:gen'" @click="handleSaveConfig" :loading="loading">保存配置</a-button>
			<a-button :loading="loading" @click="loadData(false)">重置配置</a-button>
			<a-button v-permission="'lspk:ls:codeGeneration:gen'" danger :loading="loading" @click="handleDeleteConfig">删除保存配置</a-button>
			是否读取保存配置:
			<span v-if="isLoadSaveConfig" style="color: green">是</span>
			<span v-else style="color: red">否</span>
		</div>
		<div class="container-form">
			<a-form :label-col="{ style: { width: '80px' } }">
				<a-row :gutter="20">
					<a-col :span="6">
						<a-form-item label="表描述">
							<a-input v-model:value="form.tableComment" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="主键">
							<a-input v-model:value="form.primaryKey" disabled />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="接口根地址">
							<a-input v-model:value="form.apiRootPath" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="作者">
							<a-input v-model:value="form.author" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="包名">
							<a-input v-model:value="form.packageName" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="类名">
							<a-input v-model:value="form.className" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="组件地址">
							<a-input v-model:value="form.componentPath" />
						</a-form-item>
					</a-col>
					<a-col :span="6">
						<a-form-item label="api地址">
							<a-input v-model:value="form.apiPath" />
						</a-form-item>
					</a-col>
		        </a-row>
			</a-form>

			<AntdTable
				v-model:wrapperRef="tableRef"
	            bordered
	            size="small"
	            :columns="tableColumnsConfig"
	            :data-source="tableData"
	            :loading="loading"
	            :scroll="{
					x: 100,
					y: tableHeight
				}"
				:pagination="false"
	        >
				<template #columnKey="{ record, text }">
					<template v-if="text === 'PRI'">主键约束</template>
					<template v-else-if="text === 'UNI'">唯一约束</template>
					<template v-else-if="text === 'MUL'">普通索引</template>
					<template v-else>{{ text }}</template>
				</template>
				<template #search="{ record, text }">
					<a-switch v-model:checked="record.search" size="small" />
				</template>
				<template #sort="{ record, text }">
					<a-switch v-model:checked="record.sort" size="small" />
				</template>
				<template #edit="{ record, text }">
					<template v-if="record.columnName === form.primaryKey">/</template>
					<a-switch
						v-else
						v-model:checked="record.edit"
						size="small"
						@change="() => {
							if (!record.edit) {
								record.notNull = false
							}
						}"
					/>
				</template>
				<template #notNull="{ record, text }">
					<template v-if="record.columnName === form.primaryKey">/</template>
					<a-switch
						v-else
						v-model:checked="record.notNull"
						size="small"
						:disabled="!record.edit"
					/>
				</template>
				<template #primaryKey="{ record, text }">
					<a-radio
						:checked="record.columnName === form.primaryKey"
                		@change="() => {
							form.primaryKey = record.columnName
							record.edit = false
							record.notNull = false
						}"
						:disabled="record.columnKey !== 'PRI'"
					/>
				</template>
				<template #publicField="{ record, text }">
					<a-switch v-model:checked="record.publicField" size="small" />
				</template>
				<template #title="{ record, text }">
					<a-input v-model:value="record.title" size="small" />
				</template>
				<template #visible="{ record, text }">
					<a-switch v-model:checked="record.visible" size="small" />
				</template>
				<template #width="{ record, text }">
					<template v-if="record.columnName === form.primaryKey">100</template>
            		<a-input-number
						v-else-if="record.visible"
						v-model:value="record.width"
						size="small"
						:min="1"
						:max="500"
						:precision="0"
					/>
					<template v-else>/</template>
				</template>
				<template #align="{ record, text }">
					<template v-if="!record.visible">/</template>
					<a-select v-else v-model:value="record.align" size="small" style="width: 100%">
						<a-select-option value="left">左对齐</a-select-option>
						<a-select-option value="center">居中</a-select-option>
						<a-select-option value="right">右对齐</a-select-option>
					</a-select>
				</template>
				<template #controlType="{ record, text }">
					<template v-if="!record.edit">/</template>
					<a-select v-else v-model:value="record.controlType" size="small" style="width: 100%">
		                <a-select-option value="1">输入框</a-select-option>
		                <a-select-option value="2">密码框</a-select-option>
		                <a-select-option value="3">日期选择器</a-select-option>
		                <a-select-option value="4">日期时间选择器</a-select-option>
		                <a-select-option value="5">选择器</a-select-option>
		                <a-select-option value="6">开关</a-select-option>
		            </a-select>
				</template>
	        </AntdTable>
		</div>
	</div>
	<CodePreviewDialog ref="codePreviewRef" v-model:open="codePreviewOpen" />
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useBackendStore } from '@/store/_ls/store'

// 表格配置
import { tableColumnsConfig, setSorterState } from './js/fieldConfig'

// 工具类
import { path } from '@/utils/_ls/path'
import { confirmModal } from '@/utils/_ls/antd'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'

// 接口
import { getDBTableFieldInfo, generationCode, getConfig, saveConfig, deleteConfig } from '@/api/backend/_ls/developer/codeGeneration.js'

// 组件
import { AntdTable } from '@/components/_ls/ls-components'
import CodePreviewDialog from './components/CodePreviewDialog.vue'

// 路由
const route = useRoute()
const router = useRouter()

// 组件显示开关
const codePreviewOpen = ref(false)

// 加载
const loading = ref(false)

// ref
const codePreviewRef = ref()
const tableRef = ref()
let { tableHeight } = useTableHeight(tableRef, {
	bottom: 50,
})

// 数据库表名
const tableName = route.params.tableName
const tableComment = route.query.tableComment

// 表格数据
const tableData = ref([])

const form = ref({})

const backendStore = useBackendStore()

// 公共字段
const publicFieldList = ['ls_create_by', 'ls_create_time', 'ls_update_by', 'ls_update_time', 'ls_deleted', 'ls_version']

// 是否读取保存配置
const isLoadSaveConfig = ref(false)

// 初始化
onMounted(async () => {
	await loadData()
})

// 加载数据
const loadData = async (isLoadConfig = true) => {
	loading.value = true
	const moduleName = underlineToHump(tableName, false)

	form.value = {
		// 表名（下划线）
		tableName: tableName,
		// 接口根地址
		apiRootPath: `/api/${moduleName}`,
		// 包名
		packageName: `leaf.example.biz.${moduleName?.toLowerCase()}`,
		// 类名（小驼峰）
		className: moduleName,
		// 表描述
		tableComment: tableComment,
		// 组件地址
		componentPath: `/views/backend/${moduleName}/`,
		// api地址
		apiPath: `/api/backend/`,
	}

	backendStore.getUserInfo()
	.then(userInfo => {
		form.value.author = userInfo.data.name
	})

	const resp = await getDBTableFieldInfo(tableName)

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	tableData.value = resp.data || []

	// 遍历赋值默认值
	tableData.value.forEach((item) => {
		// 主键
		if (item.columnKey === 'PRI' && !form.value.primaryKey) {
			form.value.primaryKey = item.columnName

			// 选中搜索和排序
			item.search = true
			item.sort = true
			item.notNull = false
			item.visible = true
		} else {
			// 非主键选中编辑
			// 公共字段
			if (publicFieldList.includes(item.columnName)) {
				item.publicField = true
			} else {
				item.edit = true
				item.visible = true

				// 非空
				if (item.isNullable === 'NO') {
					item.notNull = true
				}
			}
		}

		// 控件类型
		switch (item.columnType) {
            case 'date':
                item.controlType = '3'
                break;
            case 'datetime':
                item.controlType = '4'
                break;
            case 'tinyint':
                item.controlType = '6'
                break;
			default:
				item.controlType = '1'
        }

		item.title = item.columnComment || item.columnName
		item.width = 100
		item.align = 'center'
	})
	loading.value = false

	if (isLoadConfig) {
		await loadConfig()
	} else {
		isLoadSaveConfig.value = false
	}
}

// 读取配置
const loadConfig = async () => {
	loading.value = true
	const configResp = await getConfig(tableName)
	const config = configResp.data?.value || null

	if (config) {
		const configObj = JSON.parse(config)
		// console.log('读取配置', configObj)

		// TODO 对比默认配置，如果字段和类型发生改变则提示是否重置
		const columnList = configObj.columnList || []

		for (let i = 0; i < tableData.value.length; i++) {
			const defaultItem = tableData.value[i]
			const item = columnList[i]

			if (defaultItem.columnName !== item.columnName || defaultItem.columnType !== item.columnType) {
				const confirmResult = await confirmModal({
					title: '提示',
				    content: '数据库表结构发生变化，是否重置配置？',
			  	})

				if (confirmResult) {
					loading.value = false
					return
				}
				break
			}
		}

		isLoadSaveConfig.value = true
		form.value = {
			...form.value,
			...configObj,
		}
		delete form.value.columnList
		tableData.value = columnList
	}

	loading.value = false
}

// 下划线转驼峰
const underlineToHump = (str, isBigHump = false) => {
    // 如果首字母是_，执行 replace 时会多一个_，这里需要去掉
    if (str.slice(0,1) === '_') {
        str = str.slice(1)
    }

	const result = str.replace(/([^_])(?:_+([^_]))/g, ($0, $1, $2) => {
        return $1 + $2.toUpperCase()
    })

	if (isBigHump) {
    	return result.slice(0, 1).toUpperCase() + result.slice(1)
	}

    return result
}

// 生成代码
const handleGenerate = async () => {
	loading.value = true
	const params = {
		...form.value,
		columnList: tableData.value,
	}

	const resp = await generationCode(params)

	if (!resp.success || !resp.data) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	codePreviewRef.value.init(resp.data, {
		menuName: resp.menuName,
		indexPath: resp.indexPath,
		editPath: resp.editPath,
		indexRouter: resp.indexRouter,
		editRouter: resp.editRouter,
	})
	codePreviewOpen.value = true
	loading.value = false
}

// 返回
const handleBack = () => {
	router.push({
		path: path(route, 1),
	})
}

// 保存配置
const handleSaveConfig = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: '保存配置后会覆盖当前配置，是否确定？',
  	})

	if (!confirmResult) {
		return
	}

	loading.value = true
	const resp = await saveConfig({
		tableName: form.value.tableName,
		content: JSON.stringify({
			...form.value,
			columnList: tableData.value,
		}),
	})

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}
	message.success('保存成功')
	isLoadSaveConfig.value = true
	loading.value = false
}

// 删除配置
const handleDeleteConfig = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: '删除配置后会恢复默认配置，是否确定？',
	})

	if (!confirmResult) {
		return
	}

	loading.value = true
	const resp = await deleteConfig(form.value.tableName)

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}
	message.success('删除成功')
	loading.value = false

	await loadData(false)
}
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 10px);
	background-color: #fff;
	border-radius: 5px;
}

.container .container-header {
	padding: 10px 0;
	height: 52px;
}

.container .container-header button {
	margin-right: 10px;
}

.container .container-form {
	height: calc(100% - 60px);
	overflow-x: hidden;
	overflow-y: auto;
}
</style>
