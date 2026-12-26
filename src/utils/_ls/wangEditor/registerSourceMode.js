// wangEditor 注册菜单 - 源码模式
import { Boot } from '@wangeditor/editor'

class SourceModeMenu {
  	constructor() {
  	 	this.title = '源码'
  	 	this.tag = 'button'
		// 可选：是否总是可用，默认 false
		this.alwaysEnable = true
  	 	// 可选：放个 svg 图标
  	 	this.iconSvg =
  	 	  	'<svg viewBox="0 0 1024 1024" width="16" height="16"><path d="M320 256l-256 256 256 256 64-64-192-192 192-192zM704 256l-64 64 192 192-192 192 64 64 256-256z" fill="currentColor"/></svg>'
  	}
	getValue(editor) {
		return
	}
  	isActive(editor) {
        return editor.__sourceModeActive
    }
    isDisabled(editor) {
        return false
    }
    exec(editor) {
        editor.__sourceModeHandler?.()

		// 通知 wangEditor 更新工具栏状态
		editor.updateView()
    }
}

const menuConf = {
  key: 'sourceMode', // 全局唯一
  factory: () => new SourceModeMenu()
}

// 关键: 必须在组件 setup 之外执行，否则每次组件挂载都会重复注册报错
Boot.registerMenu(menuConf)
