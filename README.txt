BALAN STUDY — структура сайту
=============================
index.html            головна сторінка (весь текст — звичайний HTML, можна редагувати)
dlya-ditey/, dlya-pidlitkiv/, dlya-doroslykh/   окремі сторінки для дітей 6–11, підлітків 12–17, дорослих 18+
                      кожна зі своїм дизайном (стилі — у <style> сторінки); звичайний HTML, редагуйте прямо.
                      Структура: оффер → для кого → переваги → програма → результати → пробний урок → відгуки → FAQ.
assets/css/aud.css, assets/js/aud.js   спільна основа цих трьох сторінок (шапка, заявка в Telegram, FAQ, футер)
                      aud.js також підтягує «живі» відгуки з розкладу своєї вікової групи (<body data-aud="kids|teens|adults">;
                      групу учня обирає викладач у картці учня в розкладі).
assets/js/snow.js     сніг на всіх сторінках у листопаді–січні; перемикач у футері
404.html              сторінка «не знайдено»
robots.txt, sitemap.xml, site.webmanifest, favicon.ico, favicon.svg
assets/videos/        review-1.mp4 … review-5.mp4      (відеовідгуки)
assets/images/        dmytro-balan.webp                (ваше фото)
                      review-1-poster.jpg … review-5-poster.jpg (обкладинки відео)
                      og-image.jpg                     (картинка для Telegram/Facebook/Google)
                      favicon-*.png, icon-*.png, apple-touch-icon.png

ПЕРЕД ПУБЛІКАЦІЄЮ: замініть YOUR-DOMAIN.com на вашу адресу (з https://, без слеша в кінці)
у трьох файлах: index.html, robots.txt, sitemap.xml  (Знайти й замінити в редакторі).
Потім: Google Search Console -> додати сайт -> надіслати sitemap.xml.
Сайт треба відкривати через хостинг; папка assets має лежати поруч з index.html.
