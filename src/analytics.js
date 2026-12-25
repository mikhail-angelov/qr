const id = 115651532
const lang = document.documentElement.lang
const consent = document.querySelector('#consent')
const key = 'qr-analytics'
let choice
try { choice = localStorage.getItem(key) } catch {}

function enable() {
  if (location.hostname !== 'qr.bconf.com') return
  if (!window.ym) {
    const ym = window.ym = function () { ym.a.push(arguments) }
    ym.a = []
    ym.l = Date.now()
    const script = document.createElement('script')
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
    script.async = true
    document.head.append(script)
  }

  const page = new URL(location.pathname, location.origin)
  const query = new URLSearchParams(location.search)
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const value = query.get(name)
    if (value && /^[\p{L}\p{N} _.-]{1,80}$/u.test(value)) page.searchParams.set(name, value)
  }
  window.ym(id, 'init', {
    url: page.href, referrer: document.referrer ? new URL(document.referrer).origin : '',
    clickmap: false, webvisor: false, trackLinks: false, disableYtm: true,
    accurateTrackBounce: true, params: { language: lang }
  })
}

function choose(value) {
  consent.hidden = true
  if (value === choice) return
  choice = value
  try { localStorage.setItem(key, value) } catch {}
  if (value === 'allow') enable()
  else window.ym?.(id, 'destruct')
}

if (choice === 'allow') enable()
if (!choice) consent.hidden = false
document.querySelector('#settings').onclick = () => {
  consent.hidden = false
  consent.scrollIntoView({ block: 'nearest' })
}
document.querySelector('#allow').onclick = () => choose('allow')
document.querySelector('#decline').onclick = () => choose('decline')

export function track(event, details = {}) {
  if (choice === 'allow') window.ym?.(id, 'reachGoal', event, { language: lang, ...details })
}
