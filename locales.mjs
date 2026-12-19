export const LANGUAGE_KEY = 'tripsih-tv.language.v1';
export const languageNames = { en: 'English', de: 'Deutsch', uk: 'Українська', th: 'ไทย' };
const rows = {
  workLink: ['In progress · Try demos', 'In Arbeit · Demos testen', 'У розробці · Спробувати', 'กำลังพัฒนา · ลองใช้เดโม'],
  pageTitle: ['Tripsih TV — thoughtfully made apps', 'Tripsih TV — durchdachte Apps', 'Tripsih TV — продумані застосунки', 'Tripsih TV — แอปที่ใส่ใจทุกรายละเอียด'],
  pageDescription: ['Independent web apps for everyday life. Free radio, WIMM, RedLine and the SAAN restaurant demo. All your app links in one place.', 'Unabhängige Web-Apps für den Alltag. Kostenloses Radio, WIMM, RedLine und die Restaurant-Demo SAAN. Alle Apps an einem Ort.', 'Незалежні вебзастосунки для щоденних справ. Безкоштовне радіо, WIMM, RedLine і ресторанне демо SAAN. Усі посилання в одному місці.', 'เว็บแอปอิสระสำหรับชีวิตประจำวัน วิทยุฟรี WIMM, RedLine และเดโมร้านอาหาร SAAN รวมลิงก์แอปไว้ในที่เดียว'],
  skip: ['Skip to apps', 'Zu den Apps', 'Перейти до застосунків', 'ข้ามไปที่แอป'],
  home: ['Tripsih TV — back to top', 'Tripsih TV — nach oben', 'Tripsih TV — на початок', 'Tripsih TV — กลับด้านบน'],
  navigation: ['Main navigation', 'Hauptnavigation', 'Основна навігація', 'เมนูหลัก'],
  apps: ['Apps', 'Apps', 'Застосунки', 'แอป'],
  approach: ['Approach', 'Ansatz', 'Підхід', 'แนวทาง'],
  language: ['Language', 'Sprache', 'Мова', 'ภาษา'],
  automatic: ['Automatic', 'Automatisch', 'Автоматично', 'อัตโนมัติ'],
  independent: ['Independent app development', 'Unabhängige App-Entwicklung', 'Незалежна розробка застосунків', 'พัฒนาแอปอย่างอิสระ'],
  heroFirst: ['Less clutter.', 'Weniger Ballast.', 'Менше зайвого.', 'เรียบง่ายขึ้น'],
  heroSecond: ['More purpose.', 'Mehr Nutzen.', 'Більше користі.', 'ได้ประโยชน์มากขึ้น'],
  heroDescription: ['I create apps that make everyday tasks easier. Simple to use. Thoughtful in every detail.', 'Ich entwickle Apps, die den Alltag erleichtern. Einfach zu bedienen. Bis ins Detail durchdacht.', 'Створюю застосунки, які допомагають у щоденних справах. Прості у використанні. Продумані до дрібниць.', 'ผมสร้างแอปที่ช่วยให้เรื่องในชีวิตประจำวันง่ายขึ้น ใช้งานง่าย และใส่ใจทุกรายละเอียด'],
  browse: ['Explore the apps', 'Apps entdecken', 'Переглянути застосунки', 'ดูแอปทั้งหมด'],
  how: ['How I work', 'So arbeite ich', 'Як я працюю', 'วิธีทำงานของผม'],
  finance: ['Finance', 'Finanzen', 'Фінанси', 'การเงิน'],
  rhythm: ['Daily rhythm', 'Tagesrhythmus', 'Ритм дня', 'จังหวะชีวิต'],
  business: ['Business tools', 'Lösungen fürs Geschäft', 'Рішення для бізнесу', 'เครื่องมือธุรกิจ'],
  artCaption: ['From an idea to an app.', 'Von der Idee zur App.', 'Від ідеї до застосунку.', 'จากไอเดียสู่แอป'],
  products: ['Products & experiments', 'Produkte & Experimente', 'Продукти й експерименти', 'ผลงานและการทดลอง'],
  made: ['Made for everyday life.', 'Für den Alltag gemacht.', 'Створено для життя.', 'สร้างมาเพื่อชีวิตประจำวัน'],
  tryFirst: ['Open it. Try it.', 'Öffnen. Ausprobieren.', 'Відкрити. Спробувати.', 'เปิด ลองใช้'],
  trySecond: ['Keep it close.', 'Immer griffbereit.', 'Зберегти для себе.', 'เก็บไว้ใกล้มือ'],
  radio: ['Free radio', 'Kostenloses Radio', 'Безкоштовне радіо', 'วิทยุฟรี'],
  radioDescription: ['A free radio player for everyday listening. Tune in to BBC Radio 6 Music with a simple, focused interface.', 'Ein kostenloser Radioplayer für jeden Tag. BBC Radio 6 Music hören — mit einer einfachen, übersichtlichen Oberfläche.', 'Безкоштовний радіоплеєр на щодень. Слухайте BBC Radio 6 Music у простому й зручному інтерфейсі.', 'เครื่องเล่นวิทยุฟรีสำหรับทุกวัน ฟัง BBC Radio 6 Music ผ่านหน้าจอที่เรียบง่ายและใช้งานสะดวก'],
  liveRadio: ['Live radio', 'Live-Radio', 'Прямий ефір', 'วิทยุสด'],
  simplePlayer: ['Simple player', 'Einfacher Player', 'Простий плеєр', 'เครื่องเล่นที่เรียบง่าย'],
  listen: ['Listen to radio', 'Radio hören', 'Слухати радіо', 'ฟังวิทยุ'],
  radioCopy: ['Copy the radio link', 'Radiolink kopieren', 'Скопіювати посилання на радіо', 'คัดลอกลิงก์วิทยุ'],
  wimmDescription: ['Know where your money goes. Expenses, budgets and savings, together in one app.', 'Wissen, wohin das Geld geht. Ausgaben, Budgets und Ersparnisse in einer App.', 'Розуміти, куди йдуть гроші. Витрати, бюджети й заощадження в одному застосунку.', 'รู้ว่าเงินของคุณไปไหน รวมรายจ่าย งบประมาณ และเงินออมไว้ในแอปเดียว'],
  budgets: ['Budgets & currencies', 'Budgets & Währungen', 'Бюджети й валюти', 'งบประมาณและสกุลเงิน'],
  expenses: ['Expense history', 'Ausgabenverlauf', 'Історія витрат', 'ประวัติรายจ่าย'],
  receipts: ['AI receipt reading', 'Belege mit KI erfassen', 'Аналіз чеків з AI', 'อ่านใบเสร็จด้วย AI'],
  open: ['Open app', 'App öffnen', 'Відкрити застосунок', 'เปิดแอป'],
  copy: ['Copy link', 'Link kopieren', 'Скопіювати посилання', 'คัดลอกลิงก์'],
  wimmCopy: ['Copy the Where Is My Money link', 'Link zu Where Is My Money kopieren', 'Скопіювати посилання на Where Is My Money', 'คัดลอกลิงก์ Where Is My Money'],
  rhythmCaption: ['WORKDAY RHYTHM', 'DEIN ARBEITSRHYTHMUS', 'РИТМ РОБОЧОГО ДНЯ', 'จังหวะของวันทำงาน'],
  redlineDescription: ['Desk work with room to move. Plan your day, take stretch breaks and make time for yourself.', 'Am Schreibtisch arbeiten und in Bewegung bleiben. Den Tag planen, Bewegungspausen machen und Zeit für sich finden.', 'Працювати за столом і пам’ятати про рух. План дня, розминки й час для себе.', 'ทำงานที่โต๊ะโดยไม่ลืมขยับร่างกาย วางแผนวัน พักยืดเหยียด และให้เวลากับตัวเอง'],
  routines: ['Daily routines', 'Tagesabläufe', 'Режими дня', 'กิจวัตรประจำวัน'],
  stretches: ['Stretch reminders', 'Bewegungserinnerungen', 'Нагадування про розминку', 'เตือนให้ยืดเหยียด'],
  timers: ['Timer & stopwatch', 'Timer & Stoppuhr', 'Таймер і секундомір', 'นาฬิกานับถอยหลังและจับเวลา'],
  redlineCopy: ['Copy the RedLine link', 'Link zu RedLine kopieren', 'Скопіювати посилання на RedLine', 'คัดลอกลิงก์ RedLine'],
  demo: ['Demo', 'Demo', 'Демо', 'เดโม'],
  restaurantCaption: ['RESTAURANT EXPERIENCE', 'DIGITALES RESTAURANTERLEBNIS', 'ЦИФРОВИЙ ДОСВІД РЕСТОРАНУ', 'ประสบการณ์ดิจิทัลสำหรับร้านอาหาร'],
  saanDescription: ['A digital restaurant experience: from exploring the menu to choosing a table and requesting a reservation.', 'Ein digitales Restauranterlebnis: von der Speisekarte über die Tischauswahl bis zur Reservierungsanfrage.', 'Цифровий досвід для ресторану: від знайомства з меню до вибору столика й запиту на бронювання.', 'ประสบการณ์ดิจิทัลสำหรับร้านอาหาร ตั้งแต่ดูเมนู เลือกโต๊ะ ไปจนถึงส่งคำขอจอง'],
  menu: ['Menu & cart', 'Speisekarte & Warenkorb', 'Меню й кошик', 'เมนูและตะกร้า'],
  tables: ['Table selection', 'Tischauswahl', 'Вибір столика', 'เลือกโต๊ะ'],
  reservations: ['Reservation requests', 'Reservierungsanfragen', 'Запити на бронювання', 'คำขอจองโต๊ะ'],
  viewDemo: ['Explore demo', 'Demo ansehen', 'Переглянути демо', 'ดูเดโม'],
  saanCopy: ['Copy the SAAN demo link', 'Link zur SAAN-Demo kopieren', 'Скопіювати посилання на демо SAAN', 'คัดลอกลิงก์เดโม SAAN'],
  catalogNote: ['SAAN is a demonstration project. AI features in WIMM use your own provider API key.', 'SAAN ist ein Demonstrationsprojekt. Für KI-Funktionen in WIMM wird ein eigener API-Schlüssel benötigt.', 'SAAN — демонстраційний проєкт. Можливості AI у WIMM працюють з особистим API-ключем провайдера.', 'SAAN เป็นโปรเจกต์สาธิต ฟีเจอร์ AI ใน WIMM ใช้คีย์ API ส่วนตัวจากผู้ให้บริการของคุณ'],
  myApproach: ['My approach', 'Mein Ansatz', 'Мій підхід', 'แนวทางของผม'],
  taskFirst: ['The task comes first.', 'Erst die Aufgabe.', 'Спочатку завдання.', 'เริ่มจากสิ่งที่ต้องทำ'],
  restSecond: ['Everything else follows.', 'Dann alles andere.', 'Потім усе інше.', 'แล้วจึงออกแบบสิ่งที่เหลือ'],
  approachDescription: ['From early sketches to a working app. I test ideas in everyday use and refine what really matters.', 'Von den ersten Skizzen bis zur funktionierenden App. Ich erprobe Ideen im Alltag und verbessere, was wirklich zählt.', 'Від перших ескізів до робочої версії. Перевіряю ідеї у використанні й удосконалюю те, що справді важливо.', 'จากแบบร่างแรกสู่แอปที่ใช้งานได้จริง ผมทดลองไอเดียในการใช้งานประจำวัน และปรับปรุงสิ่งที่สำคัญจริง ๆ'],
  clarityTitle: ['Clear from the first screen', 'Vom ersten Bildschirm an klar', 'Зрозуміло з першого екрана', 'เข้าใจได้ตั้งแต่หน้าแรก'],
  clarityDescription: ['A clear hierarchy, a calm interface and care for the things you use every day.', 'Klare Strukturen, eine ruhige Oberfläche und Sorgfalt bei den Dingen, die täglich gebraucht werden.', 'Чітка ієрархія, спокійний інтерфейс і увага до того, чим користуєшся щодня.', 'ลำดับข้อมูลชัดเจน หน้าจอสบายตา และใส่ใจกับสิ่งที่คุณใช้ทุกวัน'],
  purposeTitle: ['Built around a real need', 'Für einen echten Bedarf', 'Для реальної потреби', 'สร้างจากความต้องการจริง'],
  purposeDescription: ['A personal tool or a business solution — the features start with what someone needs to do.', 'Persönliches Werkzeug oder Geschäftslösung — die Funktionen beginnen bei dem, was Menschen erreichen möchten.', 'Особистий інструмент чи рішення для бізнесу — функціональність починається з потреби.', 'ไม่ว่าจะเป็นเครื่องมือส่วนตัวหรือโซลูชันธุรกิจ ทุกฟีเจอร์เริ่มจากสิ่งที่ผู้ใช้ต้องการทำ'],
  iterationTitle: ['Better through use', 'Besser durch Nutzung', 'Розвиток через практику', 'พัฒนาจากการใช้งานจริง'],
  iterationDescription: ['Apps evolve with experience. Feedback becomes the next improvement.', 'Apps wachsen mit der Erfahrung. Aus Rückmeldungen wird die nächste Verbesserung.', 'Застосунки змінюються разом із досвідом використання. Зворотний зв’язок стає наступним покращенням.', 'แอปเติบโตไปพร้อมกับประสบการณ์ ข้อเสนอแนะนำไปสู่การปรับปรุงครั้งต่อไป'],
  oneLink: ['One link. All the apps.', 'Ein Link. Alle Apps.', 'Одне посилання на всі застосунки', 'ลิงก์เดียว รวมทุกแอป'],
  nearby: ['Everything, close at hand.', 'Alles griffbereit.', 'Тепер усе поруч.', 'ทุกอย่างอยู่ใกล้มือ'],
  saveDescription: ['Save this page and keep your favourite apps within reach.', 'Diese Seite speichern und die Lieblings-Apps immer zur Hand haben.', 'Збережіть цю сторінку — потрібний застосунок завжди буде під рукою.', 'บันทึกหน้านี้ไว้ เพื่อเปิดแอปที่ต้องการได้สะดวกทุกเมื่อ'],
  copySite: ['Copy website link', 'Website-Link kopieren', 'Скопіювати адресу сайту', 'คัดลอกลิงก์เว็บไซต์'],
  footer: ['Independent apps. Care in every detail.', 'Unabhängige Apps. Sorgfalt bis ins Detail.', 'Незалежні застосунки. Увага до деталей.', 'แอปอิสระ ใส่ใจทุกรายละเอียด'],
  copied: ['Link copied', 'Link kopiert', 'Посилання скопійовано', 'คัดลอกลิงก์แล้ว'],
  close: ['Close', 'Schließen', 'Закрити', 'ปิด'],
  copyTitle: ['Copy this link', 'Diesen Link kopieren', 'Скопіюйте посилання', 'คัดลอกลิงก์นี้'],
  copyDescription: ['Your browser could not access the clipboard. Select the address and copy it manually.', 'Der Browser konnte nicht auf die Zwischenablage zugreifen. Die Adresse markieren und manuell kopieren.', 'Браузер не надав доступ до буфера обміну. Виділіть адресу й скопіюйте її вручну.', 'เบราว์เซอร์ไม่สามารถเข้าถึงคลิปบอร์ดได้ เลือกที่อยู่แล้วคัดลอกด้วยตัวเอง'],
  copyAddress: ['Address to copy', 'Adresse zum Kopieren', 'Адреса для копіювання', 'ที่อยู่สำหรับคัดลอก'],
  done: ['Done', 'Fertig', 'Готово', 'เสร็จแล้ว'],
  notFoundTitle: ['Page not found — Tripsih TV', 'Seite nicht gefunden — Tripsih TV', 'Сторінку не знайдено — Tripsih TV', 'ไม่พบหน้านี้ — Tripsih TV'],
  notFound: ['Nothing here yet.', 'Hier ist noch nichts.', 'Тут поки порожньо.', 'ยังไม่มีอะไรที่นี่'],
  notFoundDescription: ['All the apps and links are on the home page.', 'Alle Apps und Links sind auf der Startseite.', 'Усі застосунки й посилання є на головній сторінці.', 'แอปและลิงก์ทั้งหมดอยู่ที่หน้าแรก'],
  backApps: ['Back to apps', 'Zu den Apps', 'До застосунків', 'กลับไปที่แอป'],
};
Object.assign(rows, {
  "pageTitle": [
    "Tripsih TV — useful apps, ready to try",
    "Tripsih TV — praktische Apps zum Ausprobieren",
    "Tripsih TV — корисні застосунки, які можна спробувати",
    "Tripsih TV — แอปที่มีประโยชน์ พร้อมให้ลอง"
  ],
  "pageDescription": [
    "Free radio, personal finance, a better workday and a restaurant demo. Try four apps right on this page.",
    "Kostenloses Radio, persönliche Finanzen, ein besserer Arbeitstag und eine Restaurant-Demo. Vier Apps direkt hier ausprobieren.",
    "Безкоштовне радіо, особисті фінанси, зручний робочий день і демо ресторану. Спробуйте чотири застосунки просто на цій сторінці.",
    "วิทยุฟรี การเงินส่วนตัว วันทำงานที่ดีขึ้น และเดโมร้านอาหาร ลองทั้งสี่แอปได้ในหน้านี้"
  ],
  "heroFirst": [
    "Useful apps.",
    "Praktische Apps.",
    "Корисні застосунки.",
    "แอปที่มีประโยชน์"
  ],
  "heroSecond": [
    "Try them here.",
    "Direkt hier testen.",
    "Спробуйте їх тут.",
    "ลองได้ที่นี่"
  ],
  "heroDescription": [
    "Listen to radio, manage your money, plan a healthier workday or explore a restaurant. Open a card and try it here.",
    "Radio hören, Geld im Blick behalten, den Arbeitstag gestalten oder ein Restaurant entdecken. Karte öffnen und direkt ausprobieren.",
    "Слухайте радіо, керуйте грошима, плануйте робочий день або перегляньте ресторан. Розкрийте картку й спробуйте.",
    "ฟังวิทยุ จัดการเงิน วางแผนวันทำงาน หรือสำรวจร้านอาหาร เปิดการ์ดแล้วลองใช้ได้เลย"
  ],
  "radioDescription": [
    "Free live BBC Radio 6 Music in a simple player.",
    "BBC Radio 6 Music live und kostenlos im einfachen Player.",
    "Безкоштовний прямий ефір BBC Radio 6 Music у простому плеєрі.",
    "ฟัง BBC Radio 6 Music สดฟรี ผ่านเครื่องเล่นที่เรียบง่าย"
  ],
  "wimmDescription": [
    "Track spending, plan budgets and see what is left.",
    "Ausgaben erfassen, Budgets planen und den Überblick behalten.",
    "Записуйте витрати, плануйте бюджети й стежте за залишком.",
    "บันทึกรายจ่าย วางแผนงบประมาณ และดูเงินที่เหลือ"
  ],
  "redlineDescription": [
    "Plan your workday and remember to move.",
    "Den Arbeitstag planen und Bewegung nicht vergessen.",
    "Плануйте робочий день і не забувайте рухатися.",
    "วางแผนวันทำงานและไม่ลืมขยับร่างกาย"
  ],
  "saanDescription": [
    "Explore a restaurant menu and table booking demo.",
    "Speisekarte und Tischreservierung als Demo entdecken.",
    "Перегляньте демо меню ресторану й бронювання столика.",
    "สำรวจเดโมเมนูร้านอาหารและการจองโต๊ะ"
  ],
  "chooseApp": [
    "Choose an app",
    "App auswählen",
    "Оберіть застосунок",
    "เลือกแอป"
  ],
  "tryApp": [
    "Try it here",
    "Hier ausprobieren",
    "Спробувати тут",
    "ลองใช้ที่นี่"
  ],
  "collapseApp": [
    "Collapse app",
    "App einklappen",
    "Згорнути застосунок",
    "ย่อแอป"
  ],
  "livePreview": [
    "Live app",
    "Live-App",
    "Справжній застосунок",
    "แอปที่ใช้งานได้จริง"
  ],
  "loadingApp": [
    "Loading app…",
    "App wird geladen…",
    "Завантаження застосунку…",
    "กำลังโหลดแอป…"
  ],
  "loadHelp": [
    "Taking longer? Try again or open separately.",
    "Dauert es länger? Erneut versuchen oder separat öffnen.",
    "Завантаження триває? Спробуйте ще раз або відкрийте окремо.",
    "โหลดนานกว่าปกติ? ลองอีกครั้งหรือเปิดแยก"
  ],
  "retry": [
    "Try again",
    "Erneut versuchen",
    "Спробувати ще раз",
    "ลองอีกครั้ง"
  ],
  "openSeparately": [
    "Open separately",
    "Separat öffnen",
    "Відкрити окремо",
    "เปิดแยก"
  ],
  "demoBrief": [
    "Restaurant demo",
    "Restaurant-Demo",
    "Демо ресторану",
    "เดโมร้านอาหาร"
  ]
});
export const dictionaries = Object.fromEntries(Object.keys(languageNames).map((lang,index)=>[lang,Object.fromEntries(Object.entries(rows).map(([key,translations])=>[key,translations[index]]))]));
const supported = value => typeof value === 'string' && Object.hasOwn(languageNames, value);
export function resolveLanguage(saved, browserLanguages = []) {
  if (supported(saved)) return saved;
  for (const locale of Array.isArray(browserLanguages) ? browserLanguages : []) {
    const base = typeof locale === 'string' ? locale.toLowerCase().split(/[-_]/)[0] : '';
    if (supported(base)) return base;
  }
  return 'en';
}
export function readLanguagePreference(storage) {
  try { const value = storage?.getItem(LANGUAGE_KEY); return supported(value) ? value : null; } catch { return null; }
}
export function saveLanguagePreference(storage, value) {
  try { if (supported(value)) storage?.setItem(LANGUAGE_KEY, value); else storage?.removeItem(LANGUAGE_KEY); } catch { /* Language selection still works for this visit. */ }
}
