/*
 * 中文国际化
 */
import antd from 'ant-design-vue/es/locale/zh_CN'
import dayjs from 'dayjs/locale/zh-cn'

export default {
  antdLocale: antd,
  dayjsLocale: dayjs,
  ls: {
	common: {
		backHome: '返回首页',
		small: '小',
		middle: '中',
		large: '大',
		dark: '深色',
		light: '浅色',
	},
	setting: {
		title: '系统设置',
		globalTheme: '全局主题',
		radius: '圆角',
		fontSize: '字体大小',
		componentSize: '组件大小',
		themeColor: '主题颜色',
		menuMode: '菜单模式',
		menuSetting: '菜单设置',
		menuTheme: '菜单主题',
	},
	error: {
		'403': '抱歉，您无权访问此页面。',
		'404': '抱歉，您访问的页面不存在。',
		'500': '抱歉，服务器报告了一个错误。',
	},
  },
  'setting.title': '网站设置',
  'setting.table.yHeight': '表格高度',
  'setting.pagetag.location': '标签页位置',
  'setting.menu.layout': '菜单布局',
  'setting.menu.width': '菜单宽度',
  'setting.menu.theme': '菜单主题',
  'setting.menu.expand': '菜单展开',
  'setting.compact': '页面紧凑',
  'setting.page.width': '页面宽度',
  'setting.bread': '面包屑',
  'setting.pagetag': '标签页',
  'setting.pagetag.style': '标签页样式',
  'setting.footer': '页脚',
  'setting.helpdoc': '帮助文档',
  'setting.helpdoc.expand': '帮助文档展开',
  'setting.watermark': '水印',
};
