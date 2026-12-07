# Tripsih TV

Независимые приложения и портфолио.

Публичный адрес: https://stilltripsih.github.io/

## Проекты
- WIMM: https://stilltripsih.github.io/whereismymoney/
- RedLine: https://stilltripsih.github.io/redline/
- SAAN (демо): https://saan-tropical-dining-demo.tripsih.chatgpt.site/

## Устройство
Статический HTML/CSS/JavaScript без сборки и сторонних библиотек. GitHub Pages публикует корень main. Обновление файлов в репозитории обновляет лендинг; приложения публикуются в своих репозиториях отдельно. Здесь нет service worker и изменений хранилищ приложений.

## Проверки
node --test copy-link.test.mjs
node --check app.mjs
node verify.mjs

Для локального просмотра нужен обычный статический HTTP-сервер, поддерживающий ES modules.

## Изменение каталога
В index.html измените описание, href, data-copy и видимый адрес вместе. Реальные адреса приложений сохраняйте; не добавляйте неработающие кнопки покупки или формы без получателя.
