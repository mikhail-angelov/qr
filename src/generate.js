import QRCode from 'qrcode'
import { track } from './analytics.js'
import { canvas, copy, fail, showResult, t } from './shared.js'

const input = document.querySelector('#url')
const target = document.querySelector('#target')
let started = false

input.addEventListener('input', () => {
  showResult(false)
  if (!started && input.value.trim()) {
    started = true
    track('qr_start')
  }
})

document.querySelector('#form').onsubmit = async event => {
  event.preventDefault()
  showResult(false)
  const raw = input.value.trim()
  let url
  try {
    const address = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw
    url = new URL(address)
    if (/[\\\s]/.test(raw) || !/^https?:\/\/[^/]/i.test(address)
      || url.username || url.password || (address !== raw && /^[a-z][\w+.-]*:\/\//i.test(raw))
      || (!url.hostname.includes('.') && url.hostname !== 'localhost' && !url.hostname.startsWith('['))) {
      throw new Error()
    }
  } catch {
    input.focus()
    fail('url', t('Введите адрес сайта, например example.com', 'Enter a website address such as example.com'))
    return
  }

  try {
    if (url.href.length > 1200) throw new Error()
    await QRCode.toCanvas(canvas, url.href, { margin: 4, scale: 8, errorCorrectionLevel: 'H' })
    canvas.removeAttribute('style')
    target.textContent = url.href
    showResult(true)
    started = false
    track('qr_created')
  } catch {
    fail('encode', t('Не удалось создать код. Попробуйте более короткую ссылку.', 'Could not create the code. Try a shorter URL.'))
  }
}

document.querySelector('#png').onclick = () => {
  const link = document.createElement('a')
  link.download = 'qrcode.png'
  link.href = canvas.toDataURL()
  link.click()
  track('qr_png')
}
document.querySelector('#copy').onclick = () => copy('image')
document.querySelector('#html').onclick = () =>
  copy('html', '<img src="' + canvas.toDataURL() + '" alt="QR code" width="256" height="256">')
