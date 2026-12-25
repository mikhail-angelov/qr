import { track } from './analytics.js'

const status = document.querySelector('#status')
export const canvas = document.querySelector('canvas')
export const t = (ru, en) => document.documentElement.lang === 'ru' ? ru : en

export function message(text, error = false) {
  status.textContent = text
  status.classList.toggle('error', error)
}

export function showResult(visible) {
  document.querySelector('#placeholder').hidden = visible
  document.querySelector('#result').hidden = !visible
  message('')
}

export function fail(stage, text) {
  message(text, true)
  track('qr_error', { stage })
}

export async function copy(format, value) {
  try {
    if (format === 'image') {
      const png = new Promise((resolve, reject) =>
        canvas.toBlob(blob => blob ? resolve(blob) : reject()))
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
    } else {
      await navigator.clipboard.writeText(value)
    }
    message(t('Скопировано', 'Copied'))
    track(format === 'text' ? 'qr_text' : 'qr_copy', { format })
  } catch {
    fail('copy_' + format, t('Нет доступа к буферу обмена. Проверьте разрешения браузера.', 'Cannot copy. Check clipboard permissions.'))
  }
}
