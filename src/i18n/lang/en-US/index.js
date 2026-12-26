/*
 * 英文国际化
 */
import antd from 'ant-design-vue/es/locale/en_US'
import dayjs from 'dayjs/locale/eu'

export default {
  antdLocale: antd,
  dayjsLocale: dayjs,
  ls: {
	common: {
		backHome: 'Back Home',
		small: 'small',
		middle: 'middle',
		large: 'large',
		dark: 'dark',
		light: 'light',
	},
	setting: {
		title: 'System Setting',
		globalTheme: 'Global Theme',
		radius: 'Radius',
		fontSize: 'Font Size',
		componentSize: 'Component Size',
		themeColor: 'Theme Color',
		menuSetting: 'Menu Setting',
		menuMode: 'Menu Mode',
		menuTheme: 'Menu Theme',
	},
	error: {
		'403': 'Sorry, you don\'t have access to this page.',
		'404': 'Sorry, the page you visited does not exist.',
		'500': 'Sorry, the server is reporting an error.',
	},
  },
};
