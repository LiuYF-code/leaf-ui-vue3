<script>
import { menuTree } from '@/router/routes/backend'
import router from '@/router'

export default {
  async created() {
    const { params, query } = this.$route
    const { path } = params

	if (!path || path === '') {
		// 跳转到第一个菜单
		const findFirst = (menus) => {
			for (const menu of menus) {
				if (menu.type === '2' && menu.isShow === '1') {
					return menu
				} else if (menu.child_menu && menu.child_menu.length) {
					return findFirst(menu.child_menu)
				}
			}
		}

		const first = findFirst(menuTree)

		if (!first) {
			return
		}

		const firstPath = first.url || '/backend/404'
    	router.replace({ path: firstPath, query })
	} else {
    	router.replace({ path: path, query })
	}
  },
  render: function() {
    return null // avoid warning message
  }
}
</script>
