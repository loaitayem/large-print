// The playable word search. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
(() => {
  const W = JSON.parse(document.getElementById('words').textContent), $ = id => document.getElementById(id), KEY = 'fabroq-word-search-1', NS = 'http://www.w3.org/2000/svg'
  const say = (k, o = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => o[x]), LEVELS = ['Easy', 'Medium', 'Hard'], COUNT = PUZZLES.themes.length, INKS = ['#ffe08a', '#bfe3c0', '#c9dcf5', '#f6cdb8', '#dccdf0']
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
  const saved = read(), games = saved.games && typeof saved.games === 'object' && !Array.isArray(saved.games) ? saved.games : {}
  let level = LEVELS.includes(saved.level) ? saved.level : 'Easy', number = saved.number >= 1 && saved.number <= COUNT ? Math.floor(saved.number) : 0
  let n, grid, words, at, found, first = -1, here = 0, drag = null, asked = null, sure = false, cells = []
  const now = new Date(), today = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % COUNT + 1
  if (!number) number = today

  const solved = () => found.length === words.length, theme = () => PUZZLES.themes[number - 1]
  const save = () => { const id = `${level}-${number}`; if (found.length || games[id]?.d) games[id] = { f: found, ...(solved() || games[id]?.d ? { d: 1 } : {}) }; else delete games[id]; try { localStorage.setItem(KEY, JSON.stringify({ level, number, games })) } catch { /* private window: play goes on, nothing is kept */ } }
  const tell = text => { $('say').textContent = text || '' }
  const quiet = () => { asked = null; sure = false }
  const line = (a, b, look) => { const l = document.createElementNS(NS, 'line'), p = i => [i % n + .5, Math.floor(i / n) + .5], [x1, y1] = p(a), [x2, y2] = p(b); for (const [k, v] of Object.entries({ x1, y1, x2: x2 + (a === b ? .001 : 0), y2, 'stroke-width': .8, 'stroke-linecap': 'round', ...look })) l.setAttribute(k, v); return l }

  function draw() {
    const marks = []; if (asked) { const r = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x: 0, y: Math.floor(at[asked.word].from / n), width: n, height: 1, fill: '#fdeccb' })) r.setAttribute(k, v); marks.push(r) }
    found.forEach((w, i) => marks.push(line(at[w].from, at[w].to, { stroke: INKS[i % INKS.length], class: 'found' })))
    if (asked?.step === 2) { const c = document.createElementNS(NS, 'circle'), i = at[asked.word].from; for (const [k, v] of Object.entries({ cx: i % n + .5, cy: Math.floor(i / n) + .5, r: .44, fill: 'none', stroke: '#b34700', 'stroke-width': .09 })) c.setAttribute(k, v); marks.push(c) }
    if (drag) marks.push(line(drag.from, drag.to, { stroke: '#0b4a8f', 'stroke-opacity': .35 })); else if (first >= 0) marks.push(line(first, first, { stroke: '#0b4a8f', 'stroke-opacity': .35 }))
    $('ink').replaceChildren(...marks)
    const held = new Set(found.flatMap(w => at[w].cells))
    cells.forEach((e, i) => { e.tabIndex = i === here ? 0 : -1; e.setAttribute('aria-selected', i === first); e.setAttribute('aria-label', `${grid[i]}, ${say('cell', { r: Math.floor(i / n) + 1, c: i % n + 1 })}` + (held.has(i) ? ', ' + W.held : '') + (asked?.step === 2 && at[asked.word].from === i ? ', ' + W.circled : '')) })
    for (const b of $('list').querySelectorAll('button')) { const f = found.includes(b.dataset.word); b.classList.toggle('got', f); b.setAttribute('aria-label', b.dataset.word + (f ? ', ' + W.held : '')); b.classList.toggle('asked', asked?.word === b.dataset.word) }
    LEVELS.forEach(l => $(l).setAttribute('aria-pressed', l === level)); $('count').value = number; named(); $('before').disabled = number <= 1; $('after').disabled = number >= COUNT; $('left').textContent = say('left', { n: found.length, all: words.length })
  }
  const named = () => { $('named').textContent = $('count').selectedOptions[0]?.textContent || '' } // the menu's own line cuts long names, so this one shows them
  const list = () => { for (let k = 1; k <= COUNT; k++) { const o = $('count').options[k - 1] || $('count').appendChild(new Option('', k)), t = `${k}. ${PUZZLES.themes[k - 1]}` + (games[`${level}-${k}`]?.d ? ', ' + W.done : ''); if (o.textContent !== t) o.textContent = t }; named() }

  function open(l, k) {
    Offer.hide(); level = l; number = k; const [g, w] = PUZZLES[l][k - 1].split('|'); grid = g; words = w.split(' '); n = Math.sqrt(g.length); at = {}
    for (const x of words) { const p = Logic.find(n, grid, x)[0]; at[x] = { ...p, cells: Logic.cells(n, p.from, p.to) } }
    const old = games[`${l}-${k}`]?.f; found = Array.isArray(old) ? [...new Set(old)].filter(x => words.includes(x)) : []
    first = -1; here = 0; drag = null; quiet(); $('theme').textContent = theme(); $('paper').textContent = `${W[level]} · © 2026 FABROQ LLC · loaitayem.github.io/large-print`; $('ink').setAttribute('viewBox', `0 0 ${n} ${n}`); $('grid').style.setProperty('--n', n)
    cells = []; $('rows').replaceChildren(...Array.from({ length: n }, (_, r) => { const row = document.createElement('div'); row.setAttribute('role', 'row'); for (let c = 0; c < n; c++) { const e = row.appendChild(document.createElement('div')); e.setAttribute('role', 'gridcell'); e.className = 'cell'; e.textContent = grid[r * n + c]; cells.push(e) } return row }))
    $('list').replaceChildren(...words.map(x => { const li = document.createElement('li'), b = li.appendChild(document.createElement('button')); b.type = 'button'; b.dataset.word = x; b.textContent = x; b.addEventListener('click', () => { if (found.includes(x)) { quiet(); tell(say('had', { word: x })); draw(); return bring([]) } help(x) }); return li }))
    list(); tell(solved() ? say('solved', { n: words.length }) : W.pick); draw(); save()
  }
  function test(a, b) {
    first = -1; const c = Logic.cells(n, a, b), s = c && c.map(i => grid[i]).join(''), w = c && words.find(x => (at[x].from === a && at[x].to === b) || (at[x].from === b && at[x].to === a))
    if (!w) { sure = false; tell(W.miss) } else if (found.includes(w)) tell(say('had', { word: w })); else { quiet(); found.push(w); tell(solved() ? say('solved', { n: words.length }) : say('got', { word: w, n: words.length - found.length })); if (solved()) { save(); list(); Offer.done(games) } }
    draw(); save()
  }
  function press(i) { // one letter pressed, by a finger, a mouse or the keyboard
    here = i; if (first === i) { first = -1; tell(W.pick); return draw() }
    if (first >= 0 && Logic.cells(n, first, i)) return test(first, i)
    first = i; sure = false; tell(W.last); draw()
  }
  const bring = marked => { // Hint can be pressed far below the grid on a small screen
    const s = $('say').getBoundingClientRect(), m = marked.map(i => cells[i].getBoundingClientRect()), by = Logic.move(innerHeight, cells[0].getBoundingClientRect().top, Math.min(s.top, ...m.map(r => r.top)), Math.max(s.bottom, ...m.map(r => r.bottom)))
    if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  function help(w) { // first the row, then the letter and the way
    if (asked?.word === w) asked.step = 2; else { quiet(); asked = { word: w, step: 1 } } sure = false
    const p = at[w]; tell(asked.step === 1 ? say('row', { word: w, r: Math.floor(p.from / n) + 1 }) : say('starts', { word: w, way: W['way' + p.way] })); draw()
    bring(asked.step === 2 ? [p.from] : [...Array(n).keys()].map(c => p.from - p.from % n + c))
  }
  const spot = e => { const b = $('rows').getBoundingClientRect(); return [(e.clientY - b.top) / b.height * n - .5, (e.clientX - b.left) / b.width * n - .5] }, keep = v => Math.max(0, Math.min(n - 1, Math.round(v)))
  const board = $('grid')
  board.addEventListener('pointerdown', e => { if (e.button || drag) return; const [r, c] = spot(e), i = keep(r) * n + keep(c); drag = { id: e.pointerId, from: i, to: i }; try { board.setPointerCapture(e.pointerId) } catch { /* the pointer is gone already */ } })
  board.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const to = Logic.snap(n, drag.from, ...spot(e)); if (to !== drag.to) { drag.to = to; draw() } })
  board.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; const { from, to } = drag; drag = null; here = from; if (from === to) press(from); else test(from, to); cells[here].focus({ preventScroll: true }) })
  board.addEventListener('pointercancel', () => { drag = null; draw() })
  board.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]
    if (move) { e.preventDefault(); const r = Math.floor(here / n) + move[0], c = here % n + move[1]; if (r >= 0 && r < n && c >= 0 && c < n) here = r * n + c; draw(); cells[here].focus() }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(here) } else if (e.key === 'Escape' && first >= 0) { first = -1; tell(W.pick); draw() }
  })
  // a screen reader presses a letter without a pointer: such a click has no detail count
  board.addEventListener('click', e => { const i = cells.indexOf(e.target); if (e.detail === 0 && i >= 0) press(i) })
  $('hint').addEventListener('click', () => { if (solved()) { tell(say('solved', { n: words.length })); return bring([]) } help(asked ? asked.word : words.find(x => !found.includes(x))) })
  $('again').addEventListener('click', () => { if (!sure) { quiet(); sure = true; tell(W.sure); return draw() } Offer.hide(); found = []; first = -1; quiet(); tell(W.pick); draw(); save() })
  $('print').addEventListener('click', () => window.print())
  LEVELS.forEach(l => $(l).addEventListener('click', () => open(l, number))); $('before').addEventListener('click', () => open(level, number - 1)); $('after').addEventListener('click', () => open(level, number + 1)); $('count').addEventListener('change', e => open(level, Number(e.target.value))); $('today').addEventListener('click', () => open(level, today))
  open(level, number)
})()
