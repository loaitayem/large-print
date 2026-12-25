// The playable sudoku. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
(() => {
  const W = JSON.parse(document.getElementById('words').textContent), $ = id => document.getElementById(id), KEY = 'fabroq-sudoku-1'
  const say = (k, o = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => o[x]), LEVELS = ['Easy', 'Medium', 'Hard'], COUNT = 200
  const at = i => ({ r: Math.floor(i / 9) + 1, c: i % 9 + 1 }), unit = u => u.kind === 'box' ? W['box' + u.n] : say(u.kind, { n: u.n + 1 })
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
  const saved = read(), games = saved.games && typeof saved.games === 'object' ? saved.games : {}
  let level = LEVELS.includes(saved.level) ? saved.level : 'Easy', number = saved.number >= 1 && saved.number <= COUNT ? Math.floor(saved.number) : 0
  let given, answer, value, notes, past, wrong, sel = -1, small = false, asked = null, sure = false, told = []
  const now = new Date(), today = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % COUNT + 1
  if (!number) number = today

  const solve = v => { const g = [...v], go = () => { const c = Logic.candidates(g); let b = -1, n = 10; for (let i = 0; i < 81; i++) if (!g[i]) { let k = 0; for (let m = c[i]; m; m &= m - 1) k++; if (k < n) { n = k; b = i } } if (b < 0) return true; for (let d = 1; d < 10; d++) if (c[b] >> d - 1 & 1) { g[b] = d; if (go()) return true } g[b] = 0; return false }; go(); return g }
  const save = () => { const id = `${level}-${number}`; if (value.some((v, i) => v !== given[i]) || notes.some(Boolean)) games[id] = { v: value.join(''), n: notes, ...(solved() || games[id]?.d ? { d: 1 } : {}) }; else if (games[id]?.d) games[id] = { d: 1 }; else delete games[id]; try { localStorage.setItem(KEY, JSON.stringify({ level, number, games })) } catch { /* private window: play goes on, nothing is kept */ } if (solved()) list(); else Offer.hide() }
  const tell = (...lines) => { $('say').replaceChildren(...lines.map(l => { const p = document.createElement('p'); p.textContent = l; return p })) }
  const quiet = () => { asked = null; sure = false; told = [] }
  const full = () => value.every(Boolean), solved = () => value.join('') === answer.join('')

  const cells = [], body = $('grid')
  for (let r = 0; r < 9; r++) { const row = body.appendChild(document.createElement('div')); row.setAttribute('role', 'row'); for (let c = 0; c < 9; c++) { const e = row.appendChild(document.createElement('div')), i = r * 9 + c; e.setAttribute('role', 'gridcell'); e.className = 'cell' + (c % 3 === 2 && c < 8 ? ' right' : '') + (r % 3 === 2 && r < 8 ? ' low' : ''); e.addEventListener('click', () => { sel = i; draw(); e.focus() }); e.addEventListener('focus', () => { if (sel !== i) { sel = i; draw() } }); cells.push(e) } }

  function draw() {
    const same = sel >= 0 ? value[sel] : 0
    cells.forEach((e, i) => {
      const v = value[i], list = v ? [] : [...Array(9).keys()].filter(d => notes[i] >> d & 1).map(d => d + 1)
      e.classList.toggle('given', !!given[i]); e.classList.toggle('sel', i === sel); e.classList.toggle('near', sel >= 0 && i !== sel && Logic.PEERS[sel].includes(i))
      e.classList.toggle('same', !!same && v === same && i !== sel); e.classList.toggle('wrong', wrong.has(i)); e.classList.toggle('told', told.includes(i))
      if (list.length) { const box = document.createElement('span'); box.className = 'notes'; for (let d = 1; d < 10; d++) { const s = box.appendChild(document.createElement('span')); s.textContent = list.includes(d) ? d : '' } e.replaceChildren(box) } else e.textContent = v || ''
      e.tabIndex = i === (sel < 0 ? 0 : sel) ? 0 : -1; e.setAttribute('aria-selected', i === sel)
      e.setAttribute('aria-label', `${say('cell', at(i))}: ${v || (list.length ? `${W.noted} ${list.join(' ')}` : W.empty)}` + (given[i] ? ', ' + W.printed : wrong.has(i) ? ', ' + W.wrong : ''))
    })
    for (let d = 1; d < 10; d++) $('d' + d).classList.toggle('done', value.filter(v => v === d).length >= 9)
    LEVELS.forEach(l => $(l).setAttribute('aria-pressed', l === level)); $('count').value = number; named(); $('paper').textContent = `${W[level]} · ${say('count', { n: number })} · © 2026 FABROQ LLC`
    $('notes').textContent = small ? W.on : W.off; $('notes').setAttribute('aria-pressed', small); $('undo').disabled = !past.length; $('before').disabled = number <= 1; $('after').disabled = number >= COUNT
  }
  const named = () => { $('named').textContent = $('count').selectedOptions[0]?.textContent || '' } // the menu's own line cuts long names, so this one shows them
  const list = () => { for (let n = 1; n <= COUNT; n++) { const o = $('count').options[n - 1] || $('count').appendChild(new Option('', n)), t = say('count', { n }) + (games[`${level}-${n}`]?.d ? ', ' + W.done : ''); if (o.textContent !== t) o.textContent = t }; named() }
  function open(l, n) {
    Offer.hide(); level = l; number = n; given = [...PUZZLES[l][n - 1]].map(Number); answer = solve(given); value = [...given]; notes = Array(81).fill(0); past = []; wrong = new Set(); quiet()
    const g = games[`${l}-${n}`]; if (g && /^[0-9]{81}$/.test(g.v)) { value = [...g.v].map((x, i) => given[i] || Number(x)); if (Array.isArray(g.n) && g.n.length === 81) notes = g.n.map(x => x & 511) }
    sel = -1; list(); tell(solved() ? W.solved : W.pick); draw(); save()
  }
  const keep = () => past.push([[...value], [...notes]])
  function put(d) { // d = 0 erases
    quiet(); if (sel < 0) { tell(W.pick); return draw() } if (given[sel]) { tell(W.stays); return draw() }
    if (small && d) { if (value[sel]) return draw(); keep(); notes[sel] ^= 1 << d - 1 } else {
      if (value[sel] === d && !(d === 0 && notes[sel])) return draw()
      keep(); value[sel] = d; if (!d) notes[sel] = 0; else { notes[sel] = 0; for (const p of Logic.PEERS[sel]) notes[p] &= ~(1 << d - 1) } wrong.delete(sel)
    }
    tell(...(solved() ? [W.solved] : full() ? [W.full] : [])); draw(); save(); if (solved()) Offer.done(games)
  }
  function check() { quiet(); wrong = new Set(value.map((v, i) => v && v !== answer[i] ? i : -1).filter(i => i >= 0)); tell(solved() ? W.solved : wrong.size > 1 ? say('wrongs', { n: wrong.size }) : wrong.size ? W.wrong1 : W.fine); draw() }
  const bring = marked => { // Hint can be pressed far below the grid on a small screen
    const s = $('say').getBoundingClientRect(), m = marked.map(i => cells[i].getBoundingClientRect()), by = Logic.move(innerHeight, cells[0].getBoundingClientRect().top, Math.min(s.top, ...m.map(r => r.top)), Math.max(s.bottom, ...m.map(r => r.bottom)))
    if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  function hint() {
    if (solved()) return tell(W.solved)
    const bad = value.findIndex((v, i) => v && v !== answer[i])
    if (bad >= 0) { quiet(); wrong.add(bad); sel = bad; tell(say('hintWrong', { d: value[bad], ...at(bad) })); return draw() }
    if (asked) { const h = asked; keep(); value[h.cell] = h.number; notes[h.cell] = 0; for (const p of Logic.PEERS[h.cell]) notes[p] &= ~(1 << h.number - 1); sel = h.cell; quiet(); tell(say('goes', { d: h.number, ...at(h.cell) }), ...(solved() ? [W.solved] : [])); draw(); save(); if (solved()) Offer.done(games); return }
    quiet(); const h = asked = Logic.hint(value), more = h.steps.length ? 'now' : 'look'
    const lines = h.steps.map(s => { if (s.kind === 'locked') return say('locked', { unit: unit(s.u), unit2: unit(s.v), d: s.d + 1 }); const [a, b] = s.kind === 'pair' ? [s.a, s.b] : s.cells, [d, e] = s.kind === 'pair' ? s.numbers.map(x => x + 1) : [s.d + 1, s.e + 1], A = at(a), B = at(b); return say(s.kind, { unit: unit(s.u), d, e, r: A.r, c: A.c, r2: B.r, c2: B.c }) })
    if (h.why === 'place') { sel = -1; told = h.unit.cells; lines.push(say(more + 'Unit', { unit: unit(h.unit), d: h.number })) } else { sel = h.cell; lines.push(say(more + 'Cell', at(h.cell))) }
    tell(...(h.steps.length ? [W.thought] : []), ...lines); draw()
  }
  for (let d = 1; d < 10; d++) $('d' + d).addEventListener('click', () => put(d))
  $('erase').addEventListener('click', () => put(0)); $('hint').addEventListener('click', () => { hint(); bring(told.length ? told : sel >= 0 ? [sel] : []) }); $('check').addEventListener('click', () => { check(); bring([...wrong]) }); $('print').addEventListener('click', () => window.print())
  $('notes').addEventListener('click', () => { small = !small; draw() })
  $('undo').addEventListener('click', () => { if (!past.length) return; [value, notes] = past.pop(); wrong = new Set(); quiet(); tell(); draw(); save() })
  $('again').addEventListener('click', () => { if (!sure) { quiet(); sure = true; tell(W.sure); return draw() } keep(); value = [...given]; notes = Array(81).fill(0); wrong = new Set(); quiet(); tell(W.pick); draw(); save() })
  LEVELS.forEach(l => $(l).addEventListener('click', () => open(l, number))); $('before').addEventListener('click', () => open(level, number - 1)); $('after').addEventListener('click', () => open(level, number + 1)); $('count').addEventListener('change', e => open(level, Number(e.target.value))); $('today').addEventListener('click', () => open(level, today))
  body.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const move = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key], i = sel < 0 ? 0 : sel
    if (move) { e.preventDefault(); const c = i % 9; if (!(move === -1 && c === 0 || move === 1 && c === 8 || i + move < 0 || i + move > 80)) sel = i + move; draw(); cells[sel < 0 ? 0 : sel].focus() }
    else if (/^[1-9]$/.test(e.key)) { e.preventDefault(); put(Number(e.key)) } else if (['Backspace', 'Delete', '0'].includes(e.key)) { e.preventDefault(); put(0) } else if (e.key.toLowerCase() === 'n') { small = !small; draw() }
  })
  open(level, number)
})()
