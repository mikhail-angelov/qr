import jsQR from 'jsqr'
import { track } from './analytics.js'
import { canvas, copy, fail, message, showResult, t } from './shared.js'

const fileInput = document.querySelector('#file')
const drop = document.querySelector('#drop')
const text = document.querySelector('#text')
let selection = 0

function renderText(value) {
  text.textContent = value
  if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) return
  const url = new URL(value)
  if (url.username || url.password) return
  const link = document.createElement('a')
  link.href = url.href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.textContent = value
  text.replaceChildren(link)
}

async function decode(file, source) {
  if (!file) return
  const current = ++selection
  const start = performance.now()
  showResult(false)
  text.replaceChildren()
  track('qr_selected', { source })
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
    fail('file', t('Выберите PNG, JPEG или WebP до 20 МБ.', 'Choose a PNG, JPEG or WebP up to 20 MB.'))
    return
  }
  message(t('Распознаём…', 'Reading…'))
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    if (current !== selection) return
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const result = jsQR(pixels.data, pixels.width, pixels.height)
    if (!result?.data) {
      fail('no_code', t('QR-код не найден. Попробуйте обрезать фото вокруг кода.', 'No QR code found. Try cropping around the code.'))
      return
    }
    renderText(result.data)
    showResult(true)
    const elapsed = performance.now() - start
    track('qr_read', { source, duration: elapsed < 500 ? 'under_500ms' : elapsed < 2000 ? '500ms_to_2s' : 'over_2s' })
  } catch {
    if (current === selection) fail('decode', t('Не удалось прочитать изображение.', 'Could not read the image.'))
  } finally {
    bitmap?.close()
  }
}

drop.onclick = () => fileInput.click()
fileInput.onchange = () => {
  decode(fileInput.files[0], 'picker')
  fileInput.value = ''
}
drop.ondragover = event => {
  event.preventDefault()
  drop.classList.add('over')
}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = event => {
  event.preventDefault()
  drop.classList.remove('over')
  decode(event.dataTransfer.files[0], 'drop')
}
document.onpaste = event => decode(event.clipboardData.files[0], 'paste')
document.querySelector('#copy').onclick = () => copy('text', text.textContent)
