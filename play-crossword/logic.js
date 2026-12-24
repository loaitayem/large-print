// Reads a crossword grid. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
const Logic = (() => {
  const read = ({ rows, across, down }) => { // every answer with its number, its squares and its clue, in the order of the numbers
    const w = rows[0].length, h = rows.length, at = (r, c) => rows[r]?.[c] && rows[r][c] !== '.', out = { across: [], down: [] }, numbers = {}; let n = 0
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (at(r, c)) for (const [k, y, x] of [['across', 0, 1], ['down', 1, 0]]) if (!at(r - y, c - x) && at(r + y, c + x)) {
      const i = r * w + c; numbers[i] ??= ++n; const cells = []; for (let a = r, b = c; at(a, b); a += y, b += x) cells.push(a * w + b)
      out[k].push({ way: k, number: numbers[i], cells, clue: (k === 'across' ? across : down)[out[k].length] })
    }
    return { w, h, numbers, answer: rows.join(''), entries: [...out.across, ...out.down] }
  }
  const near = ({ w, h, answer }, r, c) => { // the letter square nearest to a touch, or -1 when none is close: small squares forgive a finger
    let best = -1, d = 1.3; for (let i = 0; i < w * h; i++) if (answer[i] !== '.') { const e = Math.hypot(Math.max(0, Math.abs(Math.floor(i / w) + .5 - r) - .5), Math.max(0, Math.abs(i % w + .5 - c) - .5)); if (e < d) { d = e; best = i } }
    return best
  }
  // How far to scroll so that the marked squares, the clue and the letter buttons stand in the window together: with the whole grid when that fits, else without.
  const move = (height, grid, high, low) => {
    if (high >= 0 && low <= height) return 0
    const top = [Math.min(grid, high), high].find(t => low - t <= height - 16) ?? high
    return top - 8
  }
  return { read, near, move }
})()
if (typeof module !== 'undefined') module.exports = Logic
