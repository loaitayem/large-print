// One quiet offer of our own printable book, under the finish message. (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/
// It comes from the third finished puzzle on, at most once a day, never over the puzzle, and it goes away with the next puzzle or its own button. Nothing is sent anywhere.
const Offer = (() => {
  const box = document.getElementById('offer'), $ = id => document.getElementById(id), KEY = 'fabroq-offer-1', FROM = 3
  const day = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-') }
  let last = ''; try { last = localStorage.getItem(KEY) || '' } catch { /* private window: once in this visit */ }
  const hide = () => { box.hidden = true }
  $('offer-close').addEventListener('click', () => { hide(); const a = $('after'); (a.disabled ? $('count') || $('number') : a).focus({ preventScroll: true }) }) // after the very last puzzle there is no next one: on to the menu
  $('offer-next').addEventListener('click', () => { hide(); $('after').click(); scrollTo(0, 0) })
  return {
    hide,
    done(games) { // called once, at the moment a puzzle is finished
      return // December 29, 2026: nothing is offered here until a book is good enough to be offered again
      if (last === day() || Object.values(games).filter(g => g && g.d).length < FROM) return
      last = day(); try { localStorage.setItem(KEY, last) } catch { /* as above */ }
      $('offer-next').hidden = $('after').disabled; box.hidden = false
    }
  }
})()
