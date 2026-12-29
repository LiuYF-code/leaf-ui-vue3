<template>
	<a-drawer
		:title="$t('ls.setting.title')"
		placement="right"
		width="min(378px, 100vw)"
		:open="open"
		@close="onClose"
	>
		<a-form
			labelAlign="right"
			layout="horizontal"
		    :labelCol="{ span: 8 }"
		>
			<a-divider>{{ $t('ls.setting.globalTheme') }}</a-divider>
			<a-form-item label="语言/Language">
				<a-select v-model:value="globalConfig.language" style="width: 120px" @change="handleLanguageChange">
		          	<a-select-option v-for="item in i18nList" :key="item.value" :value="item.value">{{ item.text }} </a-select-option>
		        </a-select>
			</a-form-item>
			<!-- 圆角 -->
			<a-form-item :label="`${$t('ls.setting.radius')}(${globalConfig.borderRadius})`">
				<a-slider v-model:value="globalConfig.borderRadius" :min="0" :max="20"/>
		    </a-form-item>
			<!-- 字体大小 -->
			<a-form-item :label="`${$t('ls.setting.fontSize')}(${globalConfig.fontSize})`">
				<a-slider v-model:value="globalConfig.fontSize" :min="10" :max="20" :step="0.5"/>
		    </a-form-item>
			<!-- 组件大小 -->
			<a-form-item :label="`${$t('ls.setting.componentSize')}`">
				<a-radio-group v-model:value="globalConfig.componentSize" style="width: 100%">
		            <a-radio-button value="small" style="width: 33%;text-align: center">{{ $t('ls.common.small') }}</a-radio-button>
		            <a-radio-button value="middle" style="width: 33%;text-align: center">{{ $t('ls.common.middle') }}</a-radio-button>
		            <a-radio-button value="large" style="width: 33%;text-align: center">{{ $t('ls.common.large') }}</a-radio-button>
		        </a-radio-group>
		    </a-form-item>
			<a-form-item :label="$t('ls.setting.themeColor')">
		        <div class="color-container">
		          	<template v-for="(item, index) in themeColors" :key="index">
		          	  	<div v-if="index === globalConfig.colorIndex" class="color">
		          	  	  	<CheckSquareFilled :style="{ color: item.primaryColor, fontSize: '22px' }" />
		          	  	</div>
		          	  	<div v-else @click="changeColor(index)" class="color">
		          	  	  	<svg
		          	  	  	  	class="icon"
		          	  	  	  	viewBox="0 0 1024 1024"
		          	  	  	  	version="1.1"
		          	  	  	  	:fill="item.primaryColor"
		          	  	  	  	xmlns="http://www.w3.org/2000/svg"
		          	  	  	  	width="26"
		          	  	  	  	height="26"
		          	  	  	>
		          	  	  	  	<path d="M128 160.01219c0-17.67619 14.336-32.01219 32.01219-32.01219h704c17.65181 0 31.98781 14.336 31.98781 32.01219v704c0 17.65181-14.336 31.98781-32.01219 31.98781H160.036571a31.98781 31.98781 0 0 1-32.01219-32.01219V160.036571z"/>
		          	  	  	</svg>
		          	  	</div>
		          	</template>
		        </div>
		      </a-form-item>

			<a-divider>{{ $t('ls.setting.menuSetting') }}</a-divider>
			<a-form-item :label="$t('ls.setting.menuMode')">
				<a-radio-group v-model:value="globalConfig.menuMode" style="width: 100%;display: flex">
		            <a-radio-button value="Default" style="flex: 1;text-align: center">默认</a-radio-button>
		            <a-radio-button value="Top" style="flex: 1;text-align: center">顶部</a-radio-button>
		            <a-radio-button value="Grouped" style="flex: 1;text-align: center">分组</a-radio-button>
		        </a-radio-group>
		    </a-form-item>
			<a-form-item :label="$t('ls.setting.menuTheme')">
				<a-radio-group v-model:value="globalConfig.menuTheme" style="width: 100%">
		            <a-radio-button value="dark" style="width: 50%;text-align: center">{{ $t('ls.common.dark') }}</a-radio-button>
		            <a-radio-button value="light" style="width: 50%;text-align: center">{{ $t('ls.common.light') }}</a-radio-button>
		        </a-radio-group>
		    </a-form-item>
			<a-form-item label="顶部主题">
				<a-radio-group v-model:value="globalConfig.topTheme" style="width: 100%">
		            <a-radio-button value="dark" style="width: 50%;text-align: center">{{ $t('ls.common.dark') }}</a-radio-button>
		            <a-radio-button value="light" style="width: 50%;text-align: center">{{ $t('ls.common.light') }}</a-radio-button>
		        </a-radio-group>
		    </a-form-item>
			<a-form-item label="菜单宽度">
				<a-input-number v-model:value="globalConfig.menuWidth" :min="80" :max="4096"/>
			</a-form-item>
			<a-form-item label="菜单展开">
				<a-switch v-model:checked="globalConfig.isOnlyOpenCurrentMenu" checkedChildren="单个" unCheckedChildren="多个"/>
			</a-form-item>

        	<a-divider>其他设置</a-divider>
			<a-form-item label="固定头部">
				<a-switch v-model:checked="globalConfig.isHeaderFixed"/>
			</a-form-item>
			<a-form-item label="启动多页签">
				<a-switch v-model:checked="globalConfig.enableMultiTab"/>
			</a-form-item>
			<a-form-item label="页脚显示">
				<a-switch v-model:checked="globalConfig.footerVisible"/>
			</a-form-item>
			<a-divider />
			<a-form-item>
				<div class="drawer-actions">
					<a-button v-permission="'lspk:ls:config:save'" type="primary" @click="saveDefaultConfig" style="margin: 0 5px;">设为默认</a-button>
					<a-button type="primary" @click="saveConfig(false)" style="margin: 0 5px;">保存</a-button>
					<a-button type="primary" @click="saveConfig(true)" danger style="margin: 0 5px;">恢复默认</a-button>
				</div>
			</a-form-item>
		</a-form>
	</a-drawer>
</template>

<script setup>
import { inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { themeColors } from '@/utils/_ls/theme/color'
import { i18nList } from '@/i18n'
import { confirmModal } from '@/utils/_ls/antd'
import { useBackendStore } from '@/store/_ls/store'

// 常量
import { LOCAL_STORAGE_KEY } from '@/constants/storage'

// 接口
import { save } from '@/api/backend/_ls/systemManage/config'
import { message } from 'ant-design-vue'

const open = defineModel('open')

// 全局主题配置
const { locale } = useI18n()
const globalConfig = inject('lsGlobalConfig')

// 颜色变换
const changeColor = (index) => {
	globalConfig.colorIndex = index
}

// 语言变换
const handleLanguageChange = (val) => {
	locale.value = val
}

const backendStore = useBackendStore()

// 保存默认配置
const saveDefaultConfig = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: '确定设为默认配置？',
  	})

	if (!confirmResult) {
		return
	}

	const resp = await save({
		configKey: 'ls-defaultSystemGlobalConfig',
		configValue: JSON.stringify(globalConfig),
	})

	if (resp.success) {
		message.success('保存成功')
	} else {
		message.error(resp.msg)
	}
}

const saveConfig = async (isDefault) => {
	if (!isDefault) {
		localStorage.setItem(LOCAL_STORAGE_KEY.LS_SYSTEM_GLOBAL_CONFIG, JSON.stringify(globalConfig))
		message.success('保存成功')
	} else {
		const confirmResult = await confirmModal({
			title: '提示',
		    content: '恢复默认配置后将无法复原？',
	  	})

		if (!confirmResult) {
			return
		}

		localStorage.removeItem(LOCAL_STORAGE_KEY.LS_SYSTEM_GLOBAL_CONFIG)
		const systemConfig = await backendStore.getSystemConfig()
		const defaultConfig = systemConfig['ls-defaultSystemGlobalConfig']

		if (defaultConfig && defaultConfig !== '') {
			Object.assign(globalConfig, JSON.parse(defaultConfig))
		}
	}
}

// 关闭事件
const onClose = () => {
  	open.value = false
}
</script>

<style scoped>
.color-container {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
}

.color {
	margin-left: 8px;
	height: 26px;
	width: 26px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.drawer-actions {
	display: flex;
	justify-content: center;
	flex-wrap: wrap;
	gap: 8px;
}

.drawer-actions :deep(.ant-btn) {
	margin: 0 !important;
}
</style>
