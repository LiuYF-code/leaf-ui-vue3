/*
 * 国际化入口文件
 */
import { createI18n } from 'vue-i18n'
import en_US from './lang/en-US/index'
import zh_CN from './lang/zh-CN/index'

// 语言选择数组
export const i18nList = [
	{
		text: '简体中文',
		value: 'zh_CN',
	},
	{
		text: 'English',
		value: 'en_US',
	},
]

export const messages = {
  	zh_CN: zh_CN,
  	en_US: en_US,
}

const i18n = createI18n({
  	globalInjection: true,
  	legacy: false,
  	locale: 'zh_CN',  // 默认语言
  	fallbackLocale: 'zh_CN',  // 备用语言
  	messages,
})

export default i18n
