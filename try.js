// The "Try it on" part. Everything it shows is in try/; nothing is sent or saved.
(() => {
  const form = document.querySelector('.try'), stage = form.querySelector('.stage'), card = form.querySelector('.card'), who = form.querySelector('.who'), says = form.querySelector('.says')
  const to = n => [...Array(n).keys()]
  // Pictures in each sheet, how many a second, and their order when some come back.
  const moves = {
    fold: { idle: [24, 7], alert: [13, 10], music: [50, 10] },
    mercer: { idle: [28, 7], alert: [12, 10], music: [37, 10, [...to(18), 2, 1, 0, ...to(37).slice(18)]] },
    rusk: { idle: [29, 8, [...to(9), 7, 9, 10, 11, 12, 2, 1, ...to(29).slice(13)]], alert: [12, 9], music: [42, 10, [...to(16), 6, 7, 8, 9, ...to(42).slice(16), 6, 7, 8, 9]] },
  }
  const about = {
    fold: { idle: 'Fold is one sheet of paper that refolds itself to say what happened.', music: 'Fold: “Give me a breath and I’ll fold it into a song.”' },
    mercer: { idle: 'Mercer is living liquid metal. The shape is the mood.', music: 'Mercer: “I don’t hear music. I become it.”' },
    rusk: { idle: 'Rusk is a fox detective. Suspicious of everyone, usually right.', music: 'Rusk: “The face denies everything. The ears have confessed.”' },
    own: { idle: 'This spot is for a character you make.', music: 'Your character can have its own dance and its own line.' },
  }
  let timer, seen = false, still = false
  const value = name => form.elements[name].value

  function play() {
    clearInterval(timer)
    const name = value('who'), sheet = moves[name]?.[value('moment')]
    if (!sheet) return
    const [count, perSecond, order = to(count)] = sheet
    let at = 0
    const show = () => { who.style.backgroundPosition = `${order[at] / (count - 1) * 100}% 0` }
    show()
    if (seen && !still && !document.hidden) timer = setInterval(() => { at = (at + 1) % order.length; show() }, 1000 / perSecond)
  }

  // The page takes the theme's colours. Its pictures of the app have a light and a dark version.
  function dress() {
    const theme = value('theme'), light = theme === 'pebble' || theme === 'postcard'
    // Other letters make the page above taller or shorter: stay where the visitor is looking.
    const before = stage.getBoundingClientRect().top
    document.documentElement.dataset.theme = theme
    scrollBy({ top: stage.getBoundingClientRect().top - before, behavior: 'instant' })
    for (const picture of document.querySelectorAll('[data-light]')) {
      picture.dataset.dark ??= picture.getAttribute('src')
      picture.src = light ? picture.dataset.light : picture.dataset.dark
    }
  }

  function draw(speak) {
    const theme = value('theme'), place = value('place'), moment = value('moment'), name = value('who')
    const file = moment === 'alert' ? `try/alert-${place}.png` : `try/card-${theme}-${place}${moment === 'music' ? '-music' : ''}.png`
    const next = new Image()
    // The place, the card and the character change together, once the picture is there.
    next.onload = () => {
      if (form.dataset.file !== file) return
      card.src = file
      card.width = next.naturalWidth / 2
      card.height = next.naturalHeight / 2
      stage.dataset.place = place
      stage.dataset.moment = moment
    }
    form.dataset.file = file
    next.src = file
    who.classList.toggle('mine', name === 'own')
    who.style.backgroundImage = moves[name] ? `url(try/${name}-${moment}.png)` : ''
    who.style.backgroundSize = moves[name] ? `${moves[name][moment][0] * 100}% 100%` : ''
    if (speak) {
      says.textContent = moment === 'alert' ? 'Sam is on your list, so this one gets through.'
        : about[name][moment]
    }
    play()
  }

  form.addEventListener('submit', e => e.preventDefault())
  form.addEventListener('change', e => {
    // A theme changes the card, not the alert, so show the card.
    if (e.target.name === 'theme') dress()
    if (e.target.name === 'theme' && value('moment') === 'alert') form.elements.moment.value = 'idle'
    draw(true)
  })
  // The pause button at the top of the page stops this too.
  addEventListener('stillness', e => { still = e.detail; play() })
  document.addEventListener('visibilitychange', play)
  // Nothing loads or moves before it is on screen.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === seen) return
    seen = e.isIntersecting
    seen && !who.style.backgroundImage && !who.classList.contains('mine') ? draw(false) : play()
  }, { rootMargin: '200px' }).observe(stage)
})()
