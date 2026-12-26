// 字符串工具
export const StringUtils = {
	/**
	 * 判断字符串是否为空
	 *
	 * @param {string} str 字符串
	 * @returns {boolean} 是否为空
	 */
	isEmpty(str) {
	    return (!str || str === '') && str !== 0
	},
	isNotEmpty(str) {
	    return !this.isEmpty(str)
	},
}

// 对象工具
export const ObjectUtils = {
	/**
	 * 判断对象是否为空
	 *
	 * @param {Object} obj 对象
	 * @returns {boolean} 是否为空
	 */
	isEmpty(obj) {
		return !obj || JSON.stringify(obj) === '{}' || JSON.stringify(obj) === '[]'
	},
	isNotEmpty(obj) {
		return !this.isEmpty(obj)
	}
}

// 数组工具
export const ArrayUtils = {
	/**
	 * 判断数组是否为空
	 *
	 * @param {Array} arr 数组
	 * @returns {boolean} 是否为空
	 */
	isEmpty(arr) {
		return !arr || arr.length === 0
	},
	isNotEmpty(arr) {
		return !this.isEmpty(arr)
	}
}

/**
 * 防抖函数
 * 可以在第一次调用时立即执行，然后在指定的延迟时间内不再执行，直到延迟时间结束后再次触发时才会执行
 *
 * @param {*} func 防抖函数
 * @param {*} delay 延迟时间，单位毫秒
 * @param {*} immediate 是否立即执行，默认为 false
 * @returns
 */
export const debounce = (func, delay, immediate) => {
   	let timer
   	return function() {
       	if (timer) clearTimeout(timer)
       	if (immediate) {
       	    let firstRun = !timer
       	    timer = setTimeout(() => {
       	        timer = null
       	    }, delay)
       	    if (firstRun) {
       	        func.apply(this, arguments)
       	    }
       	} else {
       	    timer = setTimeout(() => {
       	        func.apply(this, arguments)
       	    }, delay)
       	}
   }
}
