import CryptoJS from 'crypto-js'

// AES密钥 长度为16/24/32位
const AES_KEY = '1234567887654321'
// 偏移量（16位）
const iv = '1234567887654321'

/**
 * AES加密
 *
 * @param {*} text 明文
 * @returns 密文
 */
export const aesEncrypt = (text) => {
	return CryptoJS.AES.encrypt(text, CryptoJS.enc.Utf8.parse(AES_KEY), {
		mode: CryptoJS.mode.ECB,
		padding: CryptoJS.pad.Pkcs7
	}).toString()
}

/**
 * AES解密
 *
 * @param {*} text 密文
 * @returns 明文
 */
export const aesDecrypt = (text) => {
	let decrypted = CryptoJS.AES.decrypt(text, CryptoJS.enc.Utf8.parse(AES_KEY), {
		mode: CryptoJS.mode.ECB,
		padding: CryptoJS.pad.Pkcs7
	})
  	return decrypted.toString(CryptoJS.enc.Utf8)
}

/**
 * AES加密（CBC模式）
 *
 * @param {*} text 明文
 * @returns 密文
 */
export const aesEncryptCBC = (text) => {
	return CryptoJS.AES.encrypt(text, CryptoJS.enc.Utf8.parse(AES_KEY), {
		iv: CryptoJS.enc.Utf8.parse(iv),
		mode: CryptoJS.mode.CBC,
		padding: CryptoJS.pad.Pkcs7
	}).toString()
}

/**
 * AES解密（CBC模式）
 *
 * @param {*} text 密文
 * @returns 明文
 */
export const aesDecryptCBC = (text) => {
	let decrypted = CryptoJS.AES.decrypt(text, CryptoJS.enc.Utf8.parse(AES_KEY), {
		iv: CryptoJS.enc.Utf8.parse(iv),
		mode: CryptoJS.mode.CBC,
		padding: CryptoJS.pad.Pkcs7
	})
  	return decrypted.toString(CryptoJS.enc.Utf8)
}
