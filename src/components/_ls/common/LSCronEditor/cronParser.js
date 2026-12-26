
/**
 * Quartz Cron 表达式解析工具
 *
 * 支持：
 * 6 位：秒 分 时 日 月 周
 * 7 位：秒 分 时 日 月 周 年
 */

const FIELD_CONFIG = [
  	{ key: 'second', name: '秒', min: 0, max: 59 },
  	{ key: 'minute', name: '分钟', min: 0, max: 59 },
  	{ key: 'hour', name: '小时', min: 0, max: 23 },
  	{ key: 'day', name: '日', min: 1, max: 31 },
  	{ key: 'month', name: '月', min: 1, max: 12 },
  	{ key: 'week', name: '周', min: 1, max: 7 },
  	{ key: 'year', name: '年', min: 1970, max: 2999 }
]

/**
 * 解析 Cron 表达式
 */
export const parseCron = (expression) => {
  	if (!expression || typeof expression !== 'string') {
  	  	throw new Error('Cron 表达式不能为空')
  	}

  	const parts = expression.trim().split(/\s+/)

  	if (![6, 7].includes(parts.length)) {
  	  	throw new Error('Quartz Cron 表达式必须为 6 位或 7 位')
  	}

  	const fields = {}

  	FIELD_CONFIG.forEach((field, index) => {
  	  	if (index >= parts.length) {
			return
		}

  	  	fields[field.key] = {
  	  	  	...field,
  	  	  	value: parts[index]
  	  	}
  	})

  	const result = {
  	  	fields,
  	  	expression: parts.join(' '),
  	}
  	validateCron(result.expression)
  	return result
}

/**
 * 生成 Cron 表达式
 */
export const buildCron = (fields) => {
  	const keys = [
  	  	'second',
  	  	'minute',
  	  	'hour',
  	  	'day',
  	  	'month',
  	  	'week',
		'year'
  	]

  	const values = keys.map(key => {
  	  	const value = fields[key]?.value ?? fields[key]

  	  	if (value === undefined || value === null || value === '') {
  	  	  	throw new Error(`${key} 字段不能为空`)
  	  	}

  	  	return String(value).trim()
  	})

  	const expression = values.join(' ')
  	validateCron(expression)
  	return expression
}

// 基础 Cron 语法校验
export const validateCron = (expression) => {
  	const parts = expression.trim().split(/\s+/)

  	if (![6, 7].includes(parts.length)) {
  	  	throw new Error('Cron 表达式必须为 6 位或 7 位')
  	}

	// 定义范围
  	const ranges = [
		// 秒
  	  	[0, 59],
		// 分钟
  	  	[0, 59],
		// 小时
  	  	[0, 23],
		// 日
  	  	[1, 31],
		// 月
  	  	[1, 12],
		// 周
  	  	[1, 7],
		// 年
  	  	[1970, 2099]
  	]

  	parts.forEach((value, index) => {
  	  	const fieldName = FIELD_CONFIG[index].name

  	  	if (!value) {
  	  	  	throw new Error(`${fieldName}字段不能为空`)
  	  	}

  	  	// 日和周允许 ?
  	  	if (value === '?') {
  	  	  	if (![3, 5].includes(index)) {
  	  	  	  	throw new Error(`${fieldName}字段不允许使用 ?`)
  	  	  	}
  	  	  	return
  	  	}

  	  	// 基础字符校验
  	  	if (!/^[\dA-Za-z*,/?#LW-]+$/.test(value)) {
  	  	  	throw new Error(`${fieldName}字段包含非法字符`)
  	  	}

  	  	// 检查数值范围（基础数值、范围和步长）
  	  	const { min, max } = ranges[index]
  	  	const numericParts = value.match(/\d+/g) || []

  	  	for (const num of numericParts) {
  	  	  	const n = Number(num)

  	  	  	if (n < min || n > max) {
  	  	  	  	throw new Error(`${fieldName}字段数值 ${n} 超出范围 ${min}-${max}`)
  	  	  	}
  	  	}
  	})

  	// Quartz 要求日和周通常有且只有一个指定为 ?
  	const day = parts[3]
  	const week = parts[5]

  	if ((day === '?') === (week === '?')) {
  	  	throw new Error('日和周字段必须且只能有一个使用 ?')
  	}
  	return true
}

export { FIELD_CONFIG }
