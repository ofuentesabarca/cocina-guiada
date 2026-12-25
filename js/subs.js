/*
 * Alternativas. No es un reemplazo de palabras ni usa IA: cada receta tiene una
 * función que vuelve a escribir los pasos según lo que se usa, con su técnica y tiempo.
 *
 *   SUBS[receta][ingrediente] = opciones { n: nombre, k: clave, req, no }
 *     req: ingrediente que la opción necesita (se oculta si también falta)
 *     no:  palabra que no puede quedar en ningún texto (la comprueba test.js)
 *   SUBS.build[receta](v, e)
 *     v('Ingrediente') → clave elegida, o undefined si se usa el original
 *     e.step(id, {t, d, min, timer}) · e.drop(id) · e.name · e.sub · e.note(título, texto)
 * La primera opción es la recomendada.
 */
(function (root) {
  'use strict';
  function o(n, k, x) { x = x || {}; return { n: n, k: k, req: x.req, no: x.no }; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  var SUBS = {
    medallon: {
      'Filete de vacuno': [o('Lomo liso', 'lomo', { no: 'filete de vacuno' }), o('Filete de cerdo', 'cerdo', { no: 'vacuno' }), o('Asiento', 'asiento', { no: 'filete' })],
      'Espárragos verdes': [o('Brócoli', 'brocoli', { no: 'espárrag' }), o('Arvejas congeladas', 'arvejas', { no: 'espárrag|hielo' })],
      'Papas': [o('Zapallo camote', 'zapallo', { no: 'papas?' })],
      'Nueces': [o('Almendras', 'almendras', { no: 'nuez|nueces' }), o('Sin frutos secos', 'sin', { no: 'nuez|nueces|almendras' })],
      'Crema de leche': [o('Leche y mantequilla', 'leche', { req: 'Mantequilla', no: 'crema' }), o('Agua de cocción y aceite', 'agua', { no: 'crema' })],
      'Mantequilla': [o('Aceite', 'aceite', { no: 'mantequilla' })],
      'Ajo': [o('Ajo en polvo', 'polvo'), o('Sin ajo', 'sin', { no: 'ajo' })],
      'Romero fresco': [o('Romero seco o tomillo', 'seco'), o('Sin hierbas', 'sin', { no: 'romero|tomillo' })],
      'Vino tinto': [o('Más caldo y vinagre', 'sin', { no: 'vino' })],
      'Caldo de carne': [o('Agua con cubo de caldo', 'cubo'), o('Agua y salsa de soya', 'soya', { no: 'caldo' })],
      'Chalota o cebolla morada': [o('Cebolla blanca', 'blanca', { no: 'chalota' }), o('Sin cebolla', 'sin', { no: 'chalota|cebolla' })],
      'Miel': [o('Azúcar morena', 'azucar', { no: 'miel' })],
      'Aceite de oliva': [o('Aceite vegetal', 'vegetal', { no: 'oliva' })],
      'Sal y pimienta negra': []
    },
    pomodoro: {
      'Espagueti': [o('Otra pasta seca', 'otra', { no: 'espagueti' })],
      'Tomate triturado': [o('Tomates frescos', 'frescos')],
      'Ajo': [o('Ajo en polvo', 'polvo'), o('Sin ajo', 'sin', { no: 'ajo' })],
      'Cebolla': [o('Sin cebolla', 'sin', { no: 'cebolla' })],
      'Albahaca fresca': [o('Orégano seco', 'oregano', { no: 'albahaca' })],
      'Aceite de oliva': [o('Aceite vegetal', 'vegetal')],
      'Queso parmesano': [o('Otro queso maduro', 'otro', { no: 'parmesano' }), o('Sin queso', 'sin', { no: 'parmesano|queso' })],
      'Lechuga': [o('Otra hoja verde', 'hoja', { no: 'lechuga' }), o('Sin ensalada', 'sin', { no: 'lechuga|ensalada' })],
      'Limón': [o('Vinagre', 'vinagre', { no: 'limón' })],
      'Sal y pimienta': []
    },
    pollo: {
      'Trutros de pollo': [o('Pechugas de pollo', 'pechuga', { no: 'trutros?' })],
      'Papas': [o('Camote', 'camote', { no: 'papas?' })],
      'Ajo': [o('Ajo en polvo', 'polvo'), o('Sin ajo', 'sin', { no: 'ajo' })],
      'Romero': [o('Orégano o tomillo', 'oregano', { no: 'romero' })],
      'Limón': [o('Vinagre', 'vinagre', { no: 'limón' })],
      'Aceite': [o('Mantequilla derretida', 'mantequilla', { no: 'aceite' })],
      'Tomates': [o('Lechuga', 'lechuga', { no: 'tomates?' })],
      'Cebolla': [o('Sin cebolla', 'sin', { no: 'cebolla' })],
      'Cilantro': [o('Perejil', 'perejil', { no: 'cilantro' }), o('Sin hierbas', 'sin', { no: 'cilantro|perejil' })],
      'Sal y pimienta': []
    },
    salmon: {
      'Filetes de salmón': [o('Reineta o merluza', 'blanco', { no: 'salmón' })],
      'Arroz': [o('Quinoa', 'quinoa', { no: 'arroz' })],
      'Brócoli': [o('Coliflor', 'coliflor', { no: 'brócoli' }), o('Sin verdura verde', 'sin', { no: 'brócoli|coliflor' })],
      'Zanahoria': [o('Sin zanahoria', 'sin', { no: 'zanahoria' })],
      'Ajo': [o('Ajo en polvo', 'polvo'), o('Sin ajo', 'sin', { no: 'ajo' })],
      'Limón': [o('Vino blanco', 'vino', { no: 'limón' }), o('Sin ácido', 'sin', { no: 'limón' })],
      'Mantequilla': [o('Aceite', 'aceite', { req: 'Aceite', no: 'mantequilla' })],
      'Aceite': [o('Mantequilla', 'mantequilla', { req: 'Mantequilla', no: 'aceite' })],
      'Sal y pimienta': []
    }
  };

  var build = {};

  build.medallon = function (v, e) {
    var carne = v('Filete de vacuno'), verde = v('Espárragos verdes'), zapallo = v('Papas'), fruto = v('Nueces');
    var crema = v('Crema de leche'), sinMant = v('Mantequilla'), ajo = v('Ajo'), hierba = v('Romero fresco');
    var sinVino = v('Vino tinto'), caldo = v('Caldo de carne'), cebolla = v('Chalota o cebolla morada');
    var miel = v('Miel'), vegetal = v('Aceite de oliva');
    var aceite = vegetal ? 'aceite vegetal' : 'aceite de oliva';
    var verduraN = verde === 'brocoli' ? 'brócoli' : verde === 'arvejas' ? 'arvejas' : 'espárragos';

    if (carne === 'lomo') {
      e.step('medallones', { d: 'Quita la grasa y los nervios del lomo liso y corta medallones de 3 a 4 cm. Amárralos con hilo, sécalos y salpimienta.' });
      e.step('vuelta', { extra: 'El lomo liso se endurece si se pasa: sácalo apenas llegue al punto.' });
    }
    if (carne === 'asiento') {
      e.step('medallones', { d: 'Corta el asiento en trozos de 3 cm, quita los nervios y golpéalos apenas. Sala ahora, para que la sal alcance a ablandar, y sécalos antes de sellar.' });
      e.step('vuelta', { extra: 'El asiento es magro: queda mejor a punto menos (54–57 °C).' });
      e.step('emplatar', { extra: 'Corta la carne contra la fibra al servir.' });
    }
    if (carne === 'cerdo') {
      e.name = 'Medallón de cerdo a la plancha';
      e.step('medallones', { d: 'Retira la telilla plateada del filete de cerdo y corta medallones de 4 cm. Sécalos y salpimienta.' });
      e.step('sellar', { d: 'Plancha a fuego medio-alto con ' + aceite + '. No muevas los medallones.', min: 5, timer: 5 });
      e.step('vuelta', { min: 5, timer: 5, extra: 'El cerdo debe llegar a 63 °C al centro y reposar al menos 3 minutos.' });
      e.note('Punto de la carne', 'Cerdo: 63 °C al centro y 3 min de reposo como mínimo. Puede quedar levemente rosado.');
    }

    if (verde === 'brocoli') {
      e.step('agua', { d: 'Para el brócoli. Deja listo además un bol con agua y hielo.' });
      e.step('limpiar', { t: 'Prepara el brócoli', d: 'Separa ramitos; pela el tallo y córtalo en láminas, también va al puré. Aparta ramitos chicos para decorar.', min: 6 });
      e.step('esparragos', { t: 'Cuece el brócoli', d: 'Tallos primero; a los 2 minutos suma los ramitos. En total 7 minutos, hasta que el tallo esté blando. Saca antes los de decorar.', min: 7 });
      e.step('hielo', { t: 'Enfría el brócoli', d: 'Pásalo a agua con hielo para que no se ponga café. Escúrrelo muy bien.' });
    }
    if (verde === 'arvejas') {
      e.drop('limpiar'); e.drop('hielo');
      e.step('agua', { d: 'Para las arvejas.' });
      e.step('esparragos', { t: 'Cuece las arvejas', d: 'Congeladas, directo al agua hirviendo: 3 minutos desde que vuelve a hervir. Guarda ½ taza del agua y aparta unas enteras para decorar.', min: 4 });
    }

    if (zapallo) {
      e.step('papasCortar', { t: 'Pela y corta el zapallo', d: 'Sin cáscara ni semillas, en cubos de 3 cm.', min: 6 });
      e.step('papas', { t: 'Cuece el zapallo', d: 'Al vapor o en muy poca agua con sal, tapado, hasta que esté blando. Escúrrelo y déjalo 2 minutos en la olla caliente para que se seque.', min: 15 });
    }

    if (fruto === 'almendras') {
      e.step('nueces', { t: 'Tuesta las almendras', d: 'Picadas gruesas, en sartén seca a fuego medio-bajo, moviendo. Cuando huelan, sácalas de inmediato. Reserva un puñado para el plato.' });
    }
    if (fruto === 'sin') e.drop('nueces');

    if (verde || zapallo || fruto || crema || sinMant || vegetal) {
      var frutoN = fruto === 'sin' ? '' : fruto === 'almendras' ? 'almendras' : 'nueces';
      var liquido = crema === 'agua' ? 'agua de cocción, de a cucharadas' : crema === 'leche' ? '80 ml de leche tibia' : '120 ml de crema';
      var graso = sinMant ? '2 cdas de ' + aceite : crema === 'leche' ? '60 g de mantequilla' : '40 g de mantequilla';
      if (crema === 'agua' && !sinMant) graso = '40 g de mantequilla y 1 cda de ' + aceite;
      var d = (fruto === 'almendras' ? 'Muele primero las almendras solas. ' : '') +
        'Tritura ' + list([verde === 'brocoli' ? 'el brócoli' : verde === 'arvejas' ? 'las arvejas calientes' : 'los espárragos'].concat(frutoN ? ['las ' + frutoN] : [])) +
        ' con ' + liquido + '. Suma ' + (zapallo ? 'el zapallo molido' : 'las papas prensadas') + ' y ' + graso + '.';
      if (verde === 'arvejas') d += ' Para que quede liso, pásalo por un colador y descarta los hollejos.';
      if (zapallo) d += ' El zapallo suelta agua y es dulce: agrega el líquido de a poco y ajusta la sal.';
      else d += ' Ajusta la sal.';
      e.step('pure', { d: d + ' Mantén tibio.', min: verde === 'arvejas' ? 10 : 8 });
    }

    if (vegetal) e.step('sellar', { d: carne === 'cerdo' ? 'Plancha a fuego medio-alto con aceite vegetal. No muevas los medallones.' : 'Plancha a fuego alto con aceite vegetal. No muevas los medallones.' });

    if (sinMant || ajo || hierba) {
      var banar = [sinMant ? aceite : 'mantequilla'];
      if (!ajo) banar.push('ajo');
      if (!hierba) banar.push('romero');
      var vd = 'Baja el fuego, agrega ' + list(banar) + ', y baña la carne.';
      if (ajo === 'polvo') vd += ' Al final, ¼ cdta de ajo en polvo: se quema muy rápido.';
      if (hierba === 'seco') vd += ' Suma ½ cdta de romero seco o tomillo al final.';
      if (sinMant) vd += ' El aceite no espuma: báñala con cuchara y sin que humee.';
      e.step('vuelta', { d: vd + ' Comprueba el punto con termómetro.' });
    }

    var taza = function (ml, sobres) {
      return caldo === 'cubo' ? ml + ' ml de agua con ' + sobres + ' de caldo' : caldo === 'soya' ? ml + ' ml de agua, ' + (ml > 200 ? '1½ cdas' : '1 cda') + ' de soya' : ml + ' ml de caldo';
    };
    var liq = sinVino ? taza(350, '1 cubo') + ', 1 cda de vinagre (mejor balsámico)' : 'el vino, ' + taza(200, '½ cubo');
    var dulce = miel ? '2 cdtas de azúcar morena' : 'la miel';

    if (cebolla || sinVino || caldo || miel) {
      var medir = list([sinVino ? 'el vinagre' : 'el vino', caldo === 'cubo' ? 'el agua con el cubo disuelto' : caldo === 'soya' ? 'el agua, la soya' : 'el caldo', miel ? 'el azúcar' : 'la miel']);
      if (cebolla === 'sin') e.step('chalota', { t: 'Mide los líquidos', d: 'Deja a mano ' + medir + '.', min: 2 });
      else e.step('chalota', { t: cebolla ? 'Pica la cebolla' : 'Pica la chalota', d: (cebolla ? '¼ de cebolla blanca en cubos' : 'En cubos') + ' muy finos. Mide también ' + medir + '.' });
    }
    if (cebolla || sinVino || caldo || miel || sinMant) {
      var sofrito = cebolla === 'sin' ? 'En la misma sartén, con los jugos de la carne, ' : 'En la misma sartén sofríe la ' + (cebolla ? 'cebolla 3 minutos' : 'chalota') + '; luego ';
      var rd = sofrito + 'agrega ' + liq + ' y ' + dulce + '. Reduce hasta que cubra la cuchara. ' +
        (sinMant ? 'Fuera del fuego, bate con 1 cda de ' + aceite + '.' : 'Fuera del fuego, 30 g de mantequilla fría.');
      if (caldo === 'soya') rd += ' La soya ya es salada: no agregues sal.';
      e.step('reduccion', { d: cap(rd), min: sinVino ? 10 : 8, timer: sinVino ? 8 : 6 });
    }

    var puntas = verde === 'brocoli' ? 'ramitos de brócoli' : verde === 'arvejas' ? 'arvejas enteras' : 'puntas de espárrago';
    var encima = fruto === 'sin' ? [] : [fruto === 'almendras' ? 'almendras' : 'nueces'];
    if (verde || fruto) {
      e.step('emplatar', { d: 'Lágrima de puré, medallón, ' + list([puntas].concat(encima, ['reducción alrededor'])) + '. ' + (fruto === 'sin' ? 'Pimienta recién molida y sal de mar al final.' : 'Sal de mar al final.') });
      e.note('Emplatado', 'Puré en lágrima con el dorso de la cuchara, medallón algo desplazado del centro, ' + list([puntas].concat(encima.map(function (x) { return x + ' picadas'; }), ['reducción alrededor'])) + '.');
    }
    if (verde || fruto || sinVino) {
      e.sub = 'con puré de ' + verduraN + (fruto === 'sin' ? '' : fruto === 'almendras' ? ' y almendras' : ' a la nuez') + ' y reducción' + (sinVino ? '' : ' de vino');
    }
  };

  build.pomodoro = function (v, e) {
    var pasta = v('Espagueti'), frescos = v('Tomate triturado'), ajo = v('Ajo'), sinCeb = v('Cebolla');
    var oregano = v('Albahaca fresca'), vegetal = v('Aceite de oliva'), queso = v('Queso parmesano');
    var ensalada = v('Lechuga'), vinagre = v('Limón');
    var aceite = vegetal ? 'aceite vegetal' : 'aceite';
    var ajoFresco = !ajo, ceb = !sinCeb;

    if (pasta) e.step('pasta', { d: 'Echa la pasta y revuelve el primer minuto. Cuécela 1 minuto menos de lo que diga el envase y, antes de colar, guarda 1 taza del agua.' });

    if (frescos || ajo || sinCeb) {
      var que = [];
      if (ceb) que.push('cebolla'); if (ajoFresco) que.push('ajo'); if (frescos) que.push('tomates');
      if (!que.length) e.drop('picar');
      else {
        var como = [];
        if (ceb) como.push('Cebolla en cubos pequeños.');
        if (ajoFresco) como.push('Ajo en láminas finas.');
        if (frescos) como.push('5 tomates maduros en cubos, guardando su jugo.');
        e.step('picar', { t: 'Pica ' + list(que), d: como.join(' ') + ' Mantén los dedos curvados al cortar.', min: frescos ? 9 : 5 });
      }
    }
    if (ajo || sinCeb || vegetal) {
      var base = 'Sartén a fuego medio con 2 cdas de ' + aceite + '. ';
      if (ceb) base += 'Cebolla 3 min hasta que esté transparente' + (ajoFresco ? '; luego el ajo 1 min, sin que se dore.' : ajo === 'polvo' ? '; luego ½ cdta de ajo en polvo, 20 segundos.' : '.');
      else if (ajoFresco) base += 'Ajo 1 min a fuego medio-bajo, sin que se dore.';
      else if (ajo === 'polvo') base += 'Entibia y agrega ½ cdta de ajo en polvo solo 20 segundos: se quema rápido.';
      else base += 'Déjalo entibiar antes de agregar el tomate.';
      var sinSofrito = !ceb && !ajoFresco;
      e.step('sofrito', { t: sinSofrito ? 'Calienta el aceite' : 'Haz el sofrito', d: base, min: sinSofrito ? 2 : ceb ? 5 : 2, timer: sinSofrito ? 1 : ceb ? 4 : 1 });
    }
    if (frescos || oregano) {
      var sd = frescos ? 'Agrega los tomates con su jugo y una pizca de sal. Destapada, fuego medio-bajo, aplastando de vez en cuando hasta que espese.' : 'Agrega el tomate y una pizca de sal. Fuego bajo, semitapada.';
      sd += oregano ? ' Suma ½ cdta de orégano.' : ' Incluye la mitad de la albahaca.';
      if (frescos) sd += ' Si queda ácida, una pizca de azúcar.';
      e.step('salsa', { d: sd, min: frescos ? 25 : 15 });
    }
    if (queso === 'otro') e.step('queso', { t: 'Ralla el queso', d: 'Usa el queso más maduro que tengas, rallado fino para que se funda.' });
    if (queso === 'sin') e.drop('queso');
    if (queso || vegetal) {
      e.step('mezclar', { d: 'Cuela, pasa la pasta a la sartén y saltea 2 min con un chorrito del agua guardada y ' +
        (queso === 'sin' ? '1 cda de ' + aceite + ', hasta que la salsa se adhiera.' : 'el queso.') });
    }
    if (ensalada === 'hoja') e.step('lechuga', { t: 'Lava las hojas', d: 'Lava la rúcula, espinaca u otra hoja, seca bien y guárdala fría sin aliñar.' });
    if (ensalada === 'sin') { e.drop('lechuga'); e.drop('alinar'); e.sub = 'al estilo casero'; }
    else if (vinagre || vegetal) e.step('alinar', { d: (vinagre ? '2 cdtas de vinagre' : 'Limón') + ', 1 cda de ' + aceite + ' y sal. Justo antes de servir.' });
    if (oregano) e.step('servir', { d: 'Platos tibios, una pizca de orégano y pimienta recién molida.' });
  };

  build.pollo = function (v, e) {
    var pechuga = v('Trutros de pollo'), camote = v('Papas'), ajo = v('Ajo'), oregano = v('Romero');
    var vinagre = v('Limón'), mant = v('Aceite'), lechuga = v('Tomates'), sinCeb = v('Cebolla'), hierba = v('Cilantro');
    var graso = mant ? 'mantequilla derretida' : 'aceite';
    var tuberculo = camote ? 'camote' : 'papas';
    var elTub = camote ? 'el camote' : 'las papas';

    if (pechuga || ajo || oregano || vinagre || mant) {
      var con = [];
      if (ajo === 'polvo') con.push('1 cdta de ajo en polvo'); else if (!ajo) con.push('ajo molido');
      con.push(oregano ? 'orégano o tomillo' : 'romero', vinagre ? '1 cda de vinagre' : 'jugo de ½ limón', '2 cdas de ' + graso, 'sal', 'pimienta');
      e.step('adobo', { d: (pechuga ? 'Aplana las pechugas hasta unos 3 cm parejos, para que no se sequen. ' : 'Seca los trutros con papel. ') + 'Frota con ' + list(con) + '. Lávate las manos y la tabla.' });
    }
    if (camote) e.step('papas', { t: 'Corta el camote', d: 'Lavado, en gajos gruesos de 4 cm, porque se cuece más rápido.' });

    if (pechuga) {
      e.step('bandeja', { t: 'Arma la bandeja', d: cap(tuberculo) + ' con 2 cdas de ' + graso + ' y sal en una bandeja amplia. Las pechugas entran después: necesitan menos horno. Guárdalas en el refrigerador.' });
      e.step('horno1', { t: 'Dora ' + elTub, d: 'Bandeja al centro del horno, sin las pechugas. No abras la puerta.' });
      e.step('girar', { t: 'Agrega las pechugas', d: 'Da vuelta ' + elTub + ' y pon las pechugas encima.' });
      e.step('horno2', { d: 'Hasta que marquen 74 °C al centro y el jugo salga claro. No las pases.', min: 22 });
      e.step('servir', { d: 'Una pechuga en láminas gruesas, ' + tuberculo + ' y la ensalada aparte.' + (vinagre ? '' : ' Limón al gusto.') });
    } else {
      if (camote || mant) e.step('bandeja', { d: cap(tuberculo) + ' con 2 cdas de ' + graso + ' y sal en una bandeja amplia; el pollo encima, con la piel hacia arriba.' + (mant ? ' La mantequilla se dora antes: vigila el color.' : '') });
      if (camote) e.step('girar', { t: 'Gira el camote', d: 'Da vuelta el camote y baña el pollo con su jugo. Si ya está muy dorado, déjalo bajo el pollo.' });
      if (camote || vinagre) e.step('servir', { d: 'Un trutro con ' + tuberculo + ' por persona y la ensalada aparte.' + (vinagre ? '' : ' Limón al gusto.') });
    }

    if (lechuga) e.step('tomate', { t: 'Lava la lechuga', d: 'Hoja por hoja. Sécala bien, trózala y guárdala fría.', min: 5 });
    if (sinCeb) { e.drop('cebolla'); e.drop('amortiguar'); }
    if (lechuga || sinCeb || mant || hierba) {
      var en = [lechuga ? 'lechuga' : 'tomate'];
      if (!sinCeb) en.push('cebolla escurrida');
      if (hierba === 'perejil') en.push('perejil picado'); else if (!hierba) en.push('cilantro picado');
      if (!mant) en.push('aceite');
      en.push('sal');
      e.step('ensalada', { d: cap(list(en)) + '.' + (mant ? ' Sin mantequilla aquí: se endurece en frío.' : '') + (lechuga ? ' Aliña justo al servir.' : '') });
    }
    if (camote) e.sub = 'con camote dorado y ensalada chilena';
  };

  build.salmon = function (v, e) {
    var blanco = v('Filetes de salmón'), quinoa = v('Arroz'), verde = v('Brócoli'), sinZan = v('Zanahoria');
    var ajo = v('Ajo'), acido = v('Limón'), mant = v('Mantequilla'), aceite = v('Aceite');
    var pez = blanco ? 'pescado' : 'salmón';
    var grano = quinoa ? 'quinoa' : 'arroz';
    var elGrano = quinoa ? 'la quinoa' : 'el arroz';
    var graso = aceite ? 'mantequilla' : 'aceite';

    if (blanco) {
      e.name = 'Pescado a la plancha';
      e.step('secar', { t: 'Sazona el pescado', d: 'Sécalo muy bien, sal y pimienta. Déjalo en el refrigerador hasta sellarlo.' });
      e.step('piel', { t: 'Sella el pescado', d: 'Sartén bien caliente con 1 cda de ' + graso + '. Por el lado de la piel, o el más parejo, sin moverlo.', min: 3, timer: 3 });
    } else if (aceite) e.step('piel', { d: 'Sartén a fuego medio-alto con 1 cda de mantequilla, que se quema antes. Piel abajo, presiona 10 s y no lo muevas.' });

    var prep = [];
    if (verde !== 'sin') prep.push(verde ? 'Coliflor en ramitos pequeños.' : 'Brócoli en ramitos.');
    if (!sinZan) prep.push('Zanahoria rallada.');
    if (!ajo) prep.push('Ajo picado fino.');
    if (verde || sinZan || ajo) {
      if (prep.length) e.step('verduras', { d: prep.join(' '), min: prep.length * 2 });
      else e.drop('verduras');
    }

    if (quinoa || sinZan || ajo || aceite) {
      var co = [];
      if (!ajo) co.push('ajo');
      if (!sinZan) co.push('zanahoria');
      co.push(grano);
      var gd = (quinoa ? 'Enjuaga la quinoa en un colador hasta que no haga espuma y escúrrela. ' : '') +
        'Olla con 1 cda de ' + graso + ': ' + list(co) + ' 2 min, revolviendo.' + (ajo === 'polvo' ? ' Suma una pizca de ajo en polvo.' : '');
      e.step('graneado', { t: 'Sofríe ' + elGrano, d: gd, min: quinoa ? 5 : 4 });
    }
    if (quinoa) e.step('arroz', { t: 'Cuece la quinoa', d: '2 tazas de agua hirviendo y sal. Tapada a fuego mínimo 15 min y luego 3 de reposo sin destapar.' });

    if (verde === 'coliflor') e.step('brocoli', { t: 'Cuece la coliflor al vapor', d: 'Olla con 2 dedos de agua y rejilla, tapada, hasta que esté tierna pero firme.', min: 8 });
    if (verde === 'sin') e.drop('brocoli');

    if (blanco || acido || mant) {
      var sumar = mant ? '1 cda de ' + graso : 'mantequilla';
      var vd = 'Fuego medio. Agrega ' + sumar + (acido === 'vino' ? ' y un chorrito de vino blanco; deja que hierva un momento' : acido ? '' : ' y limón') + ', y báñalo con una cuchara.';
      if (blanco) vd += ' Está listo cuando se ve opaco y se separa en láminas (63 °C).';
      e.step('vuelta', { t: 'Da vuelta el ' + pez, d: vd, min: blanco ? 2 : 3, timer: blanco ? 2 : 3 });
    }
    if (blanco || quinoa || verde) {
      var junto = verde === 'sin' ? 'el ' + pez + ' encima' : (verde ? 'la coliflor' : 'el brócoli') + ' y el ' + pez + ' encima';
      e.step('servir', { d: 'Suelta ' + elGrano + ' con un tenedor, acomoda ' + junto + '.' });
    }
    if (quinoa || verde) {
      e.sub = 'con ' + (quinoa ? 'quinoa' : 'arroz graneado') + (verde === 'sin' ? '' : verde ? ' y coliflor' : ' y brócoli');
    }
  };

  SUBS.build = build;
  if (typeof module !== 'undefined' && module.exports) module.exports = SUBS;
  else root.SUBS = SUBS;
})(this);
