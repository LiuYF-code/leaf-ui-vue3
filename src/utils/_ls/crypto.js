const AES_KEY = import.meta.env.VITE_APP_LS_AES_KEY
const RSA_PUBLIC_KEY = import.meta.env.VITE_APP_LS_RSA_PUBLIC_KEY
const RSA_PRIVATE_KEY = import.meta.env.VITE_APP_LS_RSA_PRIVATE_KEY
const iv = '1234567887654321'

// 工具：Base64 <-> Uint8Array
const b64ToU8 = (b64) => {
	if (typeof b64 !== 'string' || b64.length === 0) return null
	// 标准 Base64 只允许这些字符，且长度必须是 4 的倍数
	if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) return null
	if (b64.length % 4 !== 0) return null
	try {
		const bin = atob(b64)
		const u8 = new Uint8Array(bin.length)
		for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i)
		return u8
	} catch {
		return null
	}
}

const u8ToB64 = (u8) => btoa(String.fromCharCode(...u8))
const u8ToHex = (u8) =>
	Array.from(u8)
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('')

// 工具：将 AES_KEY 补齐到合法长度（模拟 CryptoJS 行为）
function getPaddedKeyBytes(keyStr) {
	const raw = new TextEncoder().encode(keyStr)
	let len = 16
	if (raw.length > 16 && raw.length <= 24) len = 24
	else if (raw.length > 24 && raw.length <= 32) len = 32
	const padded = new Uint8Array(len)
	padded.set(raw.slice(0, len))
	return padded
}

// 工具：剥离 PEM 头尾并转成 Uint8Array
function pemToU8(pem) {
	const cleaned = pem
		.replace(/-----BEGIN [A-Z ]+-----/, '')
		.replace(/-----END [A-Z ]+-----/, '')
		.replace(/\s+/g, '')
	return b64ToU8(cleaned)
}

// ========== AES（仅 CBC 模式可用） ==========
/**
 * AES 加密(CBC, 随机 IV, 输出 Base64(IV + 密文))
 * @param {*} text 需要加密的字符串
 * @returns 加密后的字符串
 */
export const aesEncryptCBC = async (text) => {
	const iv = crypto.getRandomValues(new Uint8Array(16))
	const key = await crypto.subtle.importKey(
		'raw',
		getPaddedKeyBytes(AES_KEY),
		{ name: 'AES-CBC' },
		false,
		['encrypt']
	)
	const cipher = await crypto.subtle.encrypt(
		{ name: 'AES-CBC', iv },
		key,
		new TextEncoder().encode(text)
	)
	const cipherU8 = new Uint8Array(cipher)
	const combined = new Uint8Array(iv.length + cipherU8.length)
	combined.set(iv)
	combined.set(cipherU8, iv.length)
	return u8ToB64(combined)
}

/**
 * AES 解密(CBC, 随机 IV, 输入 Base64(IV + 密文))
 * @param {*} cipherBase64 需要解密的字符串
 * @returns 解密后的字符串
 */
export const aesDecryptCBC = async (cipherBase64) => {
	const combined = b64ToU8(cipherBase64)
	if (!(combined instanceof Uint8Array) || combined.length < 16) return null

	const iv = combined.slice(0, 16)
	const cipherBytes = combined.slice(16)

	try {
		const key = await crypto.subtle.importKey(
			'raw',
			getPaddedKeyBytes(AES_KEY),
			{ name: 'AES-CBC' },
			false,
			['decrypt']
		)
		const plain = await crypto.subtle.decrypt(
			{ name: 'AES-CBC', iv },
			key,
			cipherBytes
		)
		return new TextDecoder().decode(plain)
	} catch {
		return null
	}
}

/**
 * AES 加密(CBC, 指定iv)
 * @param {*} text 需要加密的字符串
 * @param {*} iv iv
 * @returns 加密后的字符串
 */
export const aesEncryptCBCIV = async (text, iv) => {
	const key = await crypto.subtle.importKey(
		'raw',
		getPaddedKeyBytes(AES_KEY),
		{ name: 'AES-CBC' },
		false,
		['encrypt']
	)
	const cipher = await crypto.subtle.encrypt(
		{ name: 'AES-CBC', iv: new TextEncoder().encode(iv) },
		key,
		new TextEncoder().encode(text)
	)
	return u8ToB64(new Uint8Array(cipher))
}

/**
 * AES 解密(CBC 指定iv)
 * @param {*} cipherBase64 需要解密的字符串
 * @param {*} iv iv
 * @returns 解密后的字符串
 */
export const aesDecryptCBCIV = async (cipherBase64, iv) => {
	const cipherBytes = b64ToU8(cipherBase64)
	if (!(cipherBytes instanceof Uint8Array)) return null
	try {
		const key = await crypto.subtle.importKey(
			'raw',
			getPaddedKeyBytes(AES_KEY),
			{ name: 'AES-CBC' },
			false,
			['decrypt']
		)
		const plain = await crypto.subtle.decrypt(
			{ name: 'AES-CBC', iv: new TextEncoder().encode(iv) },
			key,
			cipherBytes
		)
		return new TextDecoder().decode(plain)
	} catch {
		return null
	}
}

// ========== RSA（OAEP + SHA-256） ==========
/**
 * RSA加密
 * @param {*} data 明文
 * @returns
 */
export const rsaEncrypt = async (data) => {
	const publicKey = await crypto.subtle.importKey(
		'spki',
		pemToU8(RSA_PUBLIC_KEY),
		{ name: 'RSA-OAEP', hash: 'SHA-256' },
		false,
		['encrypt']
	)
	const cipher = await crypto.subtle.encrypt(
		{ name: 'RSA-OAEP' },
		publicKey,
		new TextEncoder().encode(data)
	)
	return u8ToHex(new Uint8Array(cipher))
}

// /**
//  * RSA解密
//  * @param {*} cipherBase64 密文
//  * @returns
//  */
// export const rsaDecrypt = async (cipherHex) => {
// 	const cipherBytes = hexToU8(cipherHex)
// 	if (!(cipherBytes instanceof Uint8Array)) return null

// 	try {
// 		const privateKey = await crypto.subtle.importKey(
// 			'pkcs8',
// 			pemToU8(RSA_PRIVATE_KEY),
// 			{ name: 'RSA-OAEP', hash: 'SHA-256' },
// 			false,
// 			['decrypt']
// 		)
// 		const plain = await crypto.subtle.decrypt(
// 			{ name: 'RSA-OAEP' },
// 			privateKey,
// 			cipherBytes
// 		)
// 		return new TextDecoder().decode(plain)
// 	} catch {
// 		return null
// 	}
// }
