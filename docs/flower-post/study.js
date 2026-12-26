const find = (selector) => document.querySelector(selector)
const canvas = find('#canvas')
const recipient = find('#recipient')
const words = find('#words')
const sender = find('#sender')
const secret = find('#aside')
const play = find('#play')
const packet = find('.package')
const grow = find('#grow')
const bee = find('.bee-touch')
const quiet = find('#quiet')
const still = find('#still')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const screens = {
  write: find('#writing'),
  grow: find('#growing'),
  wrap: find('#wrapped'),
  open: find('#opened'),
}
const nextAction = { write: grow, grow: find('#cancel'), wrap: packet, open: find('#again') }
const isStill = () => quiet.checked || still.checked || reduced.matches
let timer
let playing = false
let hatTimer

function resize() {
  for (const field of [words, secret]) {
    if (!field.offsetWidth) continue
    field.style.height = 'auto'
    field.style.height = field.scrollHeight + 'px'
  }
}
function clearHat() {
  clearTimeout(hatTimer)
  canvas.classList.remove('hatted')
  bee.setAttribute('aria-pressed', 'false')
}
bee.onclick = () => {
  if (canvas.classList.contains('hatted')) return clearHat()
  canvas.classList.add('hatted')
  bee.setAttribute('aria-pressed', 'true')
  hatTimer = setTimeout(clearHat, 4000)
}
function edit() {
  const name = recipient.value.trim()
  const written = Boolean(words.value.trim())
  canvas.classList.toggle('empty', !name && !written)
  canvas.classList.toggle('seedling', Boolean(name) && !written)
  recipient.style.width = Math.max(4, (name.length || 10) * 1.05) + 'ch'
  find('#count').textContent = words.value.length + '/400'
  grow.textContent = name && name.length < 24 ? 'grow ' + name + '’s garden' : 'grow their garden'
  grow.disabled = !written || !name
  for (const b of document.querySelectorAll('.controls button:not([data-step=write])'))
    b.disabled = grow.disabled
  find('#help').textContent = grow.disabled
    ? 'Add a recipient and a note to begin.'
    : 'Preview only. Nothing will be sent.'
  resize()
}
function toggleSecret(open) {
  secret.hidden = !open
  find('.secret').setAttribute('aria-expanded', String(open))
  find('.secret span').textContent = open ? 'fold it up' : secret.value ? 'edit secret' : 'add a secret'
  resize()
}
find('.secret').onclick = () => {
  toggleSecret(secret.hidden)
  if (!secret.hidden) secret.focus()
}
find('#writing').oninput = edit
function press(group, key, value) {
  for (const item of document.querySelectorAll(group)) {
    item.setAttribute('aria-pressed', String(item.dataset[key] === value))
  }
}
function show(step) {
  const name = recipient.value.trim(),
    from = sender.value.trim()
  const titles = {
    write: 'A note. With flowers.',
    grow: 'Growing a garden…',
    wrap: 'For ' + name + '.',
    open: 'Just for you, ' + name + '.',
  }
  const captions = {
    write: 'Write someone a note. We’ll grow a garden from the details.',
    grow: quiet.checked ? 'Choosing flowers for your note.' : 'A few petals are still deciding.',
    wrap: from ? 'A little garden from ' + from + '.' : 'A little garden, wrapped for you.',
    open: from ? 'A garden from ' + from + '.' : 'A garden, grown from a note.',
  }
  const focusMoved = Object.values(screens).some((screen) => screen.contains(document.activeElement))
  packet.classList.remove('opening')
  canvas.dataset.step = step
  for (const [key, section] of Object.entries(screens)) section.hidden = key !== step
  press('.controls [data-step]', 'step', step)
  const title = find('#headline')
  if (step === 'write') title.replaceChildren('A note. ', document.createElement('br'), 'With flowers.')
  else title.textContent = titles[step]
  find('#sub').textContent = captions[step]
  find('#signature').textContent = from
  find('#opened details').hidden = !secret.value.trim()
  find('#opened details').open = false
  find('#opened details p').textContent = secret.value
  for (const p of document.querySelectorAll('.paper > .prose')) p.textContent = words.value
  find('[role=status]').textContent = titles[step]
  resize()
  if (focusMoved) nextAction[step].focus({ preventScroll: true })
}
function stop() {
  clearTimeout(timer)
  playing = false
  packet.classList.remove('opening')
  play.lastChild.textContent = 'Play sequence'
}
function reveal() {
  if (packet.classList.contains('opening')) return
  clearTimeout(timer)
  const finish = () => {
    stop()
    show('open')
  }
  if (isStill()) return finish()
  packet.classList.add('opening')
  timer = setTimeout(finish, 960)
}
function run(autoplay) {
  stop()
  playing = true
  play.lastChild.textContent = 'Stop sequence'
  show('grow')
  timer = setTimeout(
    () => {
      show('wrap')
      if (autoplay) timer = setTimeout(reveal, 1650)
      else stop()
    },
    isStill() ? 1100 : 2120,
  )
}
grow.onclick = () => run(false)
packet.onclick = reveal
play.onclick = () => (playing ? stop() : run(true))
for (const button of document.querySelectorAll('.controls [data-step]')) {
  button.onclick = () => {
    stop()
    show(button.dataset.step)
  }
}
find('#again').onclick = () => {
  stop()
  show('wrap')
}
find('#cancel').onclick = () => {
  stop()
  show('write')
}
for (const button of document.querySelectorAll('.review [data-theme]')) {
  button.onclick = () => {
    stop()
    clearHat()
    canvas.dataset.theme = button.dataset.theme
    press('.review [data-theme]', 'theme', canvas.dataset.theme)
    resize()
  }
}
find('#phone').onclick = (event) => {
  event.currentTarget.setAttribute('aria-pressed', String(canvas.classList.toggle('phone')))
  resize()
}
function preferences() {
  stop()
  clearHat()
  still.disabled = reduced.matches
  still.checked = reduced.matches || still.dataset.choice === 'true'
  canvas.classList.toggle('quiet', quiet.checked)
  canvas.classList.toggle('still', isStill())
  find('#hint').textContent = quiet.checked
    ? 'A short note is enough.'
    : 'One specific detail goes a long way.'
  show(canvas.dataset.step)
}
const sample = () =>
  quiet.checked ? 'I’m thinking of you. I’ll leave dinner at your door on Thursday.' : words.defaultValue
quiet.onchange = () => {
  if (words.value === words.defaultValue || words.value === words.dataset.sample) words.value = sample()
  words.dataset.sample = sample()
  preferences()
  edit()
}
const menu = find('.settings details')
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) menu.open = false
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    find('.settings summary').focus()
  }
})
find('#reset').onclick = () => {
  stop()
  recipient.value = recipient.defaultValue
  words.value = sample()
  sender.value = sender.defaultValue
  secret.value = ''
  toggleSecret(false)
  menu.open = false
  show('write')
  edit()
  recipient.focus()
}
still.onchange = () => {
  still.dataset.choice = String(still.checked)
  preferences()
}
reduced.onchange = preferences
preferences()
edit()
window.addEventListener('resize', resize)
document.fonts.ready.then(resize)
