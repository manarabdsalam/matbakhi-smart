// حسابات تجريبية محفوظة في المتصفح. مش بديل عن سيرفر: أي حد معاه الجهاز يقدر يوصل للبيانات.
// لما يبقى فيه backend، بدّل signUp و signIn بطلبات API وسيب باقي الموقع زي ما هو.

const ACCOUNTS = 'matbakhi.accounts'
const SESSION = 'matbakhi.session'
const USER_DATA = ['pantry', 'shopping', 'cart', 'favorites']
const ITERATIONS = 210_000

export class AuthError extends Error {}

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => Uint8Array.from(hex.match(/../g), (x) => parseInt(x, 16))

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations: ITERATIONS },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

// role: "buyer" أو "seller"، والبائع له kitchen و area
const publicUser = ({ id, name, email, role = 'buyer', kitchen, area }) => ({ id, name, email, role, kitchen, area })
const sellerFields = ({ kitchen, area }) => ({ role: 'seller', kitchen: kitchen.trim(), area: area.trim() })
const normalizeEmail = (email) => email.trim().toLowerCase()

export const dataKey = (name, userId) => (userId ? `matbakhi.${name}.${userId}` : `matbakhi.${name}`)

// اللي اتضاف قبل الدخول بينتقل للحساب، لو الحساب لسه فاضي في الجزء ده
function moveGuestData(userId) {
  const isEmpty = (value) => !value || Object.keys(value).length === 0
  for (const name of USER_DATA) {
    const guest = read(dataKey(name), null)
    if (isEmpty(guest) || !isEmpty(read(dataKey(name, userId), null))) continue
    write(dataKey(name, userId), guest)
    localStorage.removeItem(dataKey(name))
  }
}

function startSession(account) {
  moveGuestData(account.id)
  write(SESSION, account.id)
  return publicUser(account)
}

export function currentUser() {
  const id = read(SESSION, null)
  const account = read(ACCOUNTS, []).find((a) => a.id === id)
  return account ? publicUser(account) : null
}

export async function signUp({ name, email, password, role, kitchen, area }) {
  const normalized = normalizeEmail(email)
  const exists = () => read(ACCOUNTS, []).some((a) => a.email === normalized)
  if (exists()) throw new AuthError('emailTaken')
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const hash = await hashPassword(password, salt)
  if (exists()) throw new AuthError('emailTaken')
  const account = { id: crypto.randomUUID(), name: name.trim(), email: normalized, salt, hash, ...(role === 'seller' ? sellerFields({ kitchen, area }) : { role: 'buyer' }) }
  write(ACCOUNTS, [...read(ACCOUNTS, []), account])
  return startSession(account)
}

export async function signIn({ email, password }) {
  const account = read(ACCOUNTS, []).find((a) => a.email === normalizeEmail(email))
  if (!account || (await hashPassword(password, account.salt)) !== account.hash) throw new AuthError('badCredentials')
  return startSession(account)
}

export function openKitchen(userId, details) {
  const accounts = read(ACCOUNTS, []).map((a) => (a.id === userId ? { ...a, ...sellerFields(details) } : a))
  write(ACCOUNTS, accounts)
  return currentUser()
}

export function signOut() {
  localStorage.removeItem(SESSION)
}
