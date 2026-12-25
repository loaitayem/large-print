// The playable trivia quizzes. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
(() => {
  const W = JSON.parse(document.getElementById('words').textContent), $ = id => document.getElementById(id), KEY = 'fabroq-trivia-1', COUNT = PUZZLES.length, TEN = 10
  const say = (k, o = {}) => W[k].replace(/\{(\w+)\}/g, (_, x) => o[x]), make = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e }
  const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
  const saved = stored(), games = saved.games && typeof saved.games === 'object' && !Array.isArray(saved.games) ? saved.games : {}
  let number = Number.isInteger(saved.number) && saved.number >= 1 && saved.number <= COUNT ? saved.number : 1, given, at, sure = false
  const Q = () => PUZZLES[number - 1].q, right = () => given.filter((a, i) => a === Q()[i][2]).length, best = n => Number.isInteger(games[n]?.best) && games[n].best >= 0 && games[n].best <= TEN ? games[n].best : -1
  const read = n => { const a = games[n]?.a; return typeof a === 'string' && /^[012]{0,10}$/.test(a) ? [...a].map(Number) : [] }
  function save() { const b = best(number), top = given.length === TEN ? Math.max(b, right()) : b; if (given.length || top >= 0) games[number] = { a: given.join(''), ...(top >= 0 ? { best: top } : {}) }; else delete games[number]; try { localStorage.setItem(KEY, JSON.stringify({ number, games })) } catch { /* private window: play goes on, nothing is kept */ } }
  const named = () => { $('named').textContent = $('number').selectedOptions[0]?.textContent || '' } // the menu's own line cuts long names, so this one shows them
  const list = () => { [...$('number').options].forEach((o, i) => { o.textContent = PUZZLES[i].theme + (best(i + 1) >= 0 ? '. ' + say('best', { n: best(i + 1) }) : '') }); named() }
  const bring = e => { const r = e.getBoundingClientRect(), by = r.bottom > innerHeight - 8 ? Math.min(r.bottom - innerHeight + 12, r.top) : r.top < 0 ? r.top - 8 : 0; if (by) scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  function draw() { // the question at place "at"; at === TEN is the score
    Offer.hide(); const over = at >= TEN, done = !over && at < given.length; $('play').hidden = over; $('end').hidden = !over; sure = false; $('ask2').textContent = ''
    $('number').value = number; named(); if (over) return finish()
    const [q, choices, key, note] = Q()[at]; $('where').textContent = say('where', { i: at + 1 }); $('sofar').textContent = say('sofar', { n: right() }); $('ask').textContent = q
    $('choices').replaceChildren(...choices.map((c, i) => { const b = make('button'), mark = done && (i === key ? 'yes' : i === given[at] ? 'no' : ''); b.type = 'button'; b.append(make('b', 'ABC'[i]), make('span', c)); b.disabled = done; if (mark) { b.className = mark; b.setAttribute('aria-label', `${'ABC'[i]}, ${c}, ${W[mark === 'yes' ? 'good' : 'bad']}`) } b.addEventListener('click', () => answer(i)); return b }))
    $('say').replaceChildren(...(done ? [make('b', given[at] === key ? W.right : say('wrong', { l: 'ABC'[key], x: choices[key] })), make('span', note)] : [])); $('go').hidden = !done; $('go').textContent = at === TEN - 1 ? W.score : W.next
  }
  function finish() { const n = right(); $('total').textContent = n === TEN ? W.all : say('result', { n }); $('list').replaceChildren(...Q().map(([q, c, k, note]) => { const li = make('li', q + ' '); li.append(make('b', c[k]), make('span', note)); return li })); $('more').disabled = number >= COUNT }
  function answer(i) { if (at !== given.length || at >= TEN) return; given.push(i); save(); if (given.length === TEN) list(); draw(); $('go').focus({ preventScroll: true }); bring($('go')) }
  function on() { at++; draw(); if (at >= TEN) Offer.done(Object.fromEntries(Object.keys(games).map(n => [n, { d: best(n) >= 0 }]))); const e = at >= TEN ? $('total') : $('ask'); e.focus({ preventScroll: true }); bring(at >= TEN ? e : $('play')); if ($('play').getBoundingClientRect().top < 0 && at < TEN) scrollBy({ top: $('play').getBoundingClientRect().top - 8, behavior: 'auto' }) }
  function open(n) { number = n; given = read(n); at = given.length; draw(); sheet(); save() }
  function clear() { given = []; at = 0; save(); draw(); $('ask').focus({ preventScroll: true }); bring($('play')) }
  function sheet() { $('name').textContent = PUZZLES[number - 1].theme; $('name2').textContent = `${PUZZLES[number - 1].theme}: ${W.answers2}`
    $('lines').replaceChildren(...Q().map(([q, c]) => { const li = make('li'); li.append(make('b', q), ...c.map((x, i) => make('span', `${'ABC'[i]}. ${x}`))); return li })); $('keys').replaceChildren(...Q().map(([, c, k, note]) => { const li = make('li'); li.append(make('b', `${'ABC'[k]}. ${c[k]}`), note); return li })) }
  $('number').append(...PUZZLES.map((p, i) => new Option(p.theme, i + 1))); $('number').addEventListener('change', e => open(Number(e.target.value)))
  $('go').addEventListener('click', on); $('replay').addEventListener('click', clear); $('more').addEventListener('click', () => { open(number + 1); const e = at >= TEN ? $('total') : $('ask'); e.focus({ preventScroll: true }); bring($('game')) }); $('print').addEventListener('click', () => window.print())
  $('again').addEventListener('click', () => { if (!given.length || sure) return clear(); $('ask2').textContent = W.sure; sure = true; bring($('ask2')) })
  document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT' || at >= TEN || at < given.length) return; const i = 'abc'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0) { e.preventDefault(); answer(i) } })
  open(number); list()
})()
