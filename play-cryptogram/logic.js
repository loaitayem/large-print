// Reads a cryptogram. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
const Logic = (() => {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', FILLED = { easy: 5, medium: 3, hard: 1 }
  const read = ({ text, key, start }, level) => { // words of squares: a code letter with its answer, or a sign that stays as it is
    const answer = {}, squares = [], words = text.toUpperCase().split(' ').map((word, w) => [...word].map(ch => {
      if (!A.includes(ch)) return { sign: ch }
      const code = key[A.indexOf(ch)], s = { code, word: w, at: squares.length }; answer[code] = ch; squares.push(s); return s
    }))
    return { words, squares, answer, codes: Object.keys(answer), given: new Set([...start.slice(0, FILLED[level])].map(l => key[A.indexOf(l)])) }
  }
  // Letters kept by an earlier visit, written as pairs of code letter and answer. Anything that does not fit this puzzle is left out.
  const keep = (g, old) => { const v = {}; for (const c of g.given) v[c] = g.answer[c]; for (const [c, l] of (typeof old === 'string' ? old : '').match(/../g) || []) if (g.answer[c] && !v[c] && A.includes(l) && !Object.values(v).includes(l)) v[c] = l; return v }
  const next = (g, value, from) => { for (let i = 1; i <= g.squares.length; i++) { const k = (from + i) % g.squares.length; if (!value[g.squares[k].code]) return k } return from } // the next empty square, around the end
  // How far to scroll so that the square, the message and the letter buttons stand in the window together: with the whole sentence when that fits, else without.
  const move = (height, grid, high, low) => { if (high >= 0 && low <= height) return 0; const top = [Math.min(grid, high), high].find(t => low - t <= height - 16) ?? high; return top - 8 }
  return { read, keep, next, move }
})()
if (typeof module !== 'undefined') module.exports = Logic
