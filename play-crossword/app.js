// The playable crossword. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
(() => {
  const W = JSON.parse(document.getElementById('words').textContent), $ = id => document.getElementById(id), KEY = 'fabroq-crossword-1', COUNT = PUZZLES.length
  const say = (k, o = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => o[x])
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
  const saved = stored(), games = saved.games && typeof saved.games === 'object' && !Array.isArray(saved.games) ? saved.games : {}
  let number = saved.number >= 1 && saved.number <= COUNT ? Math.floor(saved.number) : 1
  let g, value, wrong, here, word, sure = false, cells = {}

  const solved = () => value.join('') === g.answer, full = () => value.every(Boolean), name = e => `${e.number} ${W[e.way]}`
  const tell = text => { $('say').textContent = text || '' }
  const save = () => { const typed = value.map((v, i) => g.answer[i] === '.' ? '.' : v || ' ').join(''), done = solved() || games[number]?.d; if (/[A-Z]/.test(typed) || done) games[number] = { v: typed, ...(done ? { d: 1 } : {}) }; else delete games[number]; try { localStorage.setItem(KEY, JSON.stringify({ number, games })) } catch { /* private window: play goes on, nothing is kept */ } }
  const through = i => g.entries.filter(e => e.cells.includes(i))
  const named = () => { $('named').textContent = $('count').selectedOptions[0]?.textContent || '' } // the menu's own line cuts long names, so this one shows them
  const list = () => { PUZZLES.forEach((p, k) => { const o = $('count').options[k] || $('count').appendChild(new Option('', k + 1)), t = `${k + 1}. ${p.theme}` + (games[k + 1]?.d ? ', ' + W.done : ''); if (o.textContent !== t) o.textContent = t }); named() }

  function draw() {
    for (const [k, e] of Object.entries(cells)) {
      const i = Number(k), step = word.cells.indexOf(i); e.lastChild.textContent = value[i]; e.tabIndex = i === here ? 0 : -1; e.setAttribute('aria-selected', i === here)
      e.classList.toggle('word', step >= 0); e.classList.toggle('here', i === here); e.classList.toggle('wrong', wrong.has(i))
      const mine = step >= 0 ? word : through(i)[0]
      e.setAttribute('aria-label', [value[i] || W.blank, ...(wrong.has(i) ? [W.wrong] : []), say('place', { clue: name(mine), i: mine.cells.indexOf(i) + 1, n: mine.cells.length }), say('cell', { r: Math.floor(i / g.w) + 1, c: i % g.w + 1 })].join(', '))
    }
    $('which').textContent = name(word); if ($('clue').textContent !== word.clue) $('clue').textContent = word.clue
    $('big').style.setProperty('--n', Math.max(word.cells.length, 6)); $('big').replaceChildren(...word.cells.map(i => { const b = document.createElement('span'); b.dataset.i = i; b.textContent = value[i]; b.className = (i === here ? 'here' : '') + (wrong.has(i) ? ' wrong' : ''); return b }))
    for (const b of document.querySelectorAll('#clues button')) { const e = g.entries[b.dataset.k]; b.classList.toggle('now', e === word); b.classList.toggle('got', e.cells.every(i => value[i])); if (e === word) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') }
    $('left').textContent = say('left', { n: g.entries.filter(e => e.cells.every(i => value[i])).length, all: g.entries.length }); $('count').value = number; named(); $('before').disabled = number <= 1; $('after').disabled = number >= COUNT
  }
  function open(k) {
    Offer.hide(); number = k; g = Logic.read(PUZZLES[k - 1]); const old = typeof games[k]?.v === 'string' && games[k].v.length === g.answer.length ? games[k].v : ''
    value = [...g.answer].map((a, i) => a === '.' ? '.' : /[A-Z]/.test(old[i] || '') ? old[i] : ''); wrong = new Set(); sure = false; word = g.entries.find(e => e.cells.some(i => !value[i])) || g.entries[0]; here = word.cells.find(i => !value[i]) ?? word.cells[0]
    $('theme').textContent = PUZZLES[k - 1].theme; $('grid').style.setProperty('--n', g.w); cells = {}
    $('grid').replaceChildren(...Array.from({ length: g.h }, (_, r) => { const row = document.createElement('div'); row.setAttribute('role', 'row'); for (let c = 0; c < g.w; c++) { const i = r * g.w + c, e = row.appendChild(document.createElement('div')); if (g.answer[i] === '.') { e.className = 'gap'; e.setAttribute('role', 'presentation'); continue } e.setAttribute('role', 'gridcell'); e.className = 'cell'; const n = e.appendChild(document.createElement('small')); n.textContent = g.numbers[i] || ''; e.appendChild(document.createElement('span')); cells[i] = e } return row }))
    for (const way of ['across', 'down']) $(way).replaceChildren(...g.entries.flatMap((e, k) => { if (e.way !== way) return []; const li = document.createElement('li'), b = li.appendChild(document.createElement('button')); b.type = 'button'; b.dataset.k = k; b.append(Object.assign(document.createElement('b'), { textContent: e.number }), Object.assign(document.createElement('span'), { textContent: e.clue })); b.addEventListener('click', () => { go(e); bring() }); return li }))
    list(); tell(solved() ? W.solved : ''); draw(); save()
  }
  const go = e => { word = e; here = e.cells.find(i => !value[i]) ?? e.cells[0]; sure = false; tell(''); draw() }
  const turn = by => go(g.entries[(g.entries.indexOf(word) + by + g.entries.length) % g.entries.length])
  function pick(i) { // the same square again turns from across to down where two answers cross
    const both = through(i), other = both.find(e => e !== word); if (i === here && other) word = other; else if (!both.includes(word)) word = both.find(e => e.way === word.way) || both[0]
    here = i; sure = false; tell(''); draw()
  }
  function put(letter) {
    sure = false; if (solved()) { tell(W.solved); return draw() }
    const at = word.cells.indexOf(here); wrong.delete(here)
    if (letter) { value[here] = letter; here = word.cells[at + 1] ?? here } else if (value[here]) value[here] = ''; else { here = word.cells[at - 1] ?? here; value[here] = ''; wrong.delete(here) }
    tell(solved() ? W.solved : full() ? W.full : ''); draw(); save(); if (solved()) { list(); Offer.done(games); bring() }
  }
  function check() { const bad = value.flatMap((v, i) => v && v !== g.answer[i] ? [i] : []); sure = false; wrong = new Set(bad); tell(solved() ? W.solved : bad.length > 1 ? say('wrongs', { n: bad.length }) : bad.length ? W.wrong1 : value.some(v => /[A-Z]/.test(v)) ? W.fine : W.none); draw() }
  function show() {
    sure = false; if (solved()) return tell(W.solved)
    const open = i => value[i] !== g.answer[i]; if (!word.cells.some(open)) { const from = g.entries.indexOf(word); word = [...g.entries.slice(from), ...g.entries.slice(0, from)].find(e => e.cells.some(open)) }
    here = word.cells.includes(here) && open(here) ? here : word.cells.find(open); value[here] = g.answer[here]; wrong.delete(here); tell(solved() ? W.solved : say('shown', { l: value[here] })); 
    const at = word.cells.indexOf(here)
    const blank = i => !value[i]
    const next = word.cells.slice(at + 1).find(blank) ?? word.cells.find(blank)
    if (next != null) here = next
    else if (!solved()) {
      const k = g.entries.indexOf(word) + 1
      const order = g.entries.slice(k).concat(g.entries.slice(0, k))
      const target = full() ? open : blank
      word = order.find(e => e.cells.some(target))
      here = word.cells.find(target)
    }
    draw(); save(); if (solved()) { list(); Offer.done(games) }
  }
  const bring = () => { // a clue or a button can be pressed far below the grid on a small screen
    const box = e => e.getBoundingClientRect(), pad = box($('keys')), m = [...word.cells.map(i => box(cells[i])), box($('now')), box($('say')), ...(pad.height ? [pad] : [])], by = Logic.move(innerHeight, box($('grid')).top, Math.min(...m.map(r => r.top)), Math.max(...m.map(r => r.bottom)))
    if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  $('grid').addEventListener('click', e => { const b = $('grid').getBoundingClientRect(), t = e.target.closest('.cell'), i = t ? Number(Object.keys(cells).find(k => cells[k] === t)) : Logic.near(g, (e.clientY - b.top) / b.height * g.h, (e.clientX - b.left) / b.width * g.w); if (i < 0) return; pick(i); cells[i].focus({ preventScroll: true }) })
  $('big').addEventListener('click', e => { if (e.target.dataset.i) { here = Number(e.target.dataset.i); draw() } })
  $('game').addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return
    if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); return put(e.key.toUpperCase()) } if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); return put('') }
    if (!e.target.closest('#grid')) return
    const move = { ArrowUp: [-1, 0, 'down'], ArrowDown: [1, 0, 'down'], ArrowLeft: [0, -1, 'across'], ArrowRight: [0, 1, 'across'] }[e.key]
    if (move) { // over gaps to the next letter square in that direction
      e.preventDefault(); let r = Math.floor(here / g.w) + move[0], c = here % g.w + move[1]; while (r >= 0 && r < g.h && c >= 0 && c < g.w && !cells[r * g.w + c]) { r += move[0]; c += move[1] }
      if (r >= 0 && r < g.h && c >= 0 && c < g.w) { here = r * g.w + c; const t = through(here); word = t.find(x => x.way === move[2]) || t[0]; sure = false; draw() }
    } else if (e.key === ' ') { e.preventDefault(); pick(here) } else if (e.key === 'Enter') { e.preventDefault(); turn(e.shiftKey ? -1 : 1) } else return
    cells[here].focus()
  })
  for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => put(l)); $('keys').insertBefore(b, $('erase')) }
  $('erase').addEventListener('click', () => put('')); $('back').addEventListener('click', () => turn(-1)); $('on').addEventListener('click', () => turn(1))
  $('check').addEventListener('click', () => { check(); bring() }); $('show').addEventListener('click', () => { show(); bring() }); $('print').addEventListener('click', () => window.print())
  $('again').addEventListener('click', () => { if (!sure) { sure = true; return tell(W.sure) } value = value.map(v => v === '.' ? '.' : ''); wrong = new Set(); Offer.hide(); go(g.entries[0]); save() })
  $('before').addEventListener('click', () => open(number - 1)); $('after').addEventListener('click', () => open(number + 1)); $('count').addEventListener('change', e => open(Number(e.target.value)))
  open(number)
})()
