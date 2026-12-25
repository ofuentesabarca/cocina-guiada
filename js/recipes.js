/*
 * Recetas. Cada paso:
 *   id, t (título), d (cómo hacerlo), min (minutos),
 *   type: 'manos' (necesita que estés) | 'solo' (avanza solo, lleva temporizador),
 *   needs: pasos que deben estar listos antes,
 *   uses: 'horno' | 'hornilla' (opcional)
 *   timer: minutos de un temporizador opcional en tareas 'manos'
 */
(function (root) {
  'use strict';

  function step(id, type, min, needs, t, d, uses, timer) {
    return { id: id, type: type, min: min, needs: needs, t: t, d: d, uses: uses, timer: timer };
  }

  var RECIPES = [
    {
      id: 'medallon',
      photo: 'fotos/medallon.jpg',
      name: 'Medallón a la plancha',
      sub: 'con puré de espárragos a la nuez y reducción de vino',
      serves: 4,
      tone: '#ff2d55',
      ingredients: [
        ['Filete de vacuno', '800 g'], ['Espárragos verdes', '600 g'], ['Papas', '300 g'],
        ['Nueces', '80 g'], ['Crema de leche', '120 ml'], ['Mantequilla', '120 g'],
        ['Ajo', '4 dientes'], ['Romero fresco', '2 ramitas'], ['Vino tinto', '200 ml'],
        ['Caldo de carne', '200 ml'], ['Chalota o cebolla morada', '1 unidad'], ['Miel', '2 cdtas'],
        ['Aceite de oliva', '2 cdas'], ['Sal y pimienta negra', 'a gusto']
      ],
      notes: [
        ['Punto de la carne', 'Inglés 50–52 °C · A punto menos 54–57 °C · A punto 63 °C · Tres cuartos 65–68 °C · Bien cocido 71 °C o más. Para consumo seguro, al menos 63 °C y 3 min de reposo; para embarazadas, cocción completa y salsa sin alcohol.'],
        ['Emplatado', 'Puré en lágrima con el dorso de la cuchara, medallón algo desplazado del centro, tres puntas de espárrago, nueces picadas y reducción alrededor. Unas gotas de aceite de nuez y ralladura de limón.'],
        ['Costo estimado', 'Cerca de $37.000 comprando todo (aprox. $9.300 por persona). Los precios pueden variar en Antofagasta.']
      ],
      steps: [
        step('papasCortar', 'manos', 5, [], 'Pela y corta las papas', 'En cubos parejos. Ponlas en una olla con agua fría y sal.'),
        step('papas', 'solo', 20, ['papasCortar'], 'Cuece las papas', 'Hasta que el cuchillo entre sin resistencia.', 'hornilla'),
        step('agua', 'solo', 8, [], 'Hierve agua con sal', 'Para los espárragos. Deja listo además un bol con agua y hielo.', 'hornilla'),
        step('limpiar', 'manos', 4, [], 'Limpia los espárragos', 'Quita los extremos fibrosos y aparta algunas puntas para decorar.'),
        step('esparragos', 'solo', 4, ['agua', 'limpiar'], 'Cuece los espárragos', 'Solo 3 a 4 minutos, para que queden verdes.', 'hornilla'),
        step('hielo', 'manos', 2, ['esparragos'], 'Pásalos a agua con hielo', 'Corta la cocción y conserva el color. Luego escurre.'),
        step('nueces', 'manos', 4, [], 'Tuesta las nueces', 'Sartén sin aceite a fuego medio, moviéndolas. Reserva un puñado para el plato.', 'hornilla', 3),
        step('medallones', 'manos', 8, [], 'Prepara los medallones', 'Corta el filete en medallones de 3 a 4 cm, amárralos con hilo, sécalos y salpimienta.'),
        step('chalota', 'manos', 3, [], 'Pica la chalota', 'En cubos muy finos. Mide también el vino, el caldo y la miel.'),
        step('pure', 'manos', 8, ['papas', 'hielo', 'nueces'], 'Haz el puré', 'Tritura espárragos, nueces y 120 ml de crema. Suma las papas prensadas y 40 g de mantequilla. Ajusta la sal y mantén tibio.'),
        step('sellar', 'manos', 4, ['medallones', 'pure'], 'Sella el primer lado', 'Plancha a fuego alto con aceite de oliva. No muevas los medallones.', 'hornilla', 4),
        step('vuelta', 'manos', 4, ['sellar'], 'Da vuelta y baña', 'Baja el fuego, agrega mantequilla, ajo y romero, y baña la carne. Comprueba el punto con termómetro.', 'hornilla', 4),
        step('reposo', 'solo', 5, ['vuelta'], 'Deja reposar la carne', 'En una tabla o plato tibio, sin taparla apretada.'),
        step('reduccion', 'manos', 8, ['vuelta', 'chalota'], 'Haz la reducción', 'En la misma sartén sofríe la chalota; agrega vino, caldo y miel y reduce. Fuera del fuego, 30 g de mantequilla fría.', 'hornilla', 6),
        step('emplatar', 'manos', 4, ['reduccion', 'reposo'], 'Emplata', 'Lágrima de puré, medallón, puntas de espárrago, nueces y reducción alrededor. Sal de mar al final.')
      ]
    },
    {
      id: 'pomodoro',
      photo: 'fotos/pomodoro.jpg',
      name: 'Pasta al pomodoro',
      sub: 'con ensalada verde',
      serves: 2,
      tone: '#ff383c',
      ingredients: [
        ['Espagueti', '200 g'], ['Tomate triturado', '400 g'], ['Ajo', '2 dientes'],
        ['Cebolla', '½ unidad'], ['Albahaca fresca', '1 ramita'], ['Aceite de oliva', '3 cdas'],
        ['Queso parmesano', '30 g'], ['Lechuga', '½ unidad'], ['Limón', '½ unidad'], ['Sal y pimienta', 'a gusto']
      ],
      steps: [
        step('agua', 'solo', 10, [], 'Pon el agua a hervir', 'Olla grande con 2 litros de agua, tapada y a fuego alto. Cuando hierva, agrega 1 cda de sal.', 'hornilla'),
        step('picar', 'manos', 5, [], 'Pica cebolla y ajo', 'Cebolla en cubos pequeños y ajo en láminas finas. Mantén los dedos curvados al cortar.'),
        step('sofrito', 'manos', 5, ['picar'], 'Haz el sofrito', 'Sartén a fuego medio con 2 cdas de aceite. Cebolla 3 min hasta que esté transparente; luego el ajo 1 min, sin que se dore.', 'hornilla', 4),
        step('salsa', 'solo', 15, ['sofrito'], 'Cocina la salsa', 'Agrega el tomate, una pizca de sal y la mitad de la albahaca. Fuego bajo, semitapada.', 'hornilla'),
        step('lechuga', 'manos', 5, [], 'Lava la lechuga', 'Lava hoja por hoja, seca bien y troza con las manos. Guárdala en el refrigerador sin aliñar.'),
        step('queso', 'manos', 3, [], 'Ralla el parmesano', 'Rallado fino, para que se funda al mezclar.'),
        step('pasta', 'solo', 9, ['agua', 'sofrito'], 'Cuece la pasta', 'Echa los espagueti y revuelve el primer minuto. Antes de colar, guarda 1 taza del agua.', 'hornilla'),
        step('mezclar', 'manos', 3, ['pasta', 'salsa', 'queso'], 'Une pasta y salsa', 'Cuela, pasa la pasta a la sartén y saltea 2 min con un chorrito del agua guardada y el queso.', 'hornilla', 2),
        step('alinar', 'manos', 2, ['lechuga', 'mezclar'], 'Aliña la ensalada', 'Limón, 1 cda de aceite y sal. Justo antes de servir.'),
        step('servir', 'manos', 2, ['alinar'], 'Sirve', 'Platos tibios, albahaca fresca encima y pimienta recién molida.')
      ]
    },
    {
      id: 'pollo',
      photo: 'fotos/pollo.jpg',
      name: 'Pollo al horno',
      sub: 'con papas doradas y ensalada chilena',
      serves: 4,
      tone: '#ff8d28',
      ingredients: [
        ['Trutros de pollo', '4 unidades'], ['Papas', '800 g'], ['Ajo', '3 dientes'],
        ['Romero', '2 ramitas'], ['Limón', '1 unidad'], ['Aceite', '4 cdas'],
        ['Tomates', '4 unidades'], ['Cebolla', '1 unidad'], ['Cilantro', '1 puñado'], ['Sal y pimienta', 'a gusto']
      ],
      steps: [
        step('precalentar', 'solo', 12, [], 'Precalienta el horno', '200 °C, calor arriba y abajo.'),
        step('adobo', 'manos', 5, [], 'Adoba el pollo', 'Seca los trutros con papel. Frota con ajo molido, romero, jugo de ½ limón, 2 cdas de aceite, sal y pimienta. Lávate las manos y la tabla.'),
        step('papas', 'manos', 8, [], 'Corta las papas', 'Lavadas y en gajos parejos de 3 cm. Secas quedan más crujientes.'),
        step('bandeja', 'manos', 3, ['adobo', 'papas'], 'Arma la bandeja', 'Papas con 2 cdas de aceite y sal en una bandeja amplia; el pollo encima, con la piel hacia arriba.'),
        step('horno1', 'solo', 25, ['precalentar', 'bandeja'], 'Primera tanda de horno', 'Bandeja al centro del horno. No abras la puerta.', 'horno'),
        step('cebolla', 'manos', 4, ['bandeja'], 'Corta la cebolla', 'En pluma fina. Ponla en un bol con agua tibia y sal.'),
        step('amortiguar', 'solo', 10, ['cebolla'], 'Amortigua la cebolla', 'Déjala en el agua. Al terminar, enjuaga y escurre.'),
        step('girar', 'manos', 3, ['horno1'], 'Gira las papas', 'Da vuelta las papas y baña el pollo con su jugo.'),
        step('horno2', 'solo', 20, ['girar'], 'Termina el horneado', 'Hasta que la piel esté dorada y el jugo salga claro (74 °C junto al hueso).', 'horno'),
        step('tomate', 'manos', 8, ['cebolla'], 'Pela y corta los tomates', 'Gajos finos. Pícalos sobre un bol para no perder el jugo.'),
        step('ensalada', 'manos', 3, ['tomate', 'amortiguar', 'girar'], 'Arma la ensalada', 'Tomate, cebolla escurrida, cilantro picado, aceite y sal.'),
        step('reposo', 'solo', 5, ['horno2'], 'Deja reposar el pollo', 'Fuera del horno y cubierto con aluminio. Los jugos se quedan en la carne.'),
        step('servir', 'manos', 3, ['reposo', 'ensalada'], 'Sirve', 'Un trutro con papas por persona y la ensalada aparte. Limón al gusto.')
      ]
    },
    {
      id: 'salmon',
      photo: 'fotos/salmon.jpg',
      name: 'Salmón a la plancha',
      sub: 'con arroz graneado y brócoli',
      serves: 2,
      tone: '#00a896',
      ingredients: [
        ['Filetes de salmón', '2 de 180 g'], ['Arroz', '1 taza'], ['Brócoli', '1 unidad'],
        ['Zanahoria', '½ unidad'], ['Ajo', '1 diente'], ['Limón', '1 unidad'],
        ['Mantequilla', '1 cda'], ['Aceite', '2 cdas'], ['Sal y pimienta', 'a gusto']
      ],
      steps: [
        step('hervidor', 'solo', 4, [], 'Hierve agua', 'Hervidor con al menos 1 litro.'),
        step('verduras', 'manos', 6, [], 'Prepara las verduras', 'Brócoli en ramitos, zanahoria rallada y ajo picado fino.'),
        step('graneado', 'manos', 4, ['verduras'], 'Sofríe el arroz', 'Olla con 1 cda de aceite: ajo, zanahoria y arroz 2 min, revolviendo.', 'hornilla', 2),
        step('arroz', 'solo', 18, ['graneado', 'hervidor'], 'Cuece el arroz', '2 tazas de agua hirviendo y sal. Tapa y fuego mínimo. No revuelvas.', 'hornilla'),
        step('secar', 'manos', 3, [], 'Sazona el salmón', 'Sécalo muy bien, sal y pimienta. Déjalo a temperatura ambiente.'),
        step('brocoli', 'solo', 5, ['verduras', 'hervidor'], 'Cuece el brócoli al vapor', 'Olla con 2 dedos de agua y rejilla, tapada. Debe quedar verde y firme.', 'hornilla'),
        step('piel', 'manos', 5, ['arroz', 'secar'], 'Sella el salmón por la piel', 'Sartén bien caliente con 1 cda de aceite. Piel abajo, presiona 10 s y no lo muevas.', 'hornilla', 4),
        step('vuelta', 'manos', 3, ['piel'], 'Da vuelta el salmón', 'Fuego medio. Agrega mantequilla y limón, y báñalo con una cuchara.', 'hornilla', 3),
        step('servir', 'manos', 2, ['vuelta', 'brocoli'], 'Sirve', 'Suelta el arroz con un tenedor, acomoda el brócoli y el salmón encima.')
      ]
    }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = RECIPES;
  else root.RECIPES = RECIPES;
})(this);
