/**
 * AES-256 encryption layer for credential vault
 * Zero plaintext storage — all sensitive fields encrypted before DB write
 */
import CryptoJS from 'crypto-js'

const getKey = (): string => {
  const key = process.env.ENCRYPTION_SECRET
  if (!key || key.length < 32) throw new Error('ENCRYPTION_SECRET must be 32+ characters')
  return key
}

export function encrypt(plaintext: string): string {
  const key = getKey()
  const salt = CryptoJS.lib.WordArray.random(16)
  const iv   = CryptoJS.lib.WordArray.random(16)
  const derivedKey = CryptoJS.PBKDF2(key, salt, { keySize: 256/32, iterations: 100000, hasher: CryptoJS.algo.SHA256 })
  const encrypted  = CryptoJS.AES.encrypt(plaintext, derivedKey, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
  // Encode: salt(hex):iv(hex):ciphertext(base64)
  return `${salt.toString()}:${iv.toString()}:${encrypted.ciphertext.toString(CryptoJS.enc.Base64)}`
}

export function decrypt(cipherString: string): string {
  const key = getKey()
  const [saltHex, ivHex, cipherB64] = cipherString.split(':')
  if (!saltHex || !ivHex || !cipherB64) throw new Error('Invalid cipher format')
  const salt       = CryptoJS.enc.Hex.parse(saltHex)
  const iv         = CryptoJS.enc.Hex.parse(ivHex)
  const derivedKey = CryptoJS.PBKDF2(key, salt, { keySize: 256/32, iterations: 100000, hasher: CryptoJS.algo.SHA256 })
  const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext: CryptoJS.enc.Base64.parse(cipherB64) })
  const decrypted  = CryptoJS.AES.decrypt(cipherParams, derivedKey, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
  return decrypted.toString(CryptoJS.enc.Utf8)
}

export function hashApiKey(apiKey: string): string {
  return CryptoJS.SHA256(apiKey).toString()
}

export function generateSecureToken(length = 32): string {
  const array = new Uint8Array(length)
  if (typeof window !== 'undefined') {
    window.crypto.getRandomValues(array)
  } else {
    // Node.js
    const { randomBytes } = require('crypto')
    return randomBytes(length).toString('hex')
  }
  return Array.from(array).map(b => b.toString(16).padStart(2,'0')).join('')
}
