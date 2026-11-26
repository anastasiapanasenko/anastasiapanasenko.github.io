/*
 * Конфигурация промостраницы «Это на Новый год. Но тебе уже можно».
 * Тексты, предложения, условия, пути к картинкам и параметры акции — здесь.
 * Позиции слоёв сцены сгенерированы из Figma-файла в js/scene-data.js.
 */
window.PROMO_CONFIG = {
  /* ---------- Параметры акции ---------- */
  promo: {
    yearLabel: '2024',          // как в макете
    endDate: '2026-12-31T23:59:59',
    timeZone: 'Europe/Moscow',
    enforceEndDate: false       // автоматического обратного отсчёта нет намеренно
  },

  /* ---------- Шрифты ----------
   * Заголовки — ST-Brigantina, текст и кнопки — StratosSkyeng (файлы в assets/fonts). */
  fonts: {
    display: "'ST-Brigantina', 'Oranienbaum', 'Times New Roman', serif",
    body: "'StratosSkyeng', 'Stratos Skyeng', 'Golos Text', 'Helvetica Neue', Arial, sans-serif"
  },

  images: {
    dir: 'assets/img/f/',
    background: '#630900',   // цвет фона страницы
    wallpaper: null,         // обои отключены; чтобы вернуть: 'assets/img/f/wallpaper.webp'
    posterPaper: 'assets/img/poster-paper.jpg',
    logo: 'assets/img/logo-skypro.webp',
    logoAlt: 'Skypro от Skyeng',
    fridgeClosedDesktop: 'assets/img/f/fridge-closed.webp'
  },

  /* ---------- Тексты постера (по макету) ---------- */
  poster: {
    title: 'Это на Новый год. Но тебе уже можно',
    closed: {
      text: 'Приберегли для тебя подарки, которые пригодятся в новом году. Открывай холодильник и выбирай свой.',
      button: 'Я только посмотрю',
      buttonMobile: 'Хочу посмотреть'
    },
    open: {
      text: 'Подарки уже на полках. Нажимай на свёртки и смотри, что мы приготовили для тебя.',
      button: 'Забрать все подарки',
      buttonMobile: 'Забрать все подарки'
    },
    handleHint: 'Тебе можно',
    handleLabel: 'Открыть холодильник',
    doorLabel: 'Закрыть холодильник'
  },

  /* ---------- Предложения и их поп-апы (тексты и цвета из макета) ---------- */
  offers: [
    {
      id: 'discount10',
      tag: 'На большие планы',
      name: 'Скидка 10% на тарифы с трудоустройством',
      color: '#2d6200',
      ball: { image: 'assets/img/f/ball-discount.webp', alt: 'Ёлочный шар с надписью −10%' },
      title: 'скидки 10% на\u00a0тарифы с\u00a0трудоустройством',
      description: 'Сэкономьте деньги и получите гарантию трудоустройства после обучения в Skypro.',
      terms: null    // точные условия будут предоставлены отдельно
    },
    {
      id: 'skyeng5',
      tag: 'Чтобы понимать больше',
      name: '5 уроков английского бесплатно от Skyeng',
      color: '#3047f3',
      ball: { image: 'assets/img/f/ball-skyeng.webp', alt: 'Ёлочный шар с логотипом Skyeng' },
      title: '5 уроков \nанглийского\nБесплатно от skyeng',
      description: 'Начни новый год с английского: забери 5 бесплатных уроков от Skyeng и сделай шаг к общению без языкового барьера.',
      terms: null
    },
    {
      id: 'second_course',
      tag: 'На новую профессию',
      name: '+1 профессия: два курса по цене одного',
      color: '#7334ea',
      ball: { image: 'assets/img/f/ball-plus-one.webp', alt: 'Ёлочный шар с надписью +1' },
      title: '+1 профессия\nДва курса \nпо цене одного',
      description: 'Сэкономьте деньги и получите гарантию трудоустройства после обучения в Skypro.',
      terms: null
    }
  ],

  popup: {
    formTitle: 'Заберите то, что\u00a0пригодится в\u00a0новом году, до\u00a031\u00a0декабря',
    termsTitle: 'Условия предложения',
    termsPending: 'Условия предложения уточняются и будут опубликованы до старта приёма заявок.',
    close: 'Закрыть'
  },

  overview: {
    title: 'Все подарки',
    text: 'Выбери любой — открывать по очереди не обязательно.',
    choose: 'Выбрать'
  },

  /* ---------- Форма ---------- */
  form: {
    // Подписи постоянные: внутри поля, при вводе уменьшаются и остаются сверху
    fields: {
      name: { label: 'Имя', autocomplete: 'given-name' },
      phone: { label: 'Телефон', hint: '+7 900 000-00-00', autocomplete: 'tel' },
      email: { label: 'Эл. почта', autocomplete: 'email' }
    },
    // Текст согласия. {link:key} заменяется на ссылку из consent.links.
    consent: {
      text: 'Я соглашаюсь на {link:processing} и принимаю {link:policy}',
      links: {
        processing: { label: 'обработку персональных данных', href: '#' },
        policy: { label: 'политику конфиденциальности', href: '#' }
      }
    },
    submit: 'Забрать подарки',
    submitting: 'Отправляем…',
    errors: {
      nameRequired: 'Напиши, как тебя зовут',
      nameShort: 'Имя слишком короткое',
      phoneRequired: 'Укажи телефон',
      phoneInvalid: 'Проверь номер: нужно от 10 до 15 цифр',
      emailRequired: 'Укажи почту',
      emailInvalid: 'Похоже, в адресе ошибка: нужен формат name@example.com',
      consentRequired: 'Без согласия мы не сможем принять заявку',
      summary: 'Проверь отмеченные поля'
    },
    submitError: {
      title: 'Не получилось отправить заявку',
      text: 'Данные сохранены — попробуй ещё раз через минуту.',
      retry: 'Повторить отправку'
    }
  },

  /* ---------- Отправка заявки ----------
   * endpoint: null — демонстрационный режим (заявка никуда не уходит, это явно показывается).
   * delivery: подтверждённый способ получения подарка. От него зависит текст успешного результата.
   *   null    — нейтральный текст без обещаний;
   *   'email' — обещаем письмо;
   *   'call'  — обещаем звонок. */
  api: {
    endpoint: null,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    timeoutMs: 15000,
    delivery: null
  },

  result: {
    demo: {
      badge: 'Демо-режим',
      title: 'Заявка не отправлена',
      text: 'Сервер для приёма заявок ещё не подключён, поэтому данные никуда не ушли. Так будет выглядеть шаг после отправки.',
      back: 'Вернуться к холодильнику'
    },
    success: {
      title: 'Заявка принята',
      byDelivery: {
        none: 'Мы получили заявку на подарок «{gift}».',
        email: 'Мы получили заявку на подарок «{gift}». Письмо с подарком придёт на {email}.',
        call: 'Мы получили заявку на подарок «{gift}». Позвоним на {phone}, чтобы активировать подарок.'
      },
      back: 'Вернуться к холодильнику'
    }
  }
};
