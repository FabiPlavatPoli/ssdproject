const cents = (n) => Math.round(n * 100) / 100

/** Discount strategies: each takes an amount and returns what is left to pay. Add new kinds of discount here. */
const strategies = {
  none: (amount) => amount,
  percent: (amount, discount) => amount * (1 - discount.percent / 100),
}

export const applyDiscount = (amount, discount) => cents(strategies[discount ? 'percent' : 'none'](amount, discount))

/** Totals for a list of { price, quantity } lines and an optional { code, percent } discount. */
export function priceOrder(lines, discount = null) {
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  const subtotal = cents(lines.reduce((sum, l) => sum + l.price * l.quantity, 0))
  const total = applyDiscount(subtotal, discount)
  return { count, subtotal, total, discount: cents(subtotal - total) }
}

export const money = (n) => `$${Number(n).toFixed(2)}`
