(function () {
  'use strict';
  const times = ['06:00', '07:00', '08:00', '09:00', '10:00'];
  const reference = {low: 2, high: 2.8};
  const pumps = {
    n11: {
      name: 'Н‑11',
      readings: [2.3, 3.8, 3.5, 2.7, 2.4],
      observation: 'Вибрация вернулась в обычный диапазон',
      detail: 'В 07:00 виброскорость поднялась до 3,8 мм/с. К 09:00 показание вернулось в обычный диапазон и в 10:00 оставалось в нём.',
      next: 'При обходе сверьте журнал с временем краткого подъёма. Повторный замер поможет проверить, сохраняется ли обычный уровень.'
    },
    n12: {
      name: 'Н‑12',
      readings: [2.4, 3.0, 3.5, 4.0, 4.4],
      observation: 'Вибрация растёт с каждым замером',
      detail: 'В 07:00 виброскорость вышла за обычный диапазон. Каждый из трёх следующих замеров оказался выше предыдущего. К 10:00 значение достигло 4,4 мм/с.',
      next: 'Начните обход с Н‑12. Сверьте режим работы с журналом и подтвердите рост повторным замером в той же точке. Причину изменения устанавливает диагност.'
    }
  };
  const decimal = value => value.toFixed(1).replace('.', ',');
  const normal = `${decimal(reference.low)}–${decimal(reference.high)} мм/с`;
  const valuesAt = pump => pump.readings[pump.readings.length - 1];
  const keysFor = key => Object.hasOwn(pumps, key) ? [key] : Object.keys(pumps);
  const links = {
    site: '<a href="index.html">На сайт Тензора</a>',
    comparison: '<a href="#rounds">К сравнению насосов</a>',
    fullCase: '<a href="#pn01-analysis">Разобрать отдельный пример ПН‑01</a>'
  };

  function chart(key) {
    const keys = keysFor(key);
    const y = value => (4.8 - value) / (4.8 - 1.6) * 100;
    const x = index => index / (times.length - 1) * 100;
    const description = keys.map(id => `${pumps[id].name} — ${pumps[id].readings.map(decimal).join(', ')} мм/с`).join('. ');
    const traces = keys.map(id => {
      const points = pumps[id].readings.map((value, index) => `${x(index)},${y(value)}`).join(' ');
      return `<polyline class="rc-trace rc-trace--${id}" points="${points}" vector-effect="non-scaling-stroke" />`;
    }).join('');
    const ticks = [2, 3, 4];
    const endMarkers = keys.map(id => `<span class="rc-end rc-end--${id}" style="top:${y(valuesAt(pumps[id]))}%"></span>`).join('');
    const legend = keys.map(id => `<span><i class="rc-swatch rc-swatch--${id}"></i>${pumps[id].name}</span>`).join('');
    return `<figure class="rc-chart">
      <div class="rc-chart-key">${legend}<span><i class="rc-swatch rc-swatch--range"></i>Обычный диапазон</span></div>
      <div class="rc-unit">Виброскорость, мм/с</div>
      <div class="rc-graph" role="img" aria-label="Замеры с 06:00 до 10:00 с интервалом в час. ${description}. Обычный диапазон ${normal}.">
        <div class="rc-scale" aria-hidden="true">${ticks.map(value => `<span style="top:${y(value)}%">${decimal(value)}</span>`).join('')}</div>
        <div class="rc-plot" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false" aria-hidden="true">
            <rect x="0" y="${y(reference.high)}" width="100" height="${y(reference.low) - y(reference.high)}" class="rc-range"></rect>
            ${ticks.map(value => `<line x1="0" x2="100" y1="${y(value)}" y2="${y(value)}" class="rc-rule" vector-effect="non-scaling-stroke"/>`).join('')}
            ${traces}
          </svg>${endMarkers}
        </div>
        <div class="rc-time" aria-hidden="true">${times.map(t => `<span>${t}</span>`).join('')}</div>
      </div>
    </figure>`;
  }

  function table(key, expanded = false) {
    const keys = keysFor(key);
    return `<details class="rc-table"${expanded ? ' open' : ''}>
      <summary>Показания по часам</summary>
      <table><caption>Виброскорость опоры, мм/с</caption><thead><tr><th scope="col">Время</th>${keys.map(id => `<th scope="col">${pumps[id].name}</th>`).join('')}</tr></thead>
      <tbody>${times.map((time, index) => `<tr><th scope="row">${time}</th>${keys.map(id => `<td>${decimal(pumps[id].readings[index])}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </details>`;
  }

  function pumpLink(key) {
    const pump = pumps[key];
    return `<a class="rc-pump-link" href="#rounds/${key}" aria-label="Открыть карточку насоса ${pump.name}">
      <span class="rc-pump-heading"><strong>${pump.name}</strong><span class="rc-reading">${decimal(valuesAt(pump))} <small>мм/с</small></span></span>
      <span class="rc-status">${pump.observation}</span><span class="rc-open">Открыть карточку <span aria-hidden="true">→</span></span>
    </a>`;
  }

  function comparison() {
    return `<div class="rc-case">
      <div class="rc-context">${links.site}<span>Учебная смена · 06:00–10:00</span></div>
      <header class="rc-head"><h1>Сводка перед обходом</h1>
        <p>Оба насоса утром дали предупреждение. Сравните, как менялась вибрация, и откройте карточку агрегата, с которого начнёте обход.</p>
      </header>
      <div class="rc-layout">
        <section class="rc-panel"><h2>Два насоса за одну смену</h2>
          <p>При сопоставимой нагрузке обычная виброскорость опоры в этом примере составляет ${normal}.</p>
          ${chart()}${table()}
        </section>
        <section class="rc-side"><h2>Карточки насосов</h2><p>Последний замер в 10:00</p>
          <div class="rc-pump-list">${Object.keys(pumps).map(pumpLink).join('')}</div>
        </section>
      </div>
      <div class="rc-other"><span>В рабочем месте есть и подробный разбор предупреждения с температурой и схемой насоса.</span>${links.fullCase}</div>
    </div>`;
  }

  function detail(key) {
    const pump = pumps[key];
    return `<div class="rc-case">
      <div class="rc-context">${links.comparison}${links.site}</div>
      <header class="rc-head"><p class="rc-kicker">Карточка насоса · Учебная смена</p><h1>Насос ${pump.name}</h1>
        <p>${pump.observation}.</p></header>
      <div class="rc-layout">
        <section class="rc-panel"><h2>Вибрация опоры</h2><p>Обычный диапазон для этого режима — ${normal}.</p>
          ${chart(key)}${table(key, true)}
        </section>
        <aside class="rc-side"><h2>Последний замер</h2>
          <p class="rc-last">${decimal(valuesAt(pump))} <small>мм/с</small></p><p>10:00 · виброскорость опоры</p>
          <div class="rc-note"><h3>Что видно по показаниям</h3><p>${pump.detail}</p></div>
          <div class="rc-note"><h3>Что проверить на обходе</h3><p>${pump.next}</p></div>
        </aside>
      </div>
      <div class="rc-other">${links.comparison}${links.fullCase}</div>
    </div>`;
  }

  window.RoundCase = Object.freeze({
    chart,
    workspace(key) { return Object.hasOwn(pumps, key) ? detail(key) : comparison(); }
  });
})();
