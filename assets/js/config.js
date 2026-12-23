/* ============================================================
   Единое место для заменяемых ссылок и медиа.
   Пути относительно корня сайта. Пустая строка = ещё не подключено
   (ссылка станет неактивной, видео — останется постером).
   ============================================================ */
window.SITE_CONFIG = {
  links: {
    telegram: "https://t.me/Pananastas",
    linkedin: "https://www.linkedin.com/in/%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B0%D1%81%D0%B8%D1%8F-%D0%BF%D0%B0%D0%BD%D0%B0%D1%81%D0%B5%D0%BD%D0%BA%D0%BE-17247123a",
    email: "mailto:panstasv74@gmail.com",
    cv: "https://drive.google.com/file/d/19bI3hENq_K-FSuEk9Gq9K6Rxr3Hy3-Gz/view?usp=sharing",
    cvEn: "",                             // ← CV на английском; пока пусто, в английской версии открывается cv
    skyproLanding: "",                    // ← ссылка на лендинг «Аналитик данных» (кнопка «Посмотреть лендинг» в кейсе Skypro)
    lationsSite: "lations/site/index.html" // полноценный лендинг Lations (кнопка «Открыть сайт» и iframe-демонстрация)
  },
  media: {
    colorsVideo: "assets/media/skypro-colors-motion.mp4",     // Skypro, брендинг, палитра
    stratosVideo: "assets/media/stratos-type-motion.mp4",     // Skypro, брендинг, шрифт Stratos
    skyproCardVideo: "assets/media/skypro-card.mp4",       // главная, карточка Skypro (аннотация 4)
    selfomateLogoAnimation: "assets/media/selfomate-logo-shutter.mp4", // главная, Selfomate (аннотация 6)
    lationsPreviewImage: "assets/img/lations-site-long.webp", // главная, прокрутка сайта в карточке Lations (аннотация 5)
    girlEnterVideo: "assets/media/lations-girl-enter-marquee.mp4", // Lations, слева в первом ряду (аннотация 8)
    chooseVideo: "assets/media/lations-choose-how-they-pay.mp4", // Lations, справа в первом ряду (аннотация 9)
    coinsVideo: "assets/media/lations-coins-rain.mp4",           // Lations, графика с монетами (аннотации 13–14)
  }
};
