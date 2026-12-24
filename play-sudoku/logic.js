// The steps behind a hint. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
// hint(values) looks for the next number a person can prove, and says why. It never looks at the answer.
const Logic = (() => {
  const all = [...Array(9).keys()], bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n }, num = m => Math.log2(m) + 1
  const UNITS = [...all.map(b => ({ kind: 'box', n: b, cells: all.map(i => (Math.floor(b / 3) * 3 + Math.floor(i / 3)) * 9 + b % 3 * 3 + i % 3) })),
    ...all.map(r => ({ kind: 'row', n: r, cells: all.map(c => r * 9 + c) })), ...all.map(c => ({ kind: 'column', n: c, cells: all.map(r => r * 9 + c) }))]
  const PEERS = all.flatMap(r => all.map(c => r * 9 + c)).map(i => [...new Set(UNITS.filter(u => u.cells.includes(i)).flatMap(u => u.cells))].filter(p => p !== i))
  const candidates = v => v.map((x, i) => x ? 0 : PEERS[i].reduce((m, p) => v[p] ? m & ~(1 << v[p] - 1) : m, 511))
  const spots = (cand, u, m) => u.cells.filter(i => cand[i] & m)
  function single(cand) { // the easiest kinds first: one place in a box, a row or a column, then one number for a square
    for (const u of UNITS) for (const d of all) { const s = spots(cand, u, 1 << d); if (s.length === 1) return { cell: s[0], number: d + 1, why: 'place', unit: u } }
    for (let i = 0; i < 81; i++) if (bits(cand[i]) === 1) return { cell: i, number: num(cand[i]), why: 'only' }
    return null
  }
  // Every step says what it rests on. use() returns the squares it changes, or null when its ground is not there.
  const STEPS = {
    locked: ({ u, v, d }, cand) => { const s = spots(cand, u, 1 << d); if (s.length < 2 || !s.every(i => v.cells.includes(i))) return null; return v.cells.filter(i => !u.cells.includes(i) && cand[i] & 1 << d).map(i => [i, cand[i] & ~(1 << d)]) },
    pair: ({ u, a, b }, cand) => { if (cand[a] !== cand[b] || bits(cand[a]) !== 2) return null; return u.cells.filter(i => i !== a && i !== b && cand[i] & cand[a]).map(i => [i, cand[i] & ~cand[a]]) },
    hidden: ({ u, d, e }, cand) => { const s = spots(cand, u, 1 << d), t = spots(cand, u, 1 << e), m = 1 << d | 1 << e; if (s.length !== 2 || s.join() !== t.join()) return null; return s.filter(i => cand[i] !== m).map(i => [i, m]) }
  }
  const use = (step, cand) => { const c = STEPS[step.kind](step, cand); if (!c || !c.length) return false; for (const [i, m] of c) cand[i] = m; return true }
  function* ideas(cand) {
    for (const u of UNITS) for (const v of UNITS) if (u !== v && u.cells.filter(i => v.cells.includes(i)).length === 3) for (const d of all) yield { kind: 'locked', u, v, d }
    for (const u of UNITS) for (const a of u.cells) if (bits(cand[a]) === 2) for (const b of u.cells) if (a < b && cand[a] === cand[b]) yield { kind: 'pair', u, a, b }
    for (const u of UNITS) for (const d of all) for (let e = d + 1; e < 9; e++) yield { kind: 'hidden', u, d, e }
  }
  function hint(values) {
    const start = candidates(values), easy = single(start); if (easy) return { ...easy, steps: [] }
    const cand = [...start]; let steps = [], found = null
    while (!found) {
      let step = null; for (const s of ideas(cand)) if (use(s, cand)) { step = s; break }
      if (!step) return null
      const own = { ...step }; if (step.kind === 'hidden') own.cells = spots(cand, step.u, 1 << step.d); if (step.kind === 'pair') own.numbers = all.filter(d => cand[step.a] >> d & 1)
      steps.push(own); found = single(cand)
    }
    for (let k = steps.length - 1; k >= 0; k--) { // leave out what the hint does not need
      const fewer = steps.filter((_, i) => i !== k), c = [...start]
      if (fewer.every(s => use(s, c))) { const f = single(c); if (f) { steps = fewer; found = f } }
    }
    return { ...found, steps }
  }
  // How far to scroll so that the marked squares and the message stand in the window together: with the whole grid when that fits, else without. Heights are measured from the top of the window.
  const move = (height, grid, high, low) => {
    if (high >= 0 && low <= height) return 0
    const top = [Math.min(grid, high), high].find(t => low - t <= height - 16) ?? high
    return top - 8
  }
  return { hint, candidates, UNITS, PEERS, move }
})()
if (typeof module !== 'undefined') module.exports = Logic
