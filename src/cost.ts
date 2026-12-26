export interface Car { name: string; price: number; down: number; /** Yearly loan rate, in percent. */ apr: number; /** Loan length in months. */ term: number; fuel: 'gas' | 'electric'; /** Litres or kilowatt-hours for 100 km. */ use: number; insurance: number; upkeep: number; /** Percent of its value lost in the first year, then in each year after. */ first: number; later: number }
export interface Life { years: number; km: number; gas: number; power: number; /** Sales tax, in percent. */ tax: number }
export interface Bill { lost: number; tax: number; interest: number; fuel: number; insurance: number; upkeep: number; total: number; monthly: number; perKm: number; payment: number; worth: number; owing: number; /** Money that leaves your account in a normal month while the loan runs. */ out: number }

/** The fixed monthly payment that clears a loan. */
export const payment = (loan: number, apr: number, months: number) => { if (loan <= 0 || months <= 0) return 0; const r = apr / 1200; return r ? (loan * r) / (1 - (1 + r) ** -months) : loan / months }
/** What's still owed after some monthly payments. */
export function owing(loan: number, apr: number, months: number, paid: number) { if (loan <= 0 || paid >= months) return 0; const r = apr / 1200, p = payment(loan, apr, months); return r ? loan * (1 + r) ** paid - (p * ((1 + r) ** paid - 1)) / r : loan - p * paid }
export const worth = (c: Car, years: number) => (years <= 0 ? c.price : c.price * (1 - c.first / 100) * (1 - c.later / 100) ** (years - 1))

/** Everything a car costs from the day you buy it to the day you sell it. */
export function bill(c: Car, l: Life): Bill {
  const n = Math.max(1, l.years), tax = (c.price * l.tax) / 100, loan = Math.max(0, c.price + tax - c.down), months = Math.min(n * 12, c.term), p = payment(loan, c.apr, c.term), left = owing(loan, c.apr, c.term, n * 12)
  const interest = c.term > 0 ? p * months + left - loan : 0, w = worth(c, n), fuel = (l.km / 100) * c.use * (c.fuel === 'gas' ? l.gas : l.power) * n, insurance = c.insurance * n, upkeep = c.upkeep * n, lost = c.price - w, total = lost + tax + interest + fuel + insurance + upkeep
  return { lost, tax, interest, fuel, insurance, upkeep, total, monthly: total / n / 12, perKm: l.km > 0 ? total / (l.km * n) : NaN, payment: p, worth: w, owing: left, out: p + (fuel + insurance + upkeep) / n / 12 }
}
/** Where a straight line through two values crosses zero, or null if it never does in range. */
const cross = (f: (x: number) => number, max: number) => { const a = f(0), b = f(max); if (a === b || a * b > 0) return null; return (-a / (b - a)) * max }
export interface Tips { /** Kilometres a year at which the two cost the same. */ km: number | null; /** Gas price at which they cost the same. */ gas: number | null; /** What the dearer car's price would have to be to match. */ price: number | null }
export function tips(a: Car, b: Car, l: Life): Tips {
  const gap = (k: Partial<Life>) => bill(a, { ...l, ...k }).total - bill(b, { ...l, ...k }).total, [hi, lo] = gap({}) >= 0 ? [a, b] : [b, a], goal = bill(lo, l).total, at = (p: number) => bill({ ...hi, price: p }, l).total; let price: number | null = null
  if (at(0) < goal) { let x = 0, y = hi.price; for (let i = 0; i < 60; i++) { const m = (x + y) / 2; if (at(m) > goal) y = m; else x = m } price = x }
  return { km: cross((km) => gap({ km }), 80000), gas: cross((gas) => gap({ gas }), 5), price }
}
/** The total if you sold after each number of years, up to `max`. */
export const over = (c: Car, l: Life, max = 12) => Array.from({ length: max }, (_, i) => bill(c, { ...l, years: i + 1 }).total)
