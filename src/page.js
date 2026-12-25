const content = {
  ru: {
    generate: {
      title: 'Генератор QR-кодов онлайн — создать QR-код для ссылки',
      heading: 'Создать QR-код для ссылки',
      description: 'Превратите ссылку в QR-код бесплатно и без регистрации. Скачайте PNG для печати, скопируйте изображение или вставьте готовый HTML на сайт.',
      help: [
        ['Как создать QR-код?', 'Вставьте адрес страницы и нажмите «Создать QR-код». Для адреса без протокола добавится HTTPS. Проверьте ссылку под кодом перед скачиванием.'],
        ['Как напечатать код?', 'Сохраните PNG. Оставьте белую рамку по краям и проверьте код камерой телефона на пробном отпечатке. Чем короче ссылка, тем проще узор.'],
        ['Есть ли срок действия?', 'В код записана сама ссылка. Он работает, пока доступен адрес. Чтобы заменить адрес в коде, создайте новый QR-код.']
      ]
    },
    decode: {
      title: 'Считать QR-код с картинки онлайн — распознать по фото',
      heading: 'Считать QR-код с картинки',
      description: 'Выберите фото или скриншот с QR-кодом. Узнайте, какая ссылка или текст в нём записаны, без камеры и отправки файла на сервер.',
      help: [
        ['Как прочитать код с экрана?', 'Сделайте скриншот и выберите его здесь. На компьютере можно перетащить файл в область загрузки или вставить картинку из буфера обмена.'],
        ['Код не распознаётся?', 'Обрежьте снимок вокруг одного кода, оставив светлые поля. Проверьте, что видны все четыре угла и на фото нет бликов.'],
        ['Что произойдёт со ссылкой?', 'Сайт покажет содержимое кода. Перехода по ссылке не будет. Перед открытием проверьте адрес и убедитесь, что доверяете сайту.']
      ]
    }
  },
  en: {
    generate: {
      title: 'Free QR code generator for URLs – Download PNG',
      heading: 'Create a QR code for a link',
      description: 'Turn a URL into a QR code for free without an account. Download a PNG for print, copy the image or embed it on your website with HTML.',
      help: [
        ['How do I make a QR code?', 'Paste the page address and choose Create QR code. Addresses without a protocol use HTTPS. Check the link below the code before downloading.'],
        ['How do I print the code?', 'Download the PNG. Keep the white border intact and scan a test print with your phone. A shorter link makes a simpler pattern.'],
        ['Will my code expire?', 'The QR code stores the link itself. It works as long as the address is available. To encode a different address, make a new code.']
      ]
    },
    decode: {
      title: 'Read a QR code from an image – Online QR scanner',
      heading: 'Read a QR code from an image',
      description: 'Scan a QR code from a photo or screenshot for free. Read the link or text in your browser without a camera or a server upload.',
      help: [
        ['How do I scan a screenshot?', 'Take a screenshot and select it here. On a computer you can also drop the file or paste an image from the clipboard.'],
        ['Why is the code unreadable?', 'Crop the image to one code with a clear border. Keep all four corners visible and try a photo without glare.'],
        ['Will a link open automatically?', 'The scanner shows the contents first. Check the address and make sure you trust the destination before opening it.']
      ]
    }
  }
}

function pathFor(lang, tool) {
  return (lang === 'ru' ? '/' : '/en/') + (tool === 'decode' ? 'decode/' : '')
}

export function render(origin, lang, tool) {
  const ru = lang === 'ru'
  const other = ru ? 'en' : 'ru'
  const t = (russian, english) => ru ? russian : english
  const path = pathFor(lang, tool)
  const { title, heading, description, help } = content[lang][tool]
  const generator = tool === 'generate'
  const canonical = origin + path
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Bconf</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ru" href="${origin + pathFor('ru', tool)}">
  <link rel="alternate" hreflang="en" href="${origin + pathFor('en', tool)}">
  <link rel="alternate" hreflang="x-default" href="${origin + pathFor('ru', tool)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta name="referrer" content="strict-origin">
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/${tool}.js"></script>
</head>
<body>
  <header>
    <a class="brand" href="${pathFor(lang, 'generate')}"><span aria-hidden="true"></span>Bconf QR</a>
    <a href="${pathFor(other, tool)}" lang="${other}" hreflang="${other}">${t('English','Русский')}</a>
  </header>
  <main>
    <h1>${heading}</h1>
    <p class="intro">${description}</p>
    <section class="tool">
      <nav aria-label="${t('Инструменты','Tools')}">
        <a href="${pathFor(lang,'generate')}" ${generator ? 'aria-current="page"' : ''}>${t('Создать','Generate')}</a>
        <a href="${pathFor(lang,'decode')}" ${generator ? '' : 'aria-current="page"'}>${t('Распознать','Decode')}</a>
      </nav>
      <noscript>${t('Включите JavaScript для работы с QR-кодами.', 'Enable JavaScript to work with QR codes.')}</noscript>
      <div class="workspace">
        <div>
        ${generator ? `
          <form id="form">
            <label for="url">${t('Ссылка на страницу','Page URL')}</label>
            <input id="url" type="text" inputmode="url" placeholder="https://example.com" autocomplete="off" autocapitalize="off" spellcheck="false">
            <button type="submit">${t('Создать QR-код','Create QR code')}</button>
          </form>` : `
          <button type="button" id="drop">
            <strong>${t('Выбрать изображение','Choose image')}</strong>
            ${t('Перетащите или вставьте файл','Drop or paste an image')}<br>PNG, JPEG, WebP · ${t('до 20 МБ','up to 20 MB')}
          </button>
          <input type="file" id="file" hidden accept="image/png,image/jpeg,image/webp">`}
          <p id="status" role="status"></p>
          <p class="private">${t('Обработка на вашем устройстве','Processed on your device')}</p>
        </div>
        <div class="output">
          <div id="placeholder">${generator ? t('Здесь появится QR-код','QR code preview') : t('Здесь появится результат','Decoded result')}</div>
          <div id="result" hidden class="ym-hide-content">
            ${generator ? `
            <canvas role="img" aria-label="QR"></canvas>
            <p id="target" dir="auto"></p>
            <div class="buttons">
              <button id="png">${t('Скачать PNG','Download PNG')}</button>
              <button id="copy">${t('Копировать QR','Copy QR')}</button>
              <button id="html">${t('Копировать HTML','Copy HTML')}</button>
            </div>` : `
            <canvas aria-hidden="true"></canvas>
            <div id="text" dir="auto"></div>
            <button id="copy">${t('Копировать текст','Copy text')}</button>`}
          </div>
        </div>
      </div>
    </section>
    <section id="consent" hidden>
      <p>${t('Можно использовать Яндекс Метрику? С cookies она собирает статистику посещений, действий и ошибок. Ссылки из поля ввода, изображения и содержимое кодов в события не включаются.', 'Allow Yandex Metrica to use cookies to measure visits, actions and errors? Events exclude entered links, images and QR contents.')}
      <a href="https://${t('yandex.ru','yandex.com')}/legal/confidential/${lang}/" target="_blank" rel="noreferrer">${t('Политика Яндекса','Yandex privacy policy')}</a></p>
      <div class="buttons"><button id="allow">${t('Разрешить','Allow')}</button><button id="decline">${t('Отказаться','Decline')}</button></div>
    </section>
    <section class="help">
    ${help.map(([question, answer]) => `<article><h2>${question}</h2><p>${answer}</p></article>`).join('\n')}
    </section>
  </main>
  <footer>
    <button id="settings">${t('Настройки аналитики','Analytics settings')}</button>
    <a href="/licenses.txt">${t('Лицензии','Licenses')}</a>
  </footer>
</body>
</html>`
  return { path, html }
}
