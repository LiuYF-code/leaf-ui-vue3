import { defineStore } from 'pinia'
import { message } from 'ant-design-vue'
import { setPermissions } from '@/utils/_ls/permission'

// 接口
import { getRoleMenuTree } from '@/api/backend/_ls/systemManage/menu'
import { getPermissionKeyList } from '@/api/backend/_ls/systemManage/roleMenu'
import { getLoginInfo } from '@/api/backend/_ls/auth'
import { getConfigMap } from '@/api/backend/_ls/systemManage/config'

export const useBackendStore = defineStore('backend', {
  	state: () => ({
		// 是否首次加载
		// isFirstLoad: true,
		// 菜单
		menu: {
			// 当前路由
			// currentRouter: '/backend',
			// 菜单树
			menuTree: [],
		},
		// 用户
		userInfo: {
			// 用户信息
			data: {},
			// 是否登录
			isLogin: false,
			// 权限列表
	  	  	permissions: [],
			// 初始化权限标记
			permissionsInit: false,
		},
		// 系统配置
		systemConfig: {}
  	}),
  	actions: {
		/**
		 * 获取菜单树
		 *
		 * @returns 菜单树
		 */
		async getMenuTree() {
			console.log(1)
			// 获取菜单树
			const resp = await getRoleMenuTree()
			if (resp.success) {
				this.menu.menuTree = resp.data || []
			} else {
				console.error('获取菜单树失败 => ', resp.Msg)
			}
			return this.menu.menuTree
		},
		/**
		 * 获取用户信息
		 *
		 * @returns 用户信息
		 */
  	  	async getUserInfo() {
			if (this.userInfo.isLogin) {
				return this.userInfo
			}

			// 获取登录用户信息
			const loginInfoResp = await getLoginInfo()

			if (!loginInfoResp.success) {
				this.isLogin = false
				message.error('权限认证失败，请重新登录')
				return this.userInfo
			}

			this.userInfo.data = loginInfoResp.data
			this.userInfo.isLogin = true

			// 获取权限信息
  	  	  	const permissionResp = await getPermissionKeyList()

			if (permissionResp.data && permissionResp.data.length > 0) {
				this.userInfo.permissions = permissionResp.data
			} else {
  	  	  		this.userInfo.permissions = []
			}
			this.permissionsInit = true

			console.log('后台用户 => ', this.userInfo.data)
			// console.log('权限 =>', this.userInfo.permissions)
	      	setPermissions(this.userInfo.permissions)
			return this.userInfo
  	  	},
		/**
		 * 清空用户信息
		 */
		clearUserInfo() {
			this.userInfo = {
				data: {},
				isLogin: false,
		  	  	permissions: [],
				permissionsInit: false,
			}
		},
		/**
		 * 获取系统配置
		 */
		async getSystemConfig() {
			if (this.systemConfig && Object.keys(this.systemConfig).length > 0) {
				return this.systemConfig
			}

			const resp = await getConfigMap([
					// 默认系统全局配置
					'ls-defaultSystemGlobalConfig',
					// 后台名称
					'ls-backendName',
					// 后台logo
					'ls-backendLogo',
					// 后台页脚内容
					'ls-backendFooterContent',
				])

			if (resp.success) {
				this.systemConfig = resp.data
			} else {
				message.error(resp.msg)
			}
			return this.systemConfig
		}
  	}
})
