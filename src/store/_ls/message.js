import { defineStore } from 'pinia'

// 接口
import { getMyMessageCount } from '@/api/backend/_ls/systemManage/message'

export const useMessageStore = defineStore('message', {
	state: () => ({
		// 未读消息数量
		unreadCount: 0,
		// 消息总数
		totalCount: 0,
		// 当前会话中已确认已读的消息 ID
		readIds: [],
		// 最近一次数量请求的序号，用于避免旧请求覆盖新结果
		countRequestId: 0,
	}),
	actions: {
		/**
		 * 获取未读消息数量
		 *
		 * @returns 接口响应
		 */
		async fetchUnreadCount() {
			const requestId = ++this.countRequestId
			const resp = await getMyMessageCount()

			// 只采用最后一次发起的请求结果
			if (requestId !== this.countRequestId) {
				return resp
			}

			if (resp.success) {
				const unread = Number(resp.data?.unread)
				const total = Number(resp.data?.total)

				if (Number.isFinite(unread) && unread >= 0) {
					this.unreadCount = Math.floor(unread)
				}

				if (Number.isFinite(total) && total >= 0) {
					this.totalCount = Math.floor(total)
				}
			}

			return resp
		},
		/**
		 * 确认消息已读，并同步未读数量和消息列表
		 *
		 * @param {string|number} id 消息 ID
		 * @returns 未读数量接口响应
		 */
		async confirmRead(id) {
			if (id === null || id === undefined) {
				return null
			}

			const messageId = String(id)

			if (!this.readIds.includes(messageId)) {
				this.readIds.push(messageId)
			}

			return await this.fetchUnreadCount()
		},
		/**
		 * 清空消息状态
		 */
		reset() {
			this.countRequestId++
			this.unreadCount = 0
			this.totalCount = 0
			this.readIds = []
		},
	},
})
