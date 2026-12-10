/* ==========================================================================
   СтройФормат — интерактив: квиз, калькуляторы, формы, меню, FAQ, фильтры
   Все данные плейсхолдерные, меняются в одном месте.
   ========================================================================== */
(function () {
  'use strict';

  var TG = 'https://t.me/example_bot';
  var TG_CHANNEL = 'https://t.me/example_channel';

  /* ---------- Коэффициенты калькуляторов ---------- */
  var CALC = {
    fundamenty:        { unit: 'м²',   base: 4200,  name: 'Фундамент',
      types: [['Ленточный мелкозаглублённый', 1], ['Ленточный заглублённый', 1.35], ['Плитный монолитный', 1.6], ['Свайно-винтовой', 0.8], ['Свайно-ростверковый', 1.1]] },
    krovlya:           { unit: 'м²',   base: 1900,  name: 'Кровля',
      types: [['Металлочерепица', 1], ['Гибкая черепица', 1.25], ['Профнастил', 0.85], ['Фальцевая кровля', 1.7], ['Ремонт существующей', 0.6]] },
    blagoustroystvo:   { unit: 'м²',   base: 2400,  name: 'Благоустройство',
      types: [['Тротуарная плитка', 1], ['Брусчатка', 1.3], ['Печатный бетон', 0.9], ['Газон и озеленение', 0.5], ['Дренаж и ливневка', 1.45]] },
    maf:               { unit: 'шт.',  base: 38000, name: 'МАФ',
      types: [['Детская площадка', 1], ['Беседка', 1.4], ['Пергола / навес', 1.15], ['Малые формы (скамьи, урны)', 0.35], ['Спортивная площадка', 1.25]] },
    'stroitelstvo-domov': { unit: 'м²', base: 62000, name: 'Дом под ключ',
      types: [['Газоблок', 1], ['Каркас', 0.85], ['Кирпич', 1.35], ['Керамоблок', 1.2], ['Брус / ЛСТК', 0.95]] },
    remont:            { unit: 'м²',   base: 6500,  name: 'Ремонт квартиры',
      types: [['Косметический ремонт', 0.55], ['Ремонт под ключ «стандарт»', 1], ['Ремонт под ключ «комфорт»', 1.4], ['Только черновые работы', 0.3], ['Отделка под чистовую', 0.7]] },
    otdelka:           { unit: 'м²',   base: 3800,  name: 'Отделка',
      types: [['Штукатурка и покраска', 1], ['Шпаклёвка под покраску', 1.2], ['Облицовка плиткой', 1.55], ['Гипсокартон и потолки', 0.95], ['Фасадная отделка', 1.35]] }
  };

  function fmt(n) {
    return Math.round(n / 1000) * 1000;
  }
  function money(n) {
    return n.toLocaleString('ru-RU') + ' ₽';
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector('.burger');
  var mMenu = document.querySelector('.mobile-menu');
  if (burger && mMenu) {
    burger.addEventListener('click', function () {
      mMenu.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
    var closeBtn = mMenu.querySelector('.mobile-menu__close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      mMenu.classList.remove('is-open');
      document.body.style.overflow = '';
    });
    mMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.parentElement.classList.toggle('is-open');
    });
  });

  /* ---------- Фильтры каталога ---------- */
  var chips = document.querySelectorAll('.filters .chip');
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        var f = chip.dataset.filter;
        document.querySelectorAll('[data-cat]').forEach(function (card) {
          card.style.display = (f === 'all' || card.dataset.cat === f) ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Маска телефона ---------- */
  function maskPhone(input) {
    input.addEventListener('input', function () {
      var d = input.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ') ' + d.slice(4, 7);
      if (d.length >= 7) out += '-' + d.slice(7, 9);
      if (d.length >= 9) out += '-' + d.slice(9, 11);
      input.value = out;
    });
  }
  document.querySelectorAll('input[type="tel"]').forEach(maskPhone);

  /* ---------- Отправка форм: реальный приёмник ---------- */
  var LEAD_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyMx4qMQkPSdvttttlLEtDAI48TXySSoIBQVHIfd-hL9d20SKHZ_3k14u5GWWQxYN7q/exec';
  var LEAD_PHONE = '+7 (900) 021-88-83';

  function bindForm(form) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('.form-error');
      var phone = form.querySelector('input[type="tel"]');
      var consent = form.querySelector('input[type="checkbox"]');
      var digits = phone ? phone.value.replace(/\D/g, '') : '';

      if (phone && digits.length < 11) {
        if (err) { err.textContent = 'Укажите телефон полностью — 11 цифр.'; err.classList.add('is-visible'); }
        phone.focus();
        return;
      }
      if (consent && !consent.checked) {
        if (err) { err.textContent = 'Нужно согласие на обработку персональных данных.'; err.classList.add('is-visible'); }
        return;
      }
      if (err) err.classList.remove('is-visible');

      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : '';
      if (btn) { btn.textContent = 'Отправляем…'; btn.disabled = true; }

      var svc = form.querySelector('select[name="service"]');
      var payload = {
        form_source: 'Стройка: ' + document.title.slice(0, 70),
        website_url: '',
        device_name: 'Стройка: ' + (svc ? svc.value : 'заявка на расчёт'),
        condition: svc ? svc.value : (form.dataset.service || 'Не указано'),
        phone: phone ? phone.value : '',
        page: location.pathname,
        photos: []
      };

      fetch(LEAD_ENDPOINT, { method: 'POST', body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok) throw new Error('rejected');
          form.innerHTML =
            '<div style="text-align:center;padding:12px 0">' +
              '<div style="width:52px;height:52px;border-radius:50%;background:#EAF5EF;display:grid;place-items:center;margin:0 auto 14px;font-size:24px">✓</div>' +
              '<h3 style="margin-bottom:8px">Заявка отправлена</h3>' +
              '<p style="color:#5E6C7A;font-size:14.5px;margin-bottom:18px">Перезвоним в рабочее время, обычно в течение 15 минут. Смету посчитаем за 1 день.</p>' +
              '<a class="btn btn--tg btn--wide" href="https://wa.me/79000218883" target="_blank" rel="noopener">Написать в WhatsApp</a>' +
            '</div>';
          if (window.ym) { try { ym(113939222, 'reachGoal', 'lead_sent'); } catch (e2) {} }
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = original; }
          if (err) { err.textContent = 'Не удалось отправить. Позвоните: ' + LEAD_PHONE + ' — ответим сразу.'; err.classList.add('is-visible'); }
        });
    });
  }
  document.querySelectorAll('form[data-lead]').forEach(bindForm);

  /* ---------- Встроенный калькулятор на странице услуги ---------- */
  document.querySelectorAll('[data-calc]').forEach(function (root) {
    var key = root.dataset.calc;
    var cfg = CALC[key];
    if (!cfg) return;

    var typeSel = root.querySelector('[data-calc-type]');
    var volInput = root.querySelector('[data-calc-vol]');
    var out = root.querySelector('[data-calc-out]');
    var outTerm = root.querySelector('[data-calc-term]');
    var unitLabel = root.querySelector('[data-calc-unit]');
    var phoneForm = root.querySelector('.calc-phone');

    if (unitLabel) unitLabel.textContent = cfg.unit;
    if (typeSel && !typeSel.options.length) {
      cfg.types.forEach(function (t) {
        var o = document.createElement('option');
        o.value = t[1]; o.textContent = t[0];
        typeSel.appendChild(o);
      });
    }

    function recalc() {
      var k = parseFloat(typeSel ? typeSel.value : 1) || 1;
      var v = parseFloat(volInput ? volInput.value : 0) || 0;
      var sum = cfg.base * k * v;
      if (sum <= 0) { if (out) out.innerHTML = '—'; return; }
      var lo = fmt(sum * 0.9), hi = fmt(sum * 1.15);
      if (out) out.innerHTML = money(lo) + ' – ' + money(hi);
      if (outTerm) {
        var days = Math.max(3, Math.round(v * 0.12));
        outTerm.textContent = 'от ' + days + ' раб. дней';
      }
    }
    if (typeSel) typeSel.addEventListener('change', recalc);
    if (volInput) volInput.addEventListener('input', recalc);
    recalc();
  });

  /* ---------- Квиз на главной ---------- */
  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    var step = 0;
    var answers = {};
    var steps = quiz.querySelectorAll('[data-step]');
    var bar = quiz.querySelector('.progress__bar');
    var label = quiz.querySelector('.calc__step-label');
    var back = quiz.querySelector('.calc__back');
    var total = steps.length;

    var MATERIALS = {
      'Дом под ключ': ['Газоблок', 'Каркас', 'Кирпич', 'Керамоблок', 'Брус / ЛСТК'],
      'Фундамент': ['Ленточный', 'Плитный', 'Свайный', 'Столбчатый', 'Не знаю, нужен совет'],
      'Кровля': ['Металлочерепица', 'Гибкая черепица', 'Профнастил', 'Фальцевая', 'Ремонт существующей'],
      'Отделка': ['Штукатурка и покраска', 'Плитка', 'Гипсокартон', 'Фасадная', 'Под ключ'],
      'Благоустройство': ['Тротуарная плитка', 'Брусчатка', 'Печатный бетон', 'Газон', 'Дренаж'],
      'МАФ': ['Детская площадка', 'Беседка', 'Пергола', 'Скамьи и урны', 'Спортплощадка']
    };
    var KEYS = {
      'Дом под ключ': 'stroitelstvo-domov', 'Фундамент': 'fundamenty', 'Кровля': 'krovlya',
      'Отделка': 'otdelka', 'Благоустройство': 'blagoustroystvo', 'МАФ': 'maf'
    };

    function show(i) {
      steps.forEach(function (s, idx) { s.style.display = idx === i ? '' : 'none'; });
      if (bar) bar.style.width = ((i + 1) / total * 100) + '%';
      if (label) label.textContent = 'Шаг ' + (i + 1) + ' из ' + total;
      if (back) back.disabled = i === 0;
    }

    function renderMaterials() {
      var next = quiz.querySelector('[data-step="3"] .options');
      var mats = MATERIALS[answers.service] || MATERIALS['Дом под ключ'];
      if (!next) return;
      next.innerHTML = '';
      mats.forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.dataset.value = m;
        b.innerHTML = '<b>' + m + '</b>';
        next.appendChild(b);
      });
    }

    // делегирование — работает и для динамически созданных вариантов
    quiz.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (!opt || !quiz.contains(opt)) return;
      var stepEl = opt.closest('[data-step]');
      if (!stepEl) return;
      var q = stepEl.dataset.q;

      stepEl.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('is-selected'); });
      opt.classList.add('is-selected');
      answers[q] = opt.dataset.value || opt.textContent.trim();

      if (q === 'service') renderMaterials();

      if (step < total - 1) { step++; show(step); }
      else finish();
    });

    if (back) back.addEventListener('click', function () {
      if (step > 0) { step--; show(step); }
    });

    function finish() {
      var key = KEYS[answers.service] || 'stroitelstvo-domov';
      var cfg = CALC[key];
      var areaMap = { 'до 50 м²': 45, '50–100 м²': 80, '100–200 м²': 150, 'свыше 200 м²': 240 };
      var area = areaMap[answers.area] || 100;
      var typeK = 1;
      (cfg.types || []).forEach(function (t) { if (answers.material && t[0].indexOf(answers.material.split(' ')[0]) === 0) typeK = t[1]; });
      var sum = cfg.base * typeK * area;
      var lo = fmt(sum * 0.9), hi = fmt(sum * 1.15);
      var termMap = { 'Сейчас': '3–5 недель', 'В течение месяца': '4–8 недель', 'Через 2–3 месяца': 'по графику сезона', 'Пока изучаю': 'без привязки к дате' };

      quiz.querySelector('.calc__body').style.display = 'none';
      var res = quiz.querySelector('.result');
      res.classList.add('is-visible');
      if (bar) bar.style.width = '100%';
      if (label) label.textContent = 'Готово';

      res.querySelector('[data-res-service]').textContent = answers.service || 'Работы';
      res.querySelector('[data-res-price]').innerHTML = money(lo) + ' – ' + money(hi);
      res.querySelector('[data-res-term]').textContent = termMap[answers.when] || '4–6 недель';
      res.querySelector('[data-res-area]').textContent = (answers.area || '100 м²') + ' • ' + (answers.material || 'материал уточним');
      if (bar) bar.style.width = '100%';
    }

    show(0);
  }

  /* ---------- Плавающее спецпредложение ---------- */
  var promo = document.getElementById('promo');
  if (promo) {
    var closed = sessionStorage.getItem('promo-closed') === '1';
    if (!closed) {
      setTimeout(function () { promo.classList.add('is-visible'); }, 4000);
    }
    promo.querySelector('.promo__close').addEventListener('click', function () {
      promo.classList.remove('is-visible');
      sessionStorage.setItem('promo-closed', '1');
    });
  }

  /* ---------- Год в подвале ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
