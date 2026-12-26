import { describe, expect, it } from 'vitest'
import { bill, over, owing, payment, tips, worth, type Car, type Life } from '../src/cost'
const life: Life = { years: 5, km: 18000, gas: 1.5, power: 0.15, tax: 13 }, car = (o: Partial<Car> = {}): Car => ({ name: 'A', price: 30000, down: 3000, apr: 6, term: 60, fuel: 'gas', use: 7, insurance: 1800, upkeep: 700, first: 20, later: 13, ...o })
describe('the loan', () => {
  it('matches published payments', () => { expect(payment(30000, 6, 60)).toBeCloseTo(579.98, 2); expect(payment(200000, 5, 360)).toBeCloseTo(1073.64, 2); expect(payment(12000, 0, 48)).toBe(250); expect(payment(0, 6, 60)).toBe(0) })
  it('is cleared by its last payment, month by month', () => { let b = 27000; const p = payment(b, 7.5, 72); for (let m = 1; m <= 72; m++) { b = b * (1 + 0.075 / 12) - p; expect(owing(27000, 7.5, 72, m)).toBeCloseTo(b, 5) } expect(b).toBeCloseTo(0, 5) })
})
describe('the bill', () => {
  it('equals the money that really changes hands', () => { for (const o of [{}, { term: 84 }, { term: 24 }, { apr: 0 }, { down: 50000 }]) for (const years of [1, 3, 5, 9]) { const c = car(o), l = { ...life, years }, b = bill(c, l), price = c.price * 1.13, down = Math.min(c.down, price), paid = b.payment * Math.min(c.term, years * 12); const cash = down + paid + b.owing - b.worth + b.fuel + b.insurance + b.upkeep; expect(b.total, JSON.stringify({ o, years })).toBeCloseTo(cash, 5) } })
  it('adds up the running costs', () => { const b = bill(car(), life); expect(b.fuel).toBeCloseTo(180 * 7 * 1.5 * 5, 6); expect(b.insurance).toBe(9000); expect(b.upkeep).toBe(3500); expect(b.tax).toBeCloseTo(3900, 6); expect(b.monthly * 60).toBeCloseTo(b.total, 6); expect(b.perKm * 90000).toBeCloseTo(b.total, 6) })
  it('uses the right fuel price', () => { expect(bill(car({ fuel: 'electric', use: 18 }), life).fuel).toBeCloseTo(180 * 18 * 0.15 * 5, 6) })
  it('drops the value fast, then slower', () => { expect(worth(car(), 0)).toBe(30000); expect(worth(car(), 1)).toBe(24000); expect(worth(car(), 2)).toBeCloseTo(20880, 6) })
  it('survives a car that is free, or never driven', () => { const b = bill(car({ price: 0, down: 0, term: 0 }), { ...life, km: 0 }); expect(b.total).toBe(12500); expect(b.perKm).toBeNaN() })
})
describe('what would change the answer', () => {
  const g = car(), e = car({ name: 'B', price: 44000, fuel: 'electric', use: 18, upkeep: 400 })
  it('finds points where the two really do cost the same', () => { const t = tips(g, e, life); for (const [k, v] of [['km', t.km], ['gas', t.gas]] as const) if (v !== null) expect(bill(g, { ...life, [k]: v }).total).toBeCloseTo(bill(e, { ...life, [k]: v }).total, 3); expect(t.km).not.toBeNull(); expect(t.price).toBeLessThan(44000); expect(bill({ ...e, price: t.price! }, life).total).toBeCloseTo(bill(g, life).total, 2) })
  it('gives the same answer whichever way round they are', () => { const a = tips(g, e, life), b = tips(e, g, life); expect(a.km).toBeCloseTo(b.km!, 4); expect(a.price).toBeCloseTo(b.price!, 4) })
  it('says so when nothing would', () => { const t = tips(g, car({ price: 40000 }), life); expect(t.km).toBeNull(); expect(t.gas).toBeNull() })
  it('costs more the longer you keep it', () => { const o = over(g, life); expect(o.length).toBe(12); for (let i = 1; i < 12; i++) expect(o[i]).toBeGreaterThan(o[i - 1]); expect(o[4]).toBe(bill(g, life).total) })
})
