// The playable cryptograms. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
(() => {
  const W = JSON.parse(document.getElementById('words').textContent), $ = id => document.getElementById(id), KEY = 'fabroq-cryptogram-1', COUNT = PUZZLES.length, LEVELS = ['easy', 'medium', 'hard']
  const say = (k, o = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => o[x])
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
  const saved = stored(), games = saved.games && typeof saved.games === 'object' && !Array.isArray(saved.games) ? saved.games : {}
  let number = saved.number >= 1 && saved.number <= COUNT ? Math.floor(saved.number) : 1, level = LEVELS.includes(saved.level) ? saved.level : 'easy'
  let g, value, wrong, here, sure = false, cells = [], keys = {}

  const slot = (n = number) => n + level, solved = () => g.codes.every(c => value[c] === g.answer[c]), full = () => g.codes.every(c => value[c]), code = () => g.squares[here].code
  const tell = text => { $('say').textContent = text || '' }, won = () => `${W.solved} ${PUZZLES[number - 1].text}`
  function save() { const mine = g.codes.filter(c => value[c] && !g.given.has(c)), done = solved() || games[slot()]?.d; if (mine.length || done) games[slot()] = { v: mine.map(c => c + value[c]).join(''), ...(done ? { d: 1 } : {}) }; else delete games[slot()]; try { localStorage.setItem(KEY, JSON.stringify({ number, level, games })) } catch { /* private window: play goes on, nothing is kept */ } }
  const named = () => { $('named').textContent = $('number').selectedOptions[0]?.textContent || '' } // the menu's own line cuts long names, so this one shows them
  const list = () => { for (const o of $('number').options) { const t = say('option', { n: o.value }) + (games[slot(o.value)]?.d ? ', ' + W.done : ''); if (o.textContent !== t) o.textContent = t }; named() }

  function draw() {
    const now = code(); cells.forEach((e, i) => {
      const c = g.squares[i].code, v = value[c]; e.firstChild.textContent = v || ''; e.tabIndex = i === here ? 0 : -1; e.classList.toggle('here', i === here); e.classList.toggle('same', c === now); e.classList.toggle('wrong', wrong.has(c)); e.classList.toggle('given', g.given.has(c))
      const word = g.squares.filter(s => s.word === g.squares[i].word); e.setAttribute('aria-label', [v || W.blank, ...(wrong.has(c) ? [W.wrong] : []), say('place', { c, w: g.squares[i].word + 1, i: word.indexOf(g.squares[i]) + 1, n: word.length })].join(', '))
      if (i === here) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current')
    })
    const used = new Set(Object.values(value)); for (const [l, b] of Object.entries(keys)) { b.classList.toggle('used', used.has(l)); b.setAttribute('aria-label', used.has(l) ? say('used', { l }) : l) }
    $('left').textContent = say('left', { n: g.codes.filter(c => value[c]).length, all: g.codes.length }); $('number').value = number; named(); $('level').value = level; $('leveled').textContent = $('level').selectedOptions[0].textContent; $('before').disabled = number <= 1; $('after').disabled = number >= COUNT
  }
  function open(n) {
    Offer.hide(); number = n; const p = PUZZLES[n - 1]; g = Logic.read(p, level); value = Logic.keep(g, games[slot()]?.v); wrong = new Set(); sure = false; here = Logic.next(g, value, -1); if (here < 0) here = 0
    $('theme').textContent = p.theme; $('text').style.setProperty('--m', Math.max(...g.words.map(w => w.length))); cells = []
    $('text').replaceChildren(...g.words.map(w => { const box = document.createElement('span'); box.className = 'word'; for (const s of w) { const e = box.appendChild(document.createElement('span')), a = e.appendChild(document.createElement('b')); if (s.sign) { e.className = 'sign'; a.textContent = s.sign; continue } e.className = 'cell'; e.setAttribute('role', 'button'); e.appendChild(document.createElement('i')).textContent = s.code; cells.push(e) } return box }))
    list(); tell(solved() ? won() : ''); draw(); save()
  }
  function pick(i) { here = i; sure = false; const c = code(), n = g.squares.filter(s => s.code === c).length; tell(solved() ? won() : g.given.has(c) ? W.locked : say(n > 1 ? 'times' : 'once', { c, n })); draw() }
  function put(l) {
    sure = false; if (solved()) return tell(won())
    const c = code(); if (g.given.has(c)) return tell(W.locked)
    let text = ''
    if (l) { const a = g.codes.find(x => value[x] === l && x !== c); if (a && g.given.has(a)) return tell(say('taken', { l })); if (a) { delete value[a]; wrong.delete(a); text = say('moved', { l, a, b: c }) } value[c] = l } else delete value[c]
    wrong.delete(c); if (l) here = Logic.next(g, value, here); after(text)
  }
  const after = text => { const end = solved(); tell(end ? won() : full() ? W.full : text); draw(); save(); if (end) { list(); Offer.done(games); bring() } }
  function check() { sure = false; const mine = g.codes.filter(c => value[c] && !g.given.has(c)); wrong = new Set(mine.filter(c => value[c] !== g.answer[c])); tell(solved() ? won() : wrong.size > 1 ? say('wrongs', { n: wrong.size }) : wrong.size ? W.wrong1 : mine.length ? W.fine : W.none); draw() }
  function show() { // the pressed letter when it is still open, else the next open one
    sure = false; if (solved()) return tell(won())
    const open = i => value[g.squares[i].code] !== g.answer[g.squares[i].code]; if (!open(here)) for (let i = 1; i <= g.squares.length; i++) if (open((here + i) % g.squares.length)) { here = (here + i) % g.squares.length; break }
    const c = code(), l = g.answer[c], a = g.codes.find(x => value[x] === l && x !== c); if (a) { delete value[a]; wrong.delete(a) } value[c] = l; wrong.delete(c); 
    here = Logic.next(g, value, here)
    if (full() && !solved()) here = g.squares.findIndex((_, i) => open(i))
    after(say('shown', { l }))
  }
  const bring = () => { // the buttons can stand far below the sentence on a small screen
    const box = e => e.getBoundingClientRect(), m = [box(cells[here]), box($('say')), box($('offer').hidden ? $('keys') : $('offer'))], by = Logic.move(innerHeight, box($('text')).top, Math.min(...m.map(r => r.top)), Math.max(...m.map(r => r.bottom)))
    if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const line = up => { // the nearest square in the row above or below
    const box = cells.map(e => e.getBoundingClientRect()), a = box[here], far = box.map((r, i) => [up ? a.top - r.top : r.top - a.top, Math.abs(r.left - a.left), i]).filter(r => r[0] > 4); if (!far.length) return here
    const row = Math.min(...far.map(r => r[0])); return far.filter(r => r[0] < row + 4).sort((x, y) => x[1] - y[1])[0][2]
  }

  $('text').addEventListener('click', e => { const i = cells.indexOf(e.target.closest('.cell')); if (i >= 0) { pick(i); cells[i].focus({ preventScroll: true }) } })
  $('game').addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return
    const inside = !!e.target.closest('#text'), stay = () => inside && cells[here].focus()
    if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); put(e.key.toUpperCase()); return stay() } if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); put(''); return stay() }
    if (!inside) return
    const n = cells.length, to = { ArrowLeft: () => (here + n - 1) % n, ArrowRight: () => (here + 1) % n, ArrowUp: () => line(true), ArrowDown: () => line(false), Enter: () => Logic.next(g, value, here), ' ': () => here }[e.key]
    if (to) { e.preventDefault(); pick(to()); stay() }
  })
  for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const b = keys[l] = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => put(l)); $('keys').insertBefore(b, $('erase')) }
  let group; PUZZLES.forEach((p, i) => { if (group?.label !== p.theme) { group = $('number').appendChild(document.createElement('optgroup')); group.label = p.theme } group.appendChild(new Option('', i + 1)) })
  $('erase').addEventListener('click', () => put('')); $('check').addEventListener('click', () => { check(); bring() }); $('show').addEventListener('click', () => { show(); bring() }); $('print').addEventListener('click', () => window.print())
  $('again').addEventListener('click', () => { if (!sure) { sure = true; return tell(W.sure) } Offer.hide(); value = Logic.keep(g, ''); wrong = new Set(); sure = false; here = Logic.next(g, value, -1); tell(''); draw(); save() })
  $('before').addEventListener('click', () => open(number - 1)); $('after').addEventListener('click', () => open(number + 1)); $('number').addEventListener('change', e => open(Number(e.target.value))); $('level').addEventListener('change', e => { level = e.target.value; open(number) })
  open(number)
})()
