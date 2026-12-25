/*
 * Motor de planificación.
 *
 * Cada receta es un grafo de pasos con dependencias. En cada momento el motor
 * decide qué mostrar (máximo 3 tareas) así:
 *
 *   1. Candidatas: pasos cuyas dependencias ya están hechas.
 *   2. Prioridad: "ruta crítica" = minutos del paso + la cadena más larga de
 *      pasos que dependen de él. Lo que puede atrasar la cena va primero.
 *   3. Recursos: las tareas "manos" ocupan a un cocinero; las "solo" (hervir,
 *      hornear, reposar) avanzan solas. Además hay 1 horno y 4 quemadores.
 *
 * Una tarea que ya está en pantalla no se mueve ni desaparece hasta marcarla.
 */
(function (root) {
  'use strict';

  var MAX_TASKS = 3;
  var CAPACITY = { horno: 1, hornilla: 4 };

  function index(recipe) {
    var map = {};
    recipe.steps.forEach(function (s) { map[s.id] = s; });
    return map;
  }

  function priorities(recipe) {
    var next = {};
    var map = index(recipe);
    var memo = {};
    var visiting = {};

    recipe.steps.forEach(function (s) {
      s.needs.forEach(function (n) {
        if (!map[n]) throw new Error('Paso desconocido: ' + n);
        (next[n] = next[n] || []).push(s.id);
      });
    });

    function level(id) {
      if (memo[id] !== undefined) return memo[id];
      if (visiting[id]) throw new Error('Dependencia circular en ' + id);
      visiting[id] = true;
      var tail = (next[id] || []).reduce(function (max, n) { return Math.max(max, level(n)); }, 0);
      visiting[id] = false;
      return (memo[id] = map[id].min + tail);
    }

    recipe.steps.forEach(function (s) { level(s.id); });
    return memo;
  }

  /*
   * done: ids completados. active: ids en pantalla.
   * Devuelve la nueva lista de ids en pantalla.
   */
  function schedule(recipe, done, active, cooks) {
    var map = index(recipe);
    var prio = priorities(recipe);
    var isDone = {};
    done.forEach(function (id) { isDone[id] = true; });

    var result = active.filter(function (id) { return map[id] && !isDone[id]; });
    var hands = 0;
    var used = {};

    function take(step) {
      if (step.type === 'manos') hands++;
      if (step.uses) used[step.uses] = (used[step.uses] || 0) + 1;
    }
    result.forEach(function (id) { take(map[id]); });

    recipe.steps
      .filter(function (s) {
        return !isDone[s.id] && result.indexOf(s.id) === -1 &&
          s.needs.every(function (n) { return isDone[n]; });
      })
      .sort(function (a, b) {
        // Más urgente primero; a igual urgencia, lo que se cuece solo.
        return prio[b.id] - prio[a.id] || (a.type === 'solo' ? -1 : 1) - (b.type === 'solo' ? -1 : 1);
      })
      .forEach(function (s) {
        if (result.length >= MAX_TASKS) return;
        if (s.type === 'manos' && hands >= cooks) return;
        if (s.uses && (used[s.uses] || 0) >= CAPACITY[s.uses]) return;
        result.push(s.id);
        take(s);
      });

    return result;
  }

  /* Recorre la receta completa para estimar el tiempo y dibujar el plan. */
  function simulate(recipe, cooks) {
    var map = index(recipe);
    var done = [];
    var active = [];
    var running = {};
    var timeline = [];
    var t = 0;
    var guard = 0;

    while (done.length < recipe.steps.length) {
      active = schedule(recipe, done, active, cooks);
      if (!active.length) throw new Error('El plan se bloqueó en ' + recipe.id);
      active.forEach(function (id) {
        if (!running[id]) {
          running[id] = { id: id, start: t, end: t + map[id].min };
          timeline.push(running[id]);
        }
      });
      t = Math.min.apply(null, active.map(function (id) { return running[id].end; }));
      active.filter(function (id) { return running[id].end <= t; })
        .forEach(function (id) { done.push(id); });
      if (++guard > 500) throw new Error('Simulación sin fin');
    }

    return { total: t, timeline: timeline };
  }

  /*
   * Devuelve una copia de la receta adaptada a los reemplazos elegidos.
   * choices: { ingrediente: índice de la opción }.
   * Si un paso desaparece, quien dependía de él hereda sus requisitos.
   */
  function adapt(recipe, subs, choices) {
    var removed = {};
    var changes = {};
    var times = {};
    var list = (subs && subs[recipe.id]) || {};
    var picked = {};

    var rewrites = [];

    // En el orden de los ingredientes, para que las reescrituras se encadenen bien.
    Object.keys(list).forEach(function (name) {
      if (!choices || !(name in choices)) return;
      var opt = (list[name] || [])[choices[name]];
      if (!opt) return;
      picked[name] = opt.n;
      rewrites = rewrites.concat(opt.r);
      opt.quitar.forEach(function (id) { removed[id] = true; });
      Object.keys(opt.c).forEach(function (id) { (changes[id] = changes[id] || []).push(opt.c[id]); });
      Object.keys(opt.set).forEach(function (id) { times[id] = opt.set[id]; });
    });

    function rewrite(text) {
      return rewrites.reduce(function (t, pair) { return t.split(pair[0]).join(pair[1]); }, text).trim();
    }

    var map = index(recipe);
    function needsOf(id, seen) {
      return map[id].needs.reduce(function (out, n) {
        var add = removed[n] ? needsOf(n) : [n];
        add.forEach(function (x) { if (out.indexOf(x) === -1) out.push(x); });
        return out;
      }, []);
    }

    var copy = {};
    Object.keys(recipe).forEach(function (k) { copy[k] = recipe[k]; });
    copy.steps = recipe.steps.filter(function (s) { return !removed[s.id]; }).map(function (s) {
      var step = {};
      Object.keys(s).forEach(function (k) { step[k] = s[k]; });
      step.needs = needsOf(s.id);
      step.t = rewrite(s.t);
      step.d = rewrite(s.d);
      if (changes[s.id]) step.changes = changes[s.id];
      if (times[s.id]) Object.keys(times[s.id]).forEach(function (k) { step[k] = times[s.id][k]; });
      return step;
    });
    copy.picked = picked;
    copy.name = rewrite(recipe.name);
    copy.sub = rewrite(recipe.sub);
    if (recipe.notes) copy.notes = recipe.notes.map(function (n) { return [n[0], rewrite(n[1])]; });
    return copy;
  }

  var api = { adapt: adapt, MAX_TASKS: MAX_TASKS, CAPACITY: CAPACITY, priorities: priorities, schedule: schedule, simulate: simulate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(this);
