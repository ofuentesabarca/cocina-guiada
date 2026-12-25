(function () {
  'use strict';

  var KEY = 'cocina-guiada';
  var THEME_KEY = 'cocina-apariencia';
  var theme = 'auto';
  try { theme = localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { /* sin almacenamiento */ }
  var app = document.getElementById('app');
  var live = document.getElementById('live');
  var session = load();      // cocción en curso
  var view = { name: 'browse', recipe: window.RECIPES[0], cooks: 1, checked: {}, pushed: false };
  var history = [];          // para deshacer
  var audio = null;
  var wakeLock = null;

  var ART = { medallon: 'flame', pomodoro: 'pot', pollo: 'oven', salmon: 'fish' };
  var icon = window.icon;

  function stepIcon(s) {
    if (s.uses === 'horno') return 'oven';
    if (s.uses === 'hornilla') return 'flame';
    if (s.type === 'solo') return 'timer';
    if (/^(Pica|Corta|Pela|Limpia|Prepara)/.test(s.t)) return 'knife';
    if (/^(Sirve|Emplata)/.test(s.t)) return 'fork';
    return 'hand';
  }

  function applyTheme() {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
  }
  function appearance() {
    return '<h2 class="section">Apariencia</h2><div class="seg three" role="group" aria-label="Apariencia">' +
      [['auto', 'Auto'], ['light', 'Blanco'], ['dark', 'Negro']].map(function (o) {
        return '<button data-act="theme" data-v="' + o[0] + '" aria-pressed="' + (theme === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>';
  }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      return s && recipeById(s.recipeId) ? s : null;
    } catch (e) { return null; }
  }
  function save() {
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify(session));
      else localStorage.removeItem(KEY);
    } catch (e) { /* modo privado: se sigue sin guardar */ }
  }

  function recipeById(id) { return window.RECIPES.filter(function (r) { return r.id === id; })[0]; }
  /* La receta en curso, ya adaptada a los reemplazos elegidos. */
  function current() { return window.Engine.adapt(recipeById(session.recipeId), window.SUBS, session.subs); }
  function stepById(recipe, id) { return recipe.steps.filter(function (s) { return s.id === id; })[0]; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function mmss(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* ---------- sonido y pantalla encendida ---------- */

  function unlockAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audio) audio = new Ctx();
    if (audio.state !== 'running') audio.resume();
  }
  function chime() {
    if (!audio) return;
    [0, .22, .44].forEach(function (delay, i) {
      var osc = audio.createOscillator(), gain = audio.createGain();
      var t = audio.currentTime + delay;
      osc.frequency.value = [880, 1108, 1318][i];
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.35, t + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .5);
      osc.connect(gain).connect(audio.destination);
      osc.start(t); osc.stop(t + .55);
    });
  }
  function keepAwake() {
    if (!navigator.wakeLock || view.name !== 'cook') return;
    navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () {});
  }
  function release() {
    if (wakeLock) wakeLock.release().catch(function () {});
    wakeLock = null;
  }

  /* ---------- explorar: barra lateral + detalle ---------- */

  function show(html) {
    app.innerHTML = html;
  }

  function sideRow(r, act, small) {
    return '<button class="side-row" data-act="' + act + '" data-id="' + r.id + '" aria-current="' +
      (act === 'open' && view.recipe.id === r.id) + '"><span class="thumb" style="--c:' + r.tone + '">' + (r.photo ? '<img src="' + r.photo + '" alt="">' : icon(ART[r.id])) + '</span>' +
      '<span><strong>' + esc(r.name) + '</strong><small>' + esc(small) + '</small></span></button>';
  }

  function browse() {
    view.name = 'browse';
    release();
    var resume = '';
    if (session) {
      var c = recipeById(session.recipeId);
      resume = '<h2 class="section">En curso</h2><div class="group">' +
        sideRow(c, 'resume', session.done.length + ' de ' + current().steps.length + ' pasos · continuar') +
        '<button class="btn plain" data-act="discard">Descartar</button></div>';
    }
    show('<div class="split' + (view.pushed ? ' pushed' : '') + '">' +
      '<nav class="sidebar glass" aria-label="Recetas"><h1>Cocina</h1>' + resume +
      '<h2 class="section">Recetas</h2><div class="group">' + window.RECIPES.map(function (r) {
        return sideRow(r, 'open', window.Engine.simulate(r, 1).total + ' min · ' + r.serves + ' porciones');
      }).join('') + '</div>' + appearance() + '</nav>' +
      '<div class="detail">' + detail(view.recipe) + '</div></div>');
  }

  function detail(r) {
    var sim = window.Engine.simulate(r, view.cooks);
    var art = r.photo ? '<img src="' + r.photo + '" alt="' + esc(r.name + ' ' + r.sub) + '">' : icon(ART[r.id]);
    var rows = sim.timeline.map(function (t) {
      var s = stepById(r, t.id);
      return '<div class="gantt"><span>' + esc(s.t) + '</span><div class="lane"><i class="' + s.type + '" style="left:' +
        (100 * t.start / sim.total) + '%;width:' + (100 * (t.end - t.start) / sim.total) + '%"></i></div></div>';
    }).join('');
    var notes = (r.notes || []).map(function (n) {
      return '<details><summary class="row">' + icon('doc') + '<span class="grow">' + esc(n[0]) + '</span><span class="chev">' + icon('next') + '</span></summary><p>' + esc(n[1]) + '</p></details>';
    }).join('');

    return '<button class="gbtn glass backlink" data-act="list" aria-label="Recetas">' + icon('back') + '</button>' +
      '<article class="page">' +
      '<div class="hero" style="--c:' + r.tone + '">' + art + '</div>' +
      '<div class="titles"><h1>' + esc(r.name) + '</h1><p>' + esc(r.sub) + '</p></div>' +
      '<div class="stats"><div><small>Tiempo</small><b>' + sim.total + ' min</b></div>' +
      '<div><small>Porciones</small><b>' + r.serves + '</b></div>' +
      '<div><small>Pasos</small><b>' + r.steps.length + '</b></div></div>' +
      '<div class="seg" role="group" aria-label="Cuántas personas cocinan">' + [1, 2].map(function (n) {
        return '<button data-act="cooks" data-n="' + n + '" aria-pressed="' + (view.cooks === n) + '">' + plural(n, 'cocinero', 'cocineros') + '</button>';
      }).join('') + '</div>' +
      '<button class="btn prominent" data-act="start">' + icon('play') + 'Empezar a cocinar</button>' +
      '<h2 class="header">Ingredientes</h2><div class="list checks">' + r.ingredients.map(function (i, n) {
        var key = r.id + n;
        return '<button class="row" data-act="ing" data-n="' + key + '" aria-pressed="' + !!view.checked[key] + '"><span class="radio">' + icon('check') + '</span>' +
          '<span class="grow">' + esc(i[0]) + '</span><span class="value">' + esc(i[1]) + '</span></button>';
      }).join('') + '</div><p class="footer">Marca lo que ya tienes a mano.</p>' +
      '<h2 class="header">Plan</h2><div class="list"><div class="plan">' +
      '<div class="legend"><span><i class="dot"></i>Con tus manos</span><span><i class="dot solo"></i>Avanza solo</span></div>' + rows + '</div></div>' +
      (notes ? '<h2 class="header">Notas</h2><div class="list">' + notes + '</div>' : '') +
      '</article>';
  }

  /* ---------- cocinando ---------- */

  /* ---------- lo que falta: hoja con alternativas ---------- */

  var sheet = null; // { missing: [nombres], choices: { nombre: índice | -1 (sí lo tengo) }, ask: bool }

  function missingIn(r) {
    return r.ingredients.filter(function (i, n) { return !view.checked[r.id + n]; }).map(function (i) { return i[0]; });
  }

  /* Alternativas que se pueden usar: no dependen de otra cosa que también falta. */
  function usable(r, name, missing) {
    return ((window.SUBS[r.id] || {})[name] || []).map(function (o, i) { return { o: o, i: i }; })
      .filter(function (x) { return missing.indexOf(x.o.req) === -1; });
  }

  function openSheet(r) {
    var missing = missingIn(r);
    var choices = {};
    missing.forEach(function (name) {
      var ok = usable(r, name, missing)[0];
      choices[name] = ok ? ok.i : -1;
    });
    // Sin ningún check no se sabe si falta todo o no se usó la lista: se pregunta.
    sheet = { missing: missing, choices: choices, ask: missing.length === r.ingredients.length };
    drawSheet();
  }

  function closeSheet() {
    var el = document.getElementById('sheet');
    if (el) el.remove();
    sheet = null;
  }

  function option(name, i, label, hint) {
    return '<button class="row" data-act="pick" data-name="' + esc(name) + '" data-n="' + i + '" aria-pressed="' + (sheet.choices[name] === i) + '">' +
      '<span class="radio">' + icon('check') + '</span><span class="grow">' + esc(label) + '</span>' +
      (hint ? '<span class="value">' + hint + '</span>' : '') + '</button>';
  }

  function drawSheet() {
    var r = view.recipe, body, actions, title, sub;
    if (sheet.ask) {
      title = '¿Tienes todo?';
      sub = 'No marcaste ningún ingrediente.';
      body = '';
      actions = '<button class="btn prominent" data-act="go-all">Sí, tengo todo</button>' +
        '<button class="btn plain" data-act="close">Revisar la lista</button>';
    } else {
      title = sheet.missing.length === 1 ? 'Te falta 1 ingrediente' : 'Te faltan ' + sheet.missing.length + ' ingredientes';
      sub = 'Elige una alternativa y ajusto los pasos y el tiempo.';
      body = sheet.missing.map(function (name) {
        var opts = usable(r, name, sheet.missing);
        return '<h3 class="header">' + esc(name) + '</h3><div class="list checks">' +
          opts.map(function (x, k) { return option(name, x.i, x.o.n, k === 0 ? 'Recomendado' : ''); }).join('') +
          option(name, -1, 'Sí lo tengo') + '</div>' +
          (opts.length ? '' : '<p class="footer">Es un básico sin reemplazo.</p>');
      }).join('');
      var time = window.Engine.simulate(window.Engine.adapt(r, window.SUBS, sheet.choices), view.cooks).total;
      actions = '<button class="btn prominent" data-act="go">' + icon('play') + 'Cocinar · ' + time + ' min</button>' +
        '<button class="btn plain" data-act="close">Volver</button>';
    }

    var el = document.getElementById('sheet');
    var scroll = el ? el.querySelector('.sheet-body').scrollTop : 0;
    if (!el) {
      el = document.createElement('div');
      el.id = 'sheet';
      el.className = 'scrim';
      app.appendChild(el);
    }
    el.innerHTML = '<section class="sheet" role="dialog" aria-modal="true" aria-label="' + title + '">' +
      '<header><h2>' + title + '</h2><p>' + sub + '</p></header>' +
      '<div class="sheet-body">' + body + '</div><footer>' + actions + '</footer></section>';
    el.querySelector('.sheet-body').scrollTop = scroll;
  }

  function start(choices) {
    var base = view.recipe;
    var subs = {};
    Object.keys(choices || {}).forEach(function (name) { if (choices[name] >= 0) subs[name] = choices[name]; });
    session = { recipeId: base.id, cooks: view.cooks, subs: subs, done: [], active: [], timers: {}, startedAt: Date.now() };
    history = [];
    var r = current();
    session.active = window.Engine.schedule(r, [], [], session.cooks);
    save();
    cook();
  }

  /* Una preparación guardada con otra versión puede traer pasos que ya no existen. */
  function repair() {
    var r = current();
    var exists = function (id) { return !!stepById(r, id); };
    var done = session.done.filter(exists);
    var active = session.active.filter(exists);
    if (done.length === session.done.length && active.length === session.active.length) return;
    session.done = done;
    session.active = window.Engine.schedule(r, done, active, session.cooks);
    history = [];
    save();
  }

  function cook() {
    repair();
    var r = current();
    view.recipe = recipeById(session.recipeId); view.name = 'cook';
    sheet = null;
    show('<div class="cook"><header class="navbar">' +
      '<button class="gbtn glass" data-act="home" aria-label="Salir, se guarda el avance">' + icon('back') + '</button>' +
      '<div class="center"><h3>' + esc(r.name) + '</h3><p class="footnote" id="count"></p></div>' +
      '<button class="gbtn glass end" id="undo" data-act="undo" aria-label="Deshacer">' + icon('undo') + '</button></header>' +
      '<div class="track"><i id="progress"></i></div>' +
      '<div class="tasks" id="tasks"></div><footer class="upnext" id="next"></footer></div>');
    refresh();
    keepAwake();
  }

  function card(r, id) {
    var s = stepById(r, id);
    var t = session.timers[id];
    var minutes = s.type === 'solo' ? s.min : s.timer;
    var clock = '', actions = '';

    if (s.type === 'solo' && !t) {
      actions = '<button class="btn prominent" data-act="timer" data-id="' + id + '">' + icon('play') + 'Iniciar ' + mmss(minutes * 60) + '</button>' +
        '<button class="btn plain" data-act="check" data-id="' + id + '">Ya está listo</button>';
    } else {
      if (t) {
        clock = '<div class="clock"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56"/>' +
          '<circle class="val" cx="60" cy="60" r="56" pathLength="100" stroke-dasharray="100"/></svg><b></b></div>';
      }
      actions = '<button class="btn prominent" data-act="check" data-id="' + id + '">' + icon('check') + 'Marcar listo</button>';
      if (t) actions += '<button class="btn plain" data-act="more" data-id="' + id + '">+1 minuto</button>';
      else if (minutes) actions += '<button class="btn tinted" data-act="timer" data-id="' + id + '">' + icon('timer') + mmss(minutes * 60) + '</button>';
    }

    return '<div class="inner' + (clock ? '' : ' plain') + '"><div class="text">' +
      '<div class="kind"><i>' + icon(stepIcon(s)) + '</i>' + (s.type === 'solo' ? 'Avanza solo' : 'Con tus manos') + ' · ' + s.min + ' min</div>' +
      '<h2>' + esc(s.t) + '</h2><p>' + esc(s.d) + '</p>' +
      (s.changed ? '<p class="change">Adaptado a lo que tienes</p>' : '') + '</div>' + clock +
      '<div class="actions">' + actions + '</div></div>';
  }

  /* Actualiza sin redibujar las tarjetas que no cambiaron. */
  function refresh() {
    var r = current();
    var box = document.getElementById('tasks');
    var existing = {};
    Array.prototype.forEach.call(box.children, function (el) { existing[el.dataset.id] = el; });

    session.active.forEach(function (id, i) {
      var el = existing[id];
      if (!el) {
        el = document.createElement('article');
        el.className = 'task ' + stepById(r, id).type;
        el.dataset.id = id;
      }
      delete existing[id];
      var mode = session.timers[id] ? 'timing' : 'idle';
      if (el.dataset.mode !== mode) { el.dataset.mode = mode; el.innerHTML = card(r, id); }
      if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null);
    });
    Object.keys(existing).forEach(function (id) { existing[id].remove(); });

    document.getElementById('progress').style.transform = 'scaleX(' + (session.done.length / r.steps.length) + ')';
    document.getElementById('count').textContent = session.done.length + ' de ' + r.steps.length + ' pasos';
    document.getElementById('undo').disabled = !history.length;

    var upcoming = r.steps.filter(function (s) {
      return session.done.indexOf(s.id) === -1 && session.active.indexOf(s.id) === -1;
    });
    var prio = window.Engine.priorities(r);
    upcoming.sort(function (a, b) { return prio[b.id] - prio[a.id]; });
    document.getElementById('next').innerHTML = '<b>A continuación</b><div>' + (upcoming.length
      ? upcoming.slice(0, 3).map(function (s) { return esc(s.t); }).join(' · ')
      : 'Es lo último') + '</div>';
    tick();
  }

  /* La alarma suena en cualquier pantalla; el reloj se dibuja solo al cocinar. */
  function tick() {
    if (!session) return;
    Object.keys(session.timers).forEach(function (id) {
      var t = session.timers[id];
      var left = Math.max(0, Math.ceil((t.end - Date.now()) / 1000));
      if (!left && !t.rang && audio && audio.state === 'running') {
        t.rang = true;
        save();
        chime();
        live.textContent = 'Terminó el temporizador: ' + stepById(current(), id).t;
      }
      var el = view.name === 'cook' && document.querySelector('.task[data-id="' + id + '"]');
      if (!el || !el.querySelector('.clock')) return;
      el.querySelector('.val').style.strokeDashoffset = 100 - 100 * Math.min(1, left / t.total);
      el.querySelector('.clock b').textContent = left ? mmss(left) : 'Listo';
      el.classList.toggle('ringing', !left);
    });
  }

  function snapshot() { history.push(JSON.stringify(session)); }

  function complete(id) {
    var el = document.querySelector('.task[data-id="' + id + '"]');
    if (!el || el.classList.contains('out')) return;
    el.classList.add('out');
    var owner = session;
    setTimeout(function () {
      if (session !== owner || session.done.indexOf(id) !== -1) return;
      var r = current();
      snapshot();
      session.done.push(id);
      delete session.timers[id];
      session.active = window.Engine.schedule(r, session.done, session.active, session.cooks);
      live.textContent = 'Listo: ' + stepById(r, id).t;
      if (session.done.length === r.steps.length) return finish(r);
      save();
      if (view.name === 'cook') refresh();
    }, 220);
  }

  function finish(r) {
    var minutes = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
    var plating = (r.notes || []).filter(function (n) { return n[0] === 'Emplatado'; })[0];
    session = null; history = []; save(); release();
    view.name = 'done';
    show('<section class="done"><div class="seal">' + icon('check') + '</div><h1>Buen provecho</h1>' +
      '<p>' + esc(r.name) + ' en ' + plural(minutes, 'minuto', 'minutos') + '.</p>' +
      (plating ? '<p class="footnote">' + esc(plating[1]) + '</p>' : '') +
      '<button class="btn prominent" data-act="home">Volver a las recetas</button></section>');
    chime();
  }

  /* ---------- eventos ---------- */

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    unlockAudio();
    var act = b.dataset.act, id = b.dataset.id;

    if (act === 'theme') {
      theme = b.dataset.v;
      try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* sin almacenamiento */ }
      applyTheme();
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    }
    else if (act === 'home') browse();
    else if (act === 'list') { view.pushed = false; browse(); }
    else if (act === 'open') { view.recipe = recipeById(id); view.pushed = true; browse(); }
    else if (act === 'ing') {
      var n = b.dataset.n;
      view.checked[n] = !view.checked[n];
      b.setAttribute('aria-pressed', view.checked[n]);
    }
    else if (act === 'cooks') {
      var box = app.querySelector('.detail'), top = box.scrollTop;
      view.cooks = +b.dataset.n;
      box.style.animation = 'none';
      box.innerHTML = detail(view.recipe);
      box.scrollTop = top;
    }
    else if (act === 'start') {
      if (session && !window.confirm('Hay una preparación en curso. ¿Descartarla y empezar esta?')) return;
      if (missingIn(view.recipe).length) openSheet(view.recipe);
      else start({});
    }
    else if (act === 'pick') { sheet.choices[b.dataset.name] = +b.dataset.n; drawSheet(); }
    else if (act === 'go') start(sheet.choices);
    else if (act === 'go-all') start({});
    else if (act === 'close') closeSheet();
    else if (act === 'resume') { history = []; cook(); }
    else if (act === 'discard') {
      if (window.confirm('¿Descartar la preparación en curso?')) { session = null; save(); browse(); }
    }
    else if (act === 'check') complete(id);
    else if (act === 'timer') {
      var s = stepById(current(), id);
      var total = (s.type === 'solo' ? s.min : s.timer) * 60;
      session.timers[id] = { end: Date.now() + total * 1000, total: total };
      save(); refresh();
    }
    else if (act === 'more') {
      var t = session.timers[id];
      var left = Math.max(0, t.end - Date.now());
      t.end = Date.now() + left + 60000;
      t.total = Math.max(t.total, Math.ceil((left + 60000) / 1000));
      t.rang = false;
      save(); tick();
    }
    else if (act === 'undo' && history.length) {
      session = JSON.parse(history.pop());
      save(); refresh();
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { keepAwake(); tick(); }
  });
  setInterval(tick, 500);

  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js');

  applyTheme();
  if (session) {
    try { repair(); } catch (e) { session = null; save(); } // ilegible: se descarta en vez de dejar la pantalla en blanco
  }
  browse();
})();
