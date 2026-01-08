export function useWithdrawalAmountViewModel(MAX, MIN, accountInfo) {
  function isValidAmount(s: string) {
    if (!s || s === '.' || s === '0' || s === '0.' || s.endsWith('.')) return false
    return /^(0|[1-9]\d*)(\.\d{1,2})?$/.test(s) && Number(s) > 0
  }
  function withinMax(s: string) {
    const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
    return !Number.isNaN(n) && n <= MAX
  }

  function currentAmount(s: string) {
    const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
    const amount = accountInfo.value.amount || 0
    return !Number.isNaN(n) && n <= amount
  }

  function withinMin(s: string) {
    const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
    return Number.isFinite(n) && n >= MIN
  }

  function appendKey(cur: string, key: string, maxDecimals = 2) {
    key = String(key)
    if (!/^[0-9.]$/.test(key)) return cur
    if (key === '.') {
      if (!cur) return '0.'
      if (cur.includes('.')) return cur
      return cur + '.'
    }
    let next: string
    if (!cur) next = key === '0' ? '0' : key
    else if (cur === '0') next = key
    else {
      const dot = cur.indexOf('.')
      if (dot !== -1) {
        const decLen = cur.length - dot - 1
        if (decLen >= maxDecimals) return cur
      }
      next = cur + key
    }
    const cmp = Number((next.endsWith('.') ? next.slice(0, -1) : next) || '0')
    if (cmp > MAX) return cur
    return next
  }

  function isAvailableAmount(s: string) {
    const availableAmount = accountInfo.value.availableAmount || 0
    const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
    return Number.isFinite(n) && n <= availableAmount
  }

  return { isValidAmount, withinMax, currentAmount, withinMin, appendKey, isAvailableAmount }
}
