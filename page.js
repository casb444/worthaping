// What moves on the page: the sheet of paper, the notch and the pings. Nothing is sent or saved.
(() => {
  const $ = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)]
  const notch = $('.notch-live'), title = $('.notch-live b'), text = $('.notch-live span'), sky = $('.sky'), pause = $('.pause'), steps = all('[data-fold]')
  const big = Paper.sheet($('.paper')), small = Paper.sheet($('.notch-live canvas'))
  const wait = ms => new Promise(done => setTimeout(done, ms))
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches, step = -1, look = 0, aim = 0, clock = 0, last = 0, frame = 0, closing

  function paint() { big.draw(clock, look); small.draw(clock) }
  function tick(ms) {
    frame = 0
    if (still || document.hidden) return
    clock += Math.min(.05, (ms - last) / 1000 || 0); last = ms; look += (aim - look) * .06
    paint(); frame = requestAnimationFrame(tick)
  }
  const run = () => { if (!frame && !still && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick) } else paint() }
  function fold(shape) { big.fold(shape, clock, still); if (still) paint() }

  function close() { clearTimeout(closing); notch.classList.remove('open'); small.fold('crane', clock, still) }
  // The notch opens for what matters, then closes again.
  function open(heading, line, shape) {
    clearTimeout(closing); title.textContent = heading; text.textContent = line; small.fold(shape, clock, still); notch.classList.add('open'); if (still) paint()
    closing = setTimeout(close, 4200)
  }

  function arrive() {
    const phone = innerWidth <= 820, middle = innerHeight * (phone ? .7 : .5), gone = $('.tale').getBoundingClientRect().bottom < innerHeight * .6
    if (gone) return close()
    let best = 0, near = Infinity
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - middle); if (d < near) { near = d; best = i } })
    if (best === step) return
    step = best
    steps.forEach((s, i) => s.classList.toggle('on', i === best))
    fold(steps[best].dataset.fold)
    const { say, line } = steps[best].dataset
    if (say) open(say, line, steps[best].dataset.fold); else close()
    if (steps[best].querySelector('.typed')) type()
  }

  // The first screen: pings drift past and fade. One is worth it.
  const pings = ['Your weekly report is ready', 'Flash sale ends tonight', '12 new posts in a group', 'Rate your last delivery', 'Someone reacted to a message', 'A new sign-in to your TV app']
  const places = [[4, 58], [58, 70], [0, 34], [62, 44], [8, 76], [54, 24]]
  function ping(words, [x, y], worth) {
    const el = document.createElement('div'); el.className = worth ? 'ping worth' : 'ping'; el.textContent = words; el.style.left = x + '%'; el.style.top = y + '%'; sky.append(el)
    if (!worth) return el.animate([{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, offset: .18 }, { opacity: 1, offset: .45 }, { opacity: 0, transform: 'translateY(-70px) scale(.92)' }], { duration: 5200, easing: 'ease-out' }).finished.finally(() => el.remove())
    const from = el.getBoundingClientRect(), to = notch.getBoundingClientRect()
    const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + 16 - from.top - from.height / 2
    return el.animate([{ opacity: 0, transform: 'translateY(50px)', easing: 'ease-out' }, { opacity: 1, transform: 'none', offset: .25 }, { opacity: 1, transform: 'none', offset: .6, easing: 'cubic-bezier(.6,0,.3,1)' }, { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.3)` }], { duration: 2600 }).finished.finally(() => el.remove())
  }
  async function morning() {
    for (let i = 0; ; i++) {
      await wait(1100)
      if (still || document.hidden || step !== 0) continue
      if (i % 7 !== 5) { ping(pings[i % 6], places[i % 6]); continue }
      await ping('Sam: Running ten minutes late', [30, 56], true).catch(() => {})
      if (step !== 0 || still) continue
      open('Messages from Sam', 'Running ten minutes late', 'envelope'); fold('envelope')
      await wait(4200)
      if (step === 0) fold('crane')
    }
  }

  // The reminder types itself. The words are in the page already, so nothing depends on this.
  let typing = 0
  async function type() {
    const box = $('.typed'), said = box.dataset.words, mine = ++typing
    if (still) return
    box.closest('.say').classList.remove('done')
    for (let n = 0; n <= said.length && mine === typing; n++) { box.textContent = said.slice(0, n) || '\u200b'; await wait(38) }
    if (mine === typing) box.closest('.say').classList.add('done')
  }

  function motion() {
    pause.setAttribute('aria-pressed', still); pause.setAttribute('aria-label', still ? 'Play movement' : 'Pause movement')
    document.documentElement.classList.toggle('still', still)
    if (still) { typing++; $('.typed').textContent = $('.typed').dataset.words; $('.say').classList.add('done'); sky.replaceChildren() }
    dispatchEvent(new CustomEvent('stillness', { detail: still })); run()
  }
  pause.addEventListener('click', () => { still = !still; motion() })
  // Click the paper and it folds into something else, as the character does in the app.
  $('.paper').addEventListener('click', () => fold(Paper.names[Math.floor(Math.random() * Paper.names.length)]))
  addEventListener('pointermove', e => { aim = Math.max(-1, Math.min(1, e.clientY / innerHeight * 2 - 1)) }, { passive: true })
  addEventListener('scroll', arrive, { passive: true })
  addEventListener('resize', () => { arrive(); paint() })
  document.addEventListener('visibilitychange', run)
  // "Try it on" has a notch of its own.
  new IntersectionObserver(([e]) => notch.classList.toggle('away', e.isIntersecting), { threshold: .25 }).observe($('.stage'))
  arrive(); motion(); morning()
})()
