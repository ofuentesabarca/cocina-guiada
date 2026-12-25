/*
 * Alternativas por receta e ingrediente. Cada opción:
 *   n: con qué reemplazar
 *   r: [[texto original, texto nuevo]] reescribe títulos, instrucciones y notas
 *   c: { paso: consejo extra }  (solo lo que el texto no dice)
 *   quitar: pasos que desaparecen
 *   set: { paso: { min, timer } } tiempos nuevos
 *   req: ingrediente que la opción necesita (se oculta si también falta)
 *   no: palabra que no puede quedar en ningún texto (la comprueba test.js)
 * Las reescrituras se aplican en el orden de los ingredientes.
 * La primera opción es la recomendada.
 */
(function (root) {
  'use strict';
  function o(n, x) {
    return { n: n, r: x.r || [], c: x.c || {}, quitar: x.quitar || [], set: x.set || {}, no: x.no, req: x.req };
  }
  function corte(n) {
    var bajo = n.toLowerCase();
    return o(n, {
      r: [['Corta el filete', 'Quita el exceso de grasa y corta ' + (bajo === 'posta rosada' ? 'la ' : 'el ') + bajo]],
      c: { vuelta: 'Es menos tierno que el filete: controla con termómetro y no te pases del punto.' },
      no: 'filete'
    });
  }

  var SUBS = {
    medallon: {
      'Filete de vacuno': [corte('Lomo liso'), corte('Asiento'), corte('Posta rosada')],
      'Espárragos verdes': [
        o('Brócoli', { no: 'espárrag', set: { esparragos: { min: 6 } }, r: [
          ['Para los espárragos.', 'Para el brócoli.'],
          ['Limpia los espárragos', 'Prepara el brócoli'],
          ['Quita los extremos fibrosos y aparta algunas puntas para decorar.', 'Sepáralo en ramitos y aparta algunos para decorar.'],
          ['Cuece los espárragos', 'Cuece el brócoli'],
          ['Solo 3 a 4 minutos, para que queden verdes.', '5 a 6 minutos: tierno pero todavía verde.'],
          ['Pásalos a agua', 'Pásalo a agua'],
          ['Tritura espárragos', 'Tritura brócoli'],
          ['tres puntas de espárrago', 'tres ramitos de brócoli'],
          ['puntas de espárrago', 'ramitos de brócoli'],
          ['de espárragos', 'de brócoli']] }),
        o('Arvejas congeladas', { no: 'espárrag', quitar: ['limpiar'], r: [
          ['Para los espárragos.', 'Para las arvejas.'],
          ['Cuece los espárragos', 'Cuece las arvejas'],
          ['Pásalos a agua', 'Pásalas a agua'],
          ['Tritura espárragos', 'Tritura arvejas'],
          ['tres puntas de espárrago', 'unas arvejas enteras'],
          ['puntas de espárrago', 'arvejas enteras'],
          ['de espárragos', 'de arvejas']] })
      ],
      'Papas': [o('Zapallo camote', { no: '\\bpapas?\\b', set: { papas: { min: 15 } }, r: [
        ['Pela y corta las papas', 'Pela y corta el zapallo'],
        ['Ponlas en una olla', 'Ponlo en una olla'],
        ['Cuece las papas', 'Cuece el zapallo'],
        ['las papas prensadas', 'el zapallo molido y bien escurrido']] })],
      'Nueces': [
        o('Almendras', { no: '\\bnuez\\b|nueces', c: { nueces: 'Las almendras se queman rápido: no las dejes solas.' }, r: [
          ['nueces', 'almendras'], ['a la nuez', 'con almendras'], ['aceite de nuez', 'aceite de oliva']] }),
        o('Sin frutos secos', { no: '\\bnuez\\b|nueces', quitar: ['nueces'], r: [
          [', nueces y ', ' con '],
          [', nueces y reducción', ', ralladura de limón y reducción'],
          [', nueces picadas y reducción', ' y reducción'],
          ['Unas gotas de aceite de nuez y ralladura de limón.', 'Termina con ralladura de limón.'],
          [' a la nuez', '']] })
      ],
      'Crema de leche': [o('Leche con mantequilla', { no: 'crema', c: { pure: 'Agrega la leche de a poco, hasta que quede cremoso.' }, r: [
        ['120 ml de crema', '80 ml de leche, 20 g de mantequilla']] })],
      'Mantequilla': [o('Aceite de oliva', { no: 'mantequilla', r: [
        ['20 g de mantequilla', '1 cda de aceite de oliva'],
        ['40 g de mantequilla', '2 cdas de aceite de oliva'],
        ['agrega mantequilla,', 'agrega aceite de oliva,'],
        ['30 g de mantequilla fría', 'un hilo de aceite de oliva']] })],
      'Ajo': [
        o('Ajo en polvo', { r: [[', ajo y romero', ', una pizca de ajo en polvo y romero']] }),
        o('Sin ajo', { no: '\\bajo\\b', r: [[', ajo y romero', ' y romero']] })
      ],
      'Romero fresco': [
        o('Romero seco o tomillo', { r: [['romero,', '½ cdta de tomillo o romero seco,']], c: { vuelta: 'Agrega la hierba seca al final para que no se queme.' } }),
        o('Sin hierbas', { no: 'romero', r: [[', ajo y romero,', ' y ajo,'], [' y romero,', ',']] })
      ],
      'Vino tinto': [o('Más caldo y vinagre', { no: '\\bvino\\b', r: [
        ['agrega vino, caldo y miel', 'agrega 400 ml de caldo, 1 cdta de vinagre y miel'],
        ['Mide también el vino, el caldo y la miel.', 'Mide también 400 ml de caldo, el vinagre y la miel.'],
        ['reducción de vino', 'reducción']] })],
      'Caldo de carne': [
        o('Agua con ½ cubo de caldo', { r: [
          ['400 ml de caldo', '400 ml de agua con ½ cubo de caldo'],
          ['vino, caldo y miel', 'vino, 200 ml de agua con ½ cubo y miel'],
          ['el caldo y la miel', 'el agua con ½ cubo y la miel']] }),
        o('Agua y salsa de soya', { no: 'caldo', c: { reduccion: 'La soya ya es salada: no agregues sal.' }, r: [
          ['400 ml de caldo', '400 ml de agua, 1 cda de soya'],
          ['vino, caldo y miel', 'vino, 200 ml de agua, 1 cda de soya y miel'],
          ['el caldo y la miel', 'el agua, la soya y la miel']] })
      ],
      'Chalota o cebolla morada': [
        o('Cebolla blanca', { no: 'chalota', r: [
          ['Pica la chalota', 'Pica la cebolla'],
          ['En cubos muy finos.', '¼ de cebolla blanca en cubos muy finos.'],
          ['sofríe la chalota', 'sofríe la cebolla']] }),
        o('Sin cebolla', { no: 'chalota', r: [
          ['Pica la chalota', 'Mide los líquidos'],
          ['En cubos muy finos. Mide también', 'Mide'],
          ['sofríe la chalota; agrega', 'agrega']] })
      ],
      'Miel': [o('Azúcar morena', { no: '\\bmiel\\b', r: [['la miel', '2 cdtas de azúcar morena'], [' y miel', ' y azúcar morena']] })],
      'Aceite de oliva': [o('Aceite vegetal', { no: 'aceite de oliva', r: [['aceite de oliva', 'aceite vegetal']] })],
      'Sal y pimienta negra': []
    },
    pomodoro: {
      'Espagueti': [o('Otra pasta seca', { no: 'espagueti', c: { pasta: 'Sigue el tiempo que indique el envase.' }, r: [['los espagueti', 'la pasta']] })],
      'Tomate triturado': [o('Tomates frescos', { set: { salsa: { min: 25 } }, c: { salsa: 'Aplasta los trozos con una cuchara.' }, r: [
        ['Pica cebolla y ajo', 'Pica cebolla, ajo y tomates'],
        ['Mantén los dedos', 'Pica también 5 tomates maduros. Mantén los dedos'],
        ['Agrega el tomate,', 'Agrega los tomates picados,']] })],
      'Ajo': [
        o('Ajo en polvo', { r: [
          ['Pica cebolla y ajo', 'Pica la cebolla'], [', ajo y tomates', ' y tomates'],
          [' y ajo en láminas finas', ''], ['luego el ajo 1 min', 'luego ½ cdta de ajo en polvo 1 min']] }),
        o('Sin ajo', { no: '\\bajo\\b', r: [
          ['Pica cebolla y ajo', 'Pica la cebolla'], [', ajo y tomates', ' y tomates'],
          [' y ajo en láminas finas', ''], ['; luego el ajo 1 min, sin que se dore', '']] })
      ],
      'Cebolla': [o('Sin cebolla', { no: 'cebolla', r: [
        ['Pica cebolla y ajo', 'Pica el ajo'], ['Pica cebolla, ajo y tomates', 'Pica ajo y tomates'],
        ['Pica cebolla y tomates', 'Pica los tomates'], ['Pica la cebolla', 'Prepara la tabla'],
        ['Cebolla en cubos pequeños y ajo', 'Ajo'], ['Cebolla en cubos pequeños. ', ''],
        ['Cebolla 3 min hasta que esté transparente; luego el ajo', 'El ajo'],
        ['Cebolla 3 min hasta que esté transparente; luego ½', '½'],
        ['Cebolla 3 min hasta que esté transparente.', 'Deja que se caliente bien.']] })],
      'Albahaca fresca': [o('Orégano seco', { no: 'albahaca', r: [
        ['la mitad de la albahaca', '½ cdta de orégano'], ['albahaca fresca encima', 'una pizca de orégano']] })],
      'Aceite de oliva': [o('Aceite vegetal', { r: [['cdas de aceite', 'cdas de aceite vegetal'], ['1 cda de aceite', '1 cda de aceite vegetal']] })],
      'Queso parmesano': [
        o('Otro queso maduro', { no: 'parmesano', r: [['Ralla el parmesano', 'Ralla el queso']] }),
        o('Sin queso', { no: 'parmesano|\\bqueso\\b', quitar: ['queso'], r: [[' y el queso', ' y un hilo de aceite']] })
      ],
      'Lechuga': [
        o('Otra hoja verde', { no: 'lechuga', r: [['Lava la lechuga', 'Lava las hojas'], ['Guárdala', 'Guárdalas']] }),
        o('Sin ensalada', { no: 'lechuga|ensalada', quitar: ['lechuga', 'alinar'], r: [['con ensalada verde', '']] })
      ],
      'Limón': [o('Vinagre', { no: 'limón', r: [['Limón,', 'Vinagre,']] })],
      'Sal y pimienta': []
    },
    pollo: {
      'Trutros de pollo': [o('Pechugas de pollo', { no: 'trutro', set: { horno2: { min: 12 } }, c: { adobo: 'La pechuga queda más seca: no ahorres aceite.' }, r: [
        ['los trutros', 'las pechugas'], ['Un trutro', 'Una pechuga'], ['(74 °C junto al hueso)', '(74 °C al centro)']] })],
      'Papas': [o('Camote', { no: '\\bpapas?\\b', c: { horno2: 'El camote se dora antes: vigílalo.' }, r: [
        ['Corta las papas', 'Corta el camote'],
        ['Lavadas y en gajos parejos de 3 cm. Secas quedan más crujientes.', 'Lavado y en gajos parejos de 3 cm. Seco queda más crujiente.'],
        ['Papas con', 'Camote con'], ['Gira las papas', 'Gira el camote'], ['Da vuelta las papas', 'Da vuelta el camote'],
        ['con papas por persona', 'con camote por persona'], ['papas doradas', 'camote dorado']] })],
      'Ajo': [
        o('Ajo en polvo', { r: [['ajo molido', '1 cdta de ajo en polvo']] }),
        o('Sin ajo', { no: '\\bajo\\b', r: [['ajo molido, ', '']] })
      ],
      'Romero': [o('Orégano', { no: 'romero', r: [['romero', 'orégano']] })],
      'Limón': [o('Vinagre', { no: 'limón', r: [['jugo de ½ limón', '1 cda de vinagre'], [' Limón al gusto.', '']] })],
      'Aceite': [o('Mantequilla derretida', { no: 'aceite', r: [['cdas de aceite', 'cdas de mantequilla derretida'], [', aceite y sal', ' y sal']] })],
      'Tomates': [o('Lechuga', { no: 'tomate', r: [
        ['Pela y corta los tomates', 'Lava y troza la lechuga'],
        ['Gajos finos. Pícalos sobre un bol para no perder el jugo.', 'Hoja por hoja; sécala bien.'],
        ['Tomate,', 'Lechuga,']] })],
      'Cebolla': [o('Sin cebolla', { no: 'cebolla', quitar: ['cebolla', 'amortiguar'], r: [[' cebolla escurrida,', '']] })],
      'Cilantro': [
        o('Perejil', { no: 'cilantro', r: [['cilantro', 'perejil']] }),
        o('Sin hierbas', { no: 'cilantro', r: [[' cilantro picado,', ''], [', cilantro picado y', ' y']] })
      ],
      'Sal y pimienta': []
    },
    salmon: {
      'Filetes de salmón': [o('Reineta o merluza', { no: 'salmón', set: { piel: { min: 4, timer: 3 }, vuelta: { min: 2, timer: 2 } }, c: { piel: 'El pescado blanco se rompe fácil.', vuelta: 'Está listo cuando la carne se ve opaca.' }, r: [
        ['el salmón', 'el pescado'], ['Salmón a la plancha', 'Pescado a la plancha']] })],
      'Arroz': [o('Quinoa', { no: '\\barroz\\b', set: { arroz: { min: 15 } }, r: [
        ['Sofríe el arroz', 'Sofríe la quinoa'], [' y arroz 2 min', ' y quinoa bien lavada 2 min'],
        ['Cuece el arroz', 'Cuece la quinoa'], ['Suelta el arroz', 'Suelta la quinoa'], ['arroz graneado', 'quinoa']] })],
      'Brócoli': [
        o('Coliflor', { no: 'brócoli', r: [
          ['Brócoli en ramitos', 'Coliflor en ramitos'], ['Cuece el brócoli', 'Cuece la coliflor'],
          ['verde y firme', 'tierna pero firme'], ['el brócoli y', 'la coliflor y'], ['y brócoli', 'y coliflor']] }),
        o('Sin verdura verde', { no: 'brócoli', quitar: ['brocoli'], r: [
          ['Brócoli en ramitos, zanahoria', 'Zanahoria'], ['el brócoli y ', ''], [' y brócoli', '']] })
      ],
      'Zanahoria': [o('Sin zanahoria', { no: 'zanahoria', r: [
        [', zanahoria rallada y ajo', ' y ajo'], ['Zanahoria rallada y ajo', 'Ajo'], ['ajo, zanahoria y', 'ajo y']] })],
      'Ajo': [
        o('Ajo en polvo', { r: [[' y ajo picado fino', ''], ['Ajo picado fino.', 'Nada más que picar.'], [': ajo', ': una pizca de ajo en polvo']] }),
        o('Sin ajo', { no: '\\bajo\\b', r: [[' y ajo picado fino', ''], ['Ajo picado fino.', 'Nada más que picar.'], [': ajo, ', ': '], [': ajo y ', ': ']] })
      ],
      'Limón': [
        o('Vino blanco', { no: 'limón', r: [['y limón', 'y un chorrito de vino blanco']] }),
        o('Sin ácido', { no: 'limón', r: [[' y limón', '']] })
      ],
      'Mantequilla': [o('Aceite de oliva', { req: 'Aceite', no: 'mantequilla', r: [['Agrega mantequilla', 'Agrega aceite de oliva']] })],
      'Aceite': [o('Mantequilla', { req: 'Mantequilla', c: { piel: 'La mantequilla se quema antes: fuego medio-alto.' }, r: [
        ['cda de aceite:', 'cda de mantequilla:'], ['1 cda de aceite.', '1 cda de mantequilla.']] })],
      'Sal y pimienta': []
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SUBS;
  else root.SUBS = SUBS;
})(this);
