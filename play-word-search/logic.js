// Finds words in the letter grid. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
const Logic = (() => {
  const WAYS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] // right, down, down right, up right, then the same four backward
  const cells = (n, a, b) => { // the straight line from cell a to cell b, or null
    const r = Math.floor(a / n), c = a % n, y = Math.floor(b / n) - r, x = b % n - c, k = Math.max(Math.abs(y), Math.abs(x))
    if (y && x && Math.abs(y) !== Math.abs(x)) return null
    return Array.from({ length: k + 1 }, (_, i) => (r + i * Math.sign(y)) * n + c + i * Math.sign(x))
  }
  const find = (n, grid, word) => { // every place where the word stands: first cell, last cell, way
    const out = []
    for (let i = 0; i < n * n; i++) if (grid[i] === word[0]) WAYS.forEach(([y, x], way) => {
      const r = Math.floor(i / n) + y * (word.length - 1), c = i % n + x * (word.length - 1); if (r < 0 || r >= n || c < 0 || c >= n) return
      if (cells(n, i, r * n + c).every((q, k) => grid[q] === word[k])) out.push({ from: i, to: r * n + c, way })
    })
    return out
  }
  const snap = (n, a, r, c) => { // the end of the straight line from cell a that is nearest to the point (r, c), kept inside the grid
    const R = Math.floor(a / n), C = a % n, y = r - R, x = c - C, k = Math.round(Math.max(Math.abs(y), Math.abs(x))); if (!k) return a
    const t = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4, sy = Math.round(Math.sin(t)), sx = Math.round(Math.cos(t))
    let m = k; while (m && (R + sy * m < 0 || R + sy * m >= n || C + sx * m < 0 || C + sx * m >= n)) m--
    return (R + sy * m) * n + C + sx * m
  }
  // How far to scroll so that the marked squares and the message stand in the window together: with the whole grid when that fits, else without. Heights are measured from the top of the window.
  const move = (height, grid, high, low) => {
    if (high >= 0 && low <= height) return 0
    const top = [Math.min(grid, high), high].find(t => low - t <= height - 16) ?? high
    return top - 8
  }
  return { WAYS, cells, find, snap, move }
})()
if (typeof module !== 'undefined') module.exports = Logic
