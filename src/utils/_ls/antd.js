import { Modal } from 'ant-design-vue'

export function confirmModal(options) {
	return new Promise((resolve) => {
		Modal.confirm({
			...options,
			onOk: () => resolve(true),
			onCancel: () => resolve(false),
		})
	})
}
