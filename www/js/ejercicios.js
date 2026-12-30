// Catálogo de ejercicios: músculos (1 = principal, 0.6 = secundario, 0.3 = estabilizador), técnica y dosis.
import { ANIM } from './poses.js';

export const EQUIPO = {
  mancuernas: { n: 'Mancuernas', g: 'Pesas sueltas' }, pesa_rusa: { n: 'Pesa rusa', g: 'Pesas sueltas' }, barra: { n: 'Barra con discos', g: 'Pesas sueltas' },
  banco: { n: 'Banco plano', g: 'Bancos y apoyos' }, silla: { n: 'Silla firme', g: 'Bancos y apoyos' }, escalon: { n: 'Escalón o cajón', g: 'Bancos y apoyos' },
  barra_fija: { n: 'Barra de dominadas', g: 'Barras y poleas' }, polea: { n: 'Máquina de polea', g: 'Barras y poleas' },
  banda: { n: 'Banda elástica', g: 'Accesorios' }, cuerda: { n: 'Cuerda de saltar', g: 'Accesorios' },
};

const L = [];
/** t: tipo · eq: equipo · niv: 1-3 · m: músculos · r: [fácil, media, difícil] · s: por segundos · u: por lado · met: intensidad */
const E = (id, n, o, pasos, err, resp, tip) => L.push({ id, n, eq: [], niv: 1, met: 5, t: 'fuerza', ...o, pasos, err, resp, tip, an: ANIM[id] });

/* ---------- pecho, hombros y tríceps ---------- */
E('flexiones', 'Flexiones', { niv: 2, met: 6, r: [8, 12, 18], m: { pecho: 1, triceps: 0.6, delt_ant: 0.6, abdomen: 0.3 } },
  ['Apoya las manos algo más abiertas que los hombros y estira las piernas atrás, sobre las puntas de los pies.', 'Aprieta abdomen y glúteos: de la cabeza a los talones debe haber una sola línea.', 'Baja doblando los codos a unos 45° del torso hasta que el pecho quede a pocos centímetros del suelo.', 'Empuja el suelo con toda la palma y sube hasta estirar los brazos.'],
  ['Dejar caer la cadera o levantarla demasiado.', 'Abrir los codos en cruz, a 90° del cuerpo.', 'Adelantar la cabeza en lugar de bajar el pecho.'], 'Inhala al bajar, exhala al empujar.', 'Si no llegas a las repeticiones, termina la serie con las rodillas apoyadas.');
E('flexiones_rodillas', 'Flexiones con rodillas apoyadas', { met: 4, r: [8, 12, 18], m: { pecho: 1, triceps: 0.6, delt_ant: 0.6, abdomen: 0.3 } },
  ['Apoya las rodillas en la colchoneta y las manos algo más abiertas que los hombros.', 'Lleva la cadera hacia delante hasta alinear rodillas, cadera y hombros.', 'Baja el pecho hacia el suelo con los codos a 45°.', 'Empuja hasta estirar los brazos sin perder la línea.'],
  ['Dejar la cadera atrás, como en cuatro patas.', 'Bajar solo la mitad del recorrido.'], 'Inhala al bajar, exhala al subir.', 'Cuando hagas 3 series de 15 cómodas, pasa a la flexión completa.');
E('flexiones_diamante', 'Flexiones diamante', { niv: 3, met: 6, r: [6, 10, 15], m: { triceps: 1, pecho: 0.6, delt_ant: 0.6, abdomen: 0.3 } },
  ['Junta las manos bajo el pecho formando un rombo con pulgares e índices.', 'Estira las piernas y mantén el cuerpo recto.', 'Baja con los codos pegados a las costillas.', 'Empuja fuerte hasta estirar los codos.'],
  ['Abrir los codos hacia los lados.', 'Colocar las manos bajo la cara en vez del pecho.'], 'Inhala al bajar, exhala al subir.', 'Si te molestan las muñecas, separa las manos unos centímetros.');
E('flexiones_inclinadas', 'Flexiones inclinadas en banco', { met: 4, eq: ['banco'], r: [10, 14, 20], m: { pecho: 1, triceps: 0.6, delt_ant: 0.6, abdomen: 0.3 } },
  ['Apoya las manos en el borde de un banco firme, algo más abiertas que los hombros.', 'Lleva los pies atrás hasta que el cuerpo quede recto.', 'Baja el pecho hacia el borde del banco.', 'Empuja hasta estirar los brazos.'],
  ['Usar un apoyo que se mueve.', 'Hundir la zona lumbar.'], 'Inhala al bajar, exhala al empujar.', 'Cuanto más alto sea el apoyo, más fácil será.');
E('flexiones_declinadas', 'Flexiones declinadas', { niv: 3, met: 7, eq: ['silla'], r: [6, 10, 15], m: { pecho: 1, delt_ant: 0.6, triceps: 0.6, abdomen: 0.3 } },
  ['Coloca los pies sobre una silla apoyada contra la pared y las manos en el suelo.', 'Alinea todo el cuerpo y aprieta el abdomen.', 'Baja la cabeza y el pecho de forma controlada.', 'Empuja hasta estirar los brazos.'],
  ['Arquear la espalda baja.', 'Bajar rápido y sin control.'], 'Inhala al bajar, exhala al subir.', 'Trabaja sobre todo la parte alta del pecho.');
E('flexiones_pica', 'Flexiones en pica', { niv: 3, met: 6, r: [5, 8, 12], m: { delt_ant: 1, delt_lat: 0.6, triceps: 0.6, trapecio: 0.3 } },
  ['Desde la posición de flexión, camina con los pies hacia las manos y eleva la cadera en forma de V invertida.', 'Mira hacia tus pies.', 'Dobla los codos y baja la coronilla hacia el suelo, un poco por delante de las manos.', 'Empuja hasta volver a la V.'],
  ['Convertirla en una flexión normal bajando la cadera.', 'Abrir los codos por completo.'], 'Inhala al bajar, exhala al empujar.', 'Es la mejor forma de entrenar hombros sin pesas.');
E('fondos_silla', 'Fondos de tríceps en banco', { met: 5, eq: ['banco|silla'], r: [8, 12, 18], m: { triceps: 1, delt_ant: 0.6, pecho: 0.3 } },
  ['Siéntate en el borde y apoya las manos junto a la cadera, con los dedos hacia delante.', 'Adelanta los pies y saca la cadera del apoyo.', 'Baja doblando los codos hacia atrás hasta unos 90°.', 'Empuja hasta estirar los brazos sin encoger los hombros.'],
  ['Alejar la cadera del banco.', 'Bajar más allá de 90° si notas molestia en el hombro.'], 'Inhala al bajar, exhala al subir.', 'Dobla las rodillas para hacerlo más fácil.');

/* ---------- piernas ---------- */
E('sentadilla', 'Sentadilla', { met: 5, r: [12, 16, 22], m: { cuadriceps: 1, gluteos: 1, isquios: 0.3, aductores: 0.3, lumbar: 0.3 } },
  ['Separa los pies a la anchura de los hombros con las puntas un poco hacia fuera.', 'Lleva la cadera atrás y abajo, como si fueras a sentarte.', 'Baja hasta que los muslos queden paralelos al suelo, con el pecho alto y los talones apoyados.', 'Empuja el suelo con todo el pie y sube apretando los glúteos.'],
  ['Juntar las rodillas al subir.', 'Levantar los talones.', 'Redondear la espalda abajo.'], 'Inhala al bajar, exhala al subir.', 'Si se te levantan los talones, trabaja la movilidad de tobillo y baja un poco menos.');
E('sentadilla_sumo', 'Sentadilla sumo', { met: 5, r: [12, 16, 22], m: { aductores: 1, gluteos: 1, cuadriceps: 0.6 } },
  ['Abre los pies bastante más que los hombros, con las puntas a unos 45°.', 'Mantén el torso vertical y las manos al frente.', 'Baja llevando las rodillas en la dirección de los pies.', 'Sube apretando glúteos y cara interna del muslo.'],
  ['Dejar que las rodillas caigan hacia dentro.', 'Inclinar mucho el torso.'], 'Inhala al bajar, exhala al subir.', 'Haz una pausa de un segundo abajo para notar más los aductores.');
E('sentadilla_salto', 'Sentadilla con salto', { t: 'cardio', niv: 2, met: 8, s: 1, r: [20, 30, 40], m: { cuadriceps: 1, gluteos: 1, gemelos: 0.6, isquios: 0.3 } },
  ['Baja a media sentadilla y lleva los brazos atrás.', 'Impulsa los brazos y salta estirando todo el cuerpo.', 'Aterriza suave, primero con la punta y después con el talón.', 'Amortigua doblando las rodillas y encadena el siguiente salto.'],
  ['Aterrizar con las piernas rígidas.', 'Juntar las rodillas al caer.'], 'Exhala en el salto, inhala al caer.', 'Si prefieres no saltar, sube de puntillas rápido.');
E('zancada_atras', 'Zancada atrás', { met: 5, r: [8, 10, 14], u: 1, m: { gluteos: 1, cuadriceps: 1, isquios: 0.6, gemelos: 0.3 } },
  ['Ponte de pie con las manos al frente.', 'Da un paso largo hacia atrás y apoya la punta del pie.', 'Baja hasta que ambas rodillas formen unos 90°.', 'Empuja con el talón delantero y vuelve al centro. Alterna.'],
  ['Dar un paso demasiado corto.', 'Dejar caer el torso hacia delante.', 'Golpear el suelo con la rodilla.'], 'Inhala al bajar, exhala al volver.', 'Es más amable con las rodillas que la zancada hacia delante.');
E('zancada_lateral', 'Zancada lateral', { met: 5, r: [8, 10, 14], u: 1, m: { aductores: 1, gluteos: 1, cuadriceps: 0.6, abductores: 0.6 } },
  ['De pie, da un paso amplio hacia un lado.', 'Lleva la cadera atrás y dobla solo esa rodilla.', 'Mantén la otra pierna estirada y los dos pies apoyados.', 'Empuja y vuelve al centro. Alterna.'],
  ['Levantar el talón de la pierna que trabaja.', 'Girar el torso.'], 'Inhala al bajar, exhala al volver.', 'Empieza con pasos cortos si te falta flexibilidad.');
E('bulgara', 'Sentadilla búlgara', { niv: 3, met: 6, eq: ['silla|banco'], r: [6, 9, 12], u: 1, m: { cuadriceps: 1, gluteos: 1, isquios: 0.6, aductores: 0.3 } },
  ['Apoya el empeine de un pie en una silla a tu espalda.', 'Adelanta el otro pie lo suficiente para que el talón no se levante.', 'Baja en vertical hasta que el muslo quede casi paralelo al suelo.', 'Empuja con el talón delantero para subir.'],
  ['Cargar el peso en la pierna de atrás.', 'Colocar el pie delantero muy cerca.'], 'Inhala al bajar, exhala al subir.', 'Inclina un poco el torso para dar más trabajo al glúteo.');
E('puente_gluteos', 'Puente de glúteos', { met: 3.5, r: [12, 16, 22], m: { gluteos: 1, isquios: 0.6, lumbar: 0.3, abdomen: 0.3 } },
  ['Túmbate boca arriba con las rodillas dobladas y los pies a la anchura de la cadera.', 'Mete un poco la pelvis y aprieta el abdomen.', 'Eleva la cadera empujando con los talones hasta alinear rodillas, cadera y hombros.', 'Aguanta un segundo arriba y baja despacio.'],
  ['Arquear la espalda baja arriba.', 'Empujar con las puntas de los pies.'], 'Exhala al subir, inhala al bajar.', 'Si lo notas más en los isquios, acerca los talones a la cadera.');
E('puente_una_pierna', 'Puente a una pierna', { niv: 2, met: 4, r: [6, 10, 14], u: 1, m: { gluteos: 1, isquios: 0.6, abdomen: 0.3, lumbar: 0.3 } },
  ['Túmbate boca arriba, dobla una rodilla y estira la otra pierna.', 'Empuja con el talón apoyado y eleva la cadera.', 'Mantén la pelvis nivelada arriba.', 'Baja con control sin llegar a descansar.'],
  ['Dejar caer un lado de la cadera.', 'Impulsarte con la pierna libre.'], 'Exhala al subir, inhala al bajar.', 'Completa todas las repeticiones de un lado antes de cambiar.');
E('patada_gluteo', 'Patada de glúteo en cuadrupedia', { met: 3.5, r: [10, 14, 20], u: 1, m: { gluteos: 1, isquios: 0.6, lumbar: 0.3 } },
  ['Ponte en cuatro apoyos: manos bajo los hombros y rodillas bajo la cadera.', 'Con la rodilla doblada a 90°, lleva el talón hacia el techo.', 'Sube hasta que el muslo quede alineado con la espalda.', 'Baja despacio y alterna.'],
  ['Arquear la zona lumbar para subir más.', 'Girar la cadera.'], 'Exhala al subir, inhala al bajar.', 'Piensa en empujar el techo con la planta del pie.');
E('elevacion_talones', 'Elevación de talones', { met: 3, r: [15, 20, 28], m: { gemelos: 1, tibial: 0.3 } },
  ['Ponte de pie con los pies a la anchura de la cadera.', 'Sube sobre la punta de los pies tan alto como puedas.', 'Aguanta un segundo arriba.', 'Baja despacio hasta apoyar los talones.'],
  ['Rebotar abajo.', 'Cargar el peso en el borde externo del pie.'], 'Exhala al subir, inhala al bajar.', 'Hazlo en el borde de un escalón para ganar recorrido.');
E('sentadilla_pared', 'Sentadilla isométrica en pared', { met: 4, s: 1, r: [25, 40, 60], m: { cuadriceps: 1, gluteos: 0.6, aductores: 0.3 } },
  ['Apoya la espalda en una pared y adelanta los pies.', 'Deslízate hasta que las rodillas queden a 90°.', 'Mantén toda la espalda pegada a la pared.', 'Aguanta el tiempo indicado respirando con normalidad.'],
  ['Apoyar las manos con fuerza en los muslos.', 'Dejar las rodillas por delante de los pies.'], 'Respira de forma continua, no aguantes el aire.', 'Si es muy duro, quédate un poco más arriba.');
E('subida_escalon', 'Subida al escalón', { met: 6, eq: ['escalon|banco'], r: [8, 12, 16], u: 1, m: { cuadriceps: 1, gluteos: 1, gemelos: 0.3, isquios: 0.3 } },
  ['Coloca todo el pie sobre un escalón estable.', 'Inclina un poco el torso y empuja con ese talón.', 'Sube hasta estirar la pierna y eleva la rodilla contraria.', 'Baja controlando, primero el pie libre.'],
  ['Impulsarte con el pie de abajo.', 'Apoyar solo la punta en el escalón.'], 'Exhala al subir, inhala al bajar.', 'Un escalón a la altura de la rodilla es exigente: empieza más bajo.');
E('patada_trasera', 'Extensión de cadera de pie', { met: 3.5, eq: ['silla'], r: [10, 14, 20], u: 1, m: { gluteos: 1, isquios: 0.6, lumbar: 0.3 } },
  ['Sujétate al respaldo de una silla e inclina un poco el torso.', 'Con la pierna casi estirada, llévala atrás apretando el glúteo.', 'Aguanta un instante sin arquear la espalda.', 'Vuelve despacio y alterna.'],
  ['Balancear la pierna.', 'Inclinar el torso cada vez más.'], 'Exhala al llevar la pierna atrás.', 'El recorrido es corto: busca la contracción, no la altura.');

/* ---------- abdomen y zona media ---------- */
E('plancha', 'Plancha', { met: 3.5, s: 1, r: [25, 40, 60], m: { abdomen: 1, oblicuos: 0.6, lumbar: 0.6, delt_ant: 0.3, gluteos: 0.3 } },
  ['Apoya los antebrazos con los codos justo debajo de los hombros.', 'Estira las piernas y apoya las puntas de los pies.', 'Aprieta glúteos y abdomen, como si acercaras los codos a los pies.', 'Mantén la línea recta respirando con normalidad.'],
  ['Hundir la cadera.', 'Subir los glúteos para descansar.', 'Aguantar la respiración.'], 'Respira corto y continuo.', 'Mejor 20 segundos perfectos que un minuto con la cadera caída.');
E('plancha_lateral', 'Plancha lateral', { niv: 2, met: 3.5, s: 1, r: [15, 25, 40], u: 1, m: { oblicuos: 1, abdomen: 0.6, abductores: 0.6, delt_lat: 0.3 } },
  ['Túmbate de lado con el codo justo debajo del hombro.', 'Apila los pies y eleva la cadera.', 'Estira el brazo libre hacia el techo.', 'Mantén una línea recta de cabeza a pies y cambia de lado.'],
  ['Dejar caer la cadera.', 'Rotar el pecho hacia el suelo.'], 'Respira de forma continua.', 'Apoya la rodilla de abajo para hacerlo más fácil.');
E('abdominales', 'Encogimientos abdominales', { met: 3.8, r: [12, 18, 25], m: { abdomen: 1, oblicuos: 0.3 } },
  ['Túmbate boca arriba con las rodillas dobladas y las manos junto a la cabeza.', 'Pega la zona lumbar al suelo.', 'Despega los hombros llevando las costillas hacia la cadera.', 'Baja despacio sin apoyar del todo la cabeza.'],
  ['Tirar del cuello con las manos.', 'Subir el torso completo con impulso.'], 'Exhala todo el aire al subir.', 'Imagina una naranja entre la barbilla y el pecho.');
E('bicicleta', 'Bicicleta abdominal', { niv: 2, met: 5, s: 1, r: [20, 30, 45], m: { oblicuos: 1, abdomen: 1, cuadriceps: 0.3 } },
  ['Túmbate boca arriba, eleva los hombros y las piernas.', 'Lleva un codo hacia la rodilla contraria mientras estiras la otra pierna.', 'Gira desde las costillas, no solo con los brazos.', 'Alterna a ritmo constante.'],
  ['Pedalear muy rápido sin rotar.', 'Tirar del cuello.'], 'Exhala en cada giro.', 'Más lento es más difícil y más efectivo.');
E('elevacion_piernas', 'Elevación de piernas', { niv: 2, met: 4, r: [8, 12, 18], m: { abdomen: 1, oblicuos: 0.3, cuadriceps: 0.3 } },
  ['Túmbate boca arriba con las manos junto a la cadera.', 'Sube las piernas casi estiradas hasta la vertical.', 'Baja despacio manteniendo la espalda baja pegada al suelo.', 'Detente antes de que la espalda se arquee y vuelve a subir.'],
  ['Arquear la zona lumbar al bajar.', 'Dejar caer las piernas.'], 'Inhala al bajar, exhala al subir.', 'Dobla un poco las rodillas si se te despega la espalda.');
E('escaladores', 'Escaladores', { t: 'cardio', niv: 2, met: 8, s: 1, r: [20, 30, 45], m: { abdomen: 1, cuadriceps: 0.6, oblicuos: 0.6, delt_ant: 0.6, gluteos: 0.3 } },
  ['Colócate en posición de flexión, con los hombros sobre las manos.', 'Lleva una rodilla hacia el pecho.', 'Cambia de pierna con un pequeño salto.', 'Mantén la cadera baja y el ritmo constante.'],
  ['Elevar mucho la cadera.', 'Rebotar con todo el cuerpo.'], 'Respira rápido y rítmico.', 'Para menos impacto, da pasos en lugar de saltos.');
E('giro_ruso', 'Giro ruso', { niv: 2, met: 4, r: [8, 12, 18], u: 1, m: { oblicuos: 1, abdomen: 1, lumbar: 0.3 } },
  ['Siéntate, inclina el torso atrás y eleva los pies.', 'Junta las manos delante del pecho.', 'Gira el torso y lleva las manos hacia un lado de la cadera.', 'Pasa por el centro y gira al otro lado.'],
  ['Mover solo los brazos.', 'Redondear la espalda.'], 'Exhala en cada giro.', 'Apoya los talones para hacerlo más fácil o sujeta una mancuerna para complicarlo.');
E('hueco', 'Posición de hueco', { niv: 3, met: 3.8, s: 1, r: [15, 25, 40], m: { abdomen: 1, oblicuos: 0.6, cuadriceps: 0.3 } },
  ['Túmbate boca arriba y pega la zona lumbar al suelo.', 'Eleva hombros y piernas unos centímetros.', 'Estira los brazos por encima de la cabeza.', 'Aguanta sin que la espalda se despegue.'],
  ['Arquear la espalda baja.', 'Aguantar la respiración.'], 'Respira corto manteniendo la tensión.', 'Lleva los brazos junto al cuerpo o dobla las rodillas para facilitarlo.');
E('bicho_muerto', 'Bicho muerto', { met: 3, r: [6, 10, 14], u: 1, m: { abdomen: 1, oblicuos: 0.6, lumbar: 0.3 } },
  ['Túmbate boca arriba con los brazos al techo y las rodillas a 90°.', 'Pega la zona lumbar al suelo.', 'Estira a la vez un brazo atrás y la pierna contraria.', 'Vuelve al centro y cambia de lado.'],
  ['Despegar la espalda del suelo.', 'Moverte rápido.'], 'Exhala al estirar, inhala al volver.', 'Es uno de los mejores ejercicios para cuidar la espalda.');
E('superman', 'Superman', { met: 3, r: [8, 12, 16], m: { lumbar: 1, gluteos: 0.6, isquios: 0.3, espalda_alta: 0.6, delt_post: 0.3 } },
  ['Túmbate boca abajo con los brazos estirados al frente.', 'Eleva a la vez brazos, pecho y piernas.', 'Aguanta un segundo mirando al suelo.', 'Baja con control.'],
  ['Forzar el cuello hacia arriba.', 'Subir con un tirón.'], 'Exhala al subir, inhala al bajar.', 'Unos centímetros bastan: busca longitud, no altura.');
E('perro_pajaro', 'Perro de caza', { met: 3, r: [6, 10, 14], u: 1, m: { lumbar: 1, gluteos: 0.6, abdomen: 0.6, delt_post: 0.3 } },
  ['Colócate en cuatro apoyos con la espalda neutra.', 'Estira un brazo al frente y la pierna contraria atrás.', 'Aguanta un segundo con la cadera nivelada.', 'Vuelve sin apoyar del todo y cambia de lado.'],
  ['Girar la cadera hacia fuera.', 'Subir la pierna por encima de la espalda.'], 'Exhala al estirar.', 'Imagina un vaso de agua sobre la zona lumbar.');

/* ---------- cardio ---------- */
E('saltos_tijera', 'Saltos de tijera', { t: 'cardio', met: 8, s: 1, r: [30, 40, 50], m: { gemelos: 1, delt_lat: 0.6, abductores: 0.6, aductores: 0.6, cuadriceps: 0.3 } },
  ['De pie, con los pies juntos y los brazos a los lados.', 'Salta separando las piernas y subiendo los brazos.', 'Vuelve a la posición inicial con otro salto.', 'Mantén las rodillas un poco flexionadas.'],
  ['Aterrizar con los talones.', 'Bloquear las rodillas.'], 'Respira de forma rítmica.', 'Para menos impacto, abre una pierna cada vez.');
E('burpees', 'Burpees', { t: 'cardio', niv: 3, met: 10, s: 1, r: [20, 30, 45], m: { cuadriceps: 1, pecho: 1, gluteos: 0.6, triceps: 0.6, delt_ant: 0.6, abdomen: 0.6, gemelos: 0.3 } },
  ['De pie, agáchate y apoya las manos en el suelo.', 'Lleva los pies atrás hasta la posición de flexión.', 'Haz una flexión y salta con los pies hacia las manos.', 'Sube y salta con los brazos arriba.'],
  ['Hundir la espalda al llevar los pies atrás.', 'Aterrizar rígido.'], 'Exhala en el esfuerzo: flexión y salto.', 'Quita la flexión y el salto para una versión más suave.');
E('rodillas_altas', 'Rodillas arriba', { t: 'cardio', met: 8, s: 1, r: [20, 30, 45], m: { cuadriceps: 1, abdomen: 0.6, gemelos: 0.6, gluteos: 0.3 } },
  ['Corre en el sitio con el torso erguido.', 'Sube cada rodilla hasta la altura de la cadera.', 'Apoya la parte delantera del pie.', 'Acompaña con los brazos.'],
  ['Inclinarte hacia atrás.', 'Pisar fuerte con el talón.'], 'Respira rápido y constante.', 'Sin saltar, marcha elevando las rodillas.');
E('talones_gluteo', 'Talones al glúteo', { t: 'cardio', met: 7, s: 1, r: [20, 30, 45], m: { isquios: 1, gemelos: 0.6, cuadriceps: 0.3 } },
  ['Corre en el sitio con el torso erguido.', 'Lleva cada talón hacia el glúteo.', 'Mantén las rodillas apuntando al suelo.', 'Acompaña con los brazos.'],
  ['Adelantar las rodillas.', 'Inclinar demasiado el torso.'], 'Respira de forma rítmica.', 'Perfecto para calentar antes de correr o entrenar piernas.');
E('patinador', 'Saltos de patinador', { t: 'cardio', niv: 2, met: 8, s: 1, r: [20, 30, 45], m: { gluteos: 1, abductores: 1, cuadriceps: 0.6, gemelos: 0.3, aductores: 0.3 } },
  ['Salta hacia un lado y cae sobre un solo pie.', 'Cruza la otra pierna por detrás sin apoyarla.', 'Amortigua doblando rodilla y cadera.', 'Impulsa hacia el lado contrario.'],
  ['Caer con la rodilla hacia dentro.', 'Dar saltos sin control.'], 'Exhala en cada salto.', 'Aguanta un segundo en cada lado para trabajar el equilibrio.');
E('saltar_cuerda', 'Saltar la cuerda', { t: 'cardio', met: 11, s: 1, eq: ['cuerda'], r: [30, 45, 60], m: { gemelos: 1, cuadriceps: 0.6, antebrazo: 0.6, delt_lat: 0.3 } },
  ['Sujeta los mangos a la altura de la cadera con los codos pegados.', 'Gira la cuerda con las muñecas.', 'Salta lo justo para que pase bajo tus pies.', 'Aterriza suave con la parte delantera del pie.'],
  ['Girar la cuerda con todo el brazo.', 'Saltar demasiado alto.'], 'Respira por la nariz si el ritmo lo permite.', 'Si te enganchas, practica el ritmo sin cuerda.');
E('boxeo', 'Boxeo al aire', { t: 'cardio', met: 7, s: 1, r: [30, 45, 60], m: { delt_ant: 1, triceps: 0.6, oblicuos: 0.6, gemelos: 0.3, abdomen: 0.3 } },
  ['Colócate en guardia, con un pie adelantado y los puños junto a la cara.', 'Lanza un golpe recto girando la cadera.', 'Recoge la mano rápido hasta la guardia.', 'Alterna los brazos sin dejar de moverte.'],
  ['Bloquear el codo al final del golpe.', 'Bajar la otra mano.'], 'Exhala corto en cada golpe.', 'Suma sentadillas cada diez golpes para subir la intensidad.');

/* ---------- mancuernas ---------- */
E('curl_biceps', 'Curl de bíceps', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 12], kg: 0.08, m: { biceps: 1, antebrazo: 0.6 } },
  ['De pie, con las mancuernas a los lados y las palmas al frente.', 'Dobla los codos sin moverlos del costado.', 'Sube hasta la altura de los hombros y aprieta.', 'Baja lento hasta estirar casi por completo.'],
  ['Balancear el cuerpo.', 'Adelantar los codos.'], 'Exhala al subir, inhala al bajar.', 'Baja en tres segundos: ahí está buena parte del estímulo.');
E('curl_martillo', 'Curl martillo', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 12], kg: 0.09, m: { biceps: 1, antebrazo: 1 } },
  ['De pie, sujeta las mancuernas con las palmas enfrentadas.', 'Sube sin girar las muñecas.', 'Aprieta arriba un instante.', 'Baja con control.'],
  ['Usar impulso con la espalda.', 'Separar los codos del cuerpo.'], 'Exhala al subir, inhala al bajar.', 'Da grosor al brazo y refuerza el antebrazo.');
E('press_hombro', 'Press de hombros con mancuernas', { met: 4.5, eq: ['mancuernas'], r: [8, 10, 12], kg: 0.11, m: { delt_ant: 1, delt_lat: 1, triceps: 0.6, trapecio: 0.3 } },
  ['De pie, coloca las mancuernas a la altura de las orejas con las palmas al frente.', 'Aprieta abdomen y glúteos.', 'Empuja hacia arriba hasta casi estirar los codos.', 'Baja despacio a la posición inicial.'],
  ['Arquear la espalda baja.', 'Chocar las mancuernas arriba.'], 'Exhala al empujar, inhala al bajar.', 'Si se te arquea la espalda, hazlo sentado.');
E('elevacion_lateral', 'Elevación lateral', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 15], kg: 0.05, m: { delt_lat: 1, trapecio: 0.3, delt_ant: 0.3 } },
  ['De pie, con las mancuernas a los lados y los codos un poco doblados.', 'Eleva los brazos hacia los lados hasta la altura de los hombros.', 'Lidera el movimiento con los codos.', 'Baja despacio.'],
  ['Subir los hombros hacia las orejas.', 'Usar demasiado peso y balancearte.'], 'Exhala al subir, inhala al bajar.', 'Imagina que sirves agua de dos jarras.');
E('elevacion_frontal', 'Elevación frontal', { met: 3.5, eq: ['mancuernas'], r: [8, 10, 12], u: 1, kg: 0.05, m: { delt_ant: 1, delt_lat: 0.3, pecho: 0.3 } },
  ['De pie, con las mancuernas delante de los muslos.', 'Sube un brazo al frente hasta la altura del hombro.', 'Aguanta un instante.', 'Baja lento y alterna.'],
  ['Inclinar el tronco atrás.', 'Subir por encima del hombro con impulso.'], 'Exhala al subir, inhala al bajar.', 'Si ya haces mucho press, con dos series basta.');
E('pajaros', 'Pájaros (hombro posterior)', { niv: 2, met: 3.5, eq: ['mancuernas'], r: [10, 12, 15], kg: 0.04, m: { delt_post: 1, espalda_alta: 1, trapecio: 0.6 } },
  ['Inclina el torso con la espalda recta y las rodillas flexionadas.', 'Deja colgar las mancuernas con los codos algo doblados.', 'Abre los brazos en cruz juntando las escápulas.', 'Vuelve despacio.'],
  ['Levantar el torso al abrir.', 'Tirar con impulso.'], 'Exhala al abrir, inhala al cerrar.', 'Usa poco peso: es un músculo pequeño y muy agradecido.');
E('remo_mancuerna', 'Remo con mancuerna a una mano', { met: 4.5, eq: ['mancuernas', 'banco'], r: [8, 10, 12], u: 1, kg: 0.17, m: { dorsal: 1, espalda_alta: 0.6, biceps: 0.6, delt_post: 0.6, antebrazo: 0.3 } },
  ['Apoya una rodilla y la mano del mismo lado en el banco.', 'Deja la espalda plana, paralela al suelo.', 'Tira de la mancuerna hacia la cadera, no hacia el pecho.', 'Baja hasta estirar el brazo.'],
  ['Girar el torso para subir más peso.', 'Encoger el hombro.'], 'Exhala al tirar, inhala al bajar.', 'Piensa en llevar el codo al bolsillo trasero.');
E('remo_inclinado', 'Remo inclinado con mancuernas', { met: 5, eq: ['mancuernas'], r: [8, 10, 12], kg: 0.13, m: { dorsal: 1, espalda_alta: 1, biceps: 0.6, delt_post: 0.6, lumbar: 0.6 } },
  ['Flexiona un poco las rodillas y lleva la cadera atrás con la espalda recta.', 'Deja colgar las mancuernas bajo los hombros.', 'Tira de los codos hacia atrás hasta la cintura.', 'Baja con control sin mover el torso.'],
  ['Redondear la espalda.', 'Levantarte en cada repetición.'], 'Exhala al tirar, inhala al bajar.', 'Junta las escápulas un segundo arriba.');
E('press_pecho_mancuernas', 'Press de pecho con mancuernas', { met: 5, eq: ['mancuernas', 'banco'], r: [8, 10, 12], kg: 0.16, m: { pecho: 1, triceps: 0.6, delt_ant: 0.6 } },
  ['Túmbate en el banco con los pies firmes en el suelo.', 'Junta las escápulas y coloca las mancuernas sobre el pecho.', 'Baja los codos a unos 45° del cuerpo hasta notar el estiramiento.', 'Empuja hacia arriba y un poco hacia dentro.'],
  ['Abrir los codos en cruz.', 'Despegar la cadera del banco.'], 'Inhala al bajar, exhala al empujar.', 'Permite más recorrido que la barra.');
E('aperturas', 'Aperturas con mancuernas', { niv: 2, met: 4, eq: ['mancuernas', 'banco'], r: [10, 12, 15], kg: 0.08, m: { pecho: 1, delt_ant: 0.6, biceps: 0.3 } },
  ['Túmbate en el banco con las mancuernas sobre el pecho y las palmas enfrentadas.', 'Abre los brazos en arco con los codos algo doblados.', 'Baja hasta notar el estiramiento del pecho.', 'Cierra como si abrazaras un árbol.'],
  ['Estirar los codos por completo.', 'Bajar demasiado con mucho peso.'], 'Inhala al abrir, exhala al cerrar.', 'Usa la mitad del peso que en el press.');
E('extension_triceps', 'Extensión de tríceps sobre la cabeza', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 15], kg: 0.12, m: { triceps: 1, abdomen: 0.3 } },
  ['Sujeta una mancuerna con las dos manos por encima de la cabeza.', 'Mantén los codos cerca de las orejas.', 'Baja la mancuerna detrás de la nuca doblando los codos.', 'Estira los brazos y aprieta el tríceps.'],
  ['Abrir los codos.', 'Arquear la espalda.'], 'Inhala al bajar, exhala al estirar.', 'Trabaja la porción larga, la que más volumen da al brazo.');
E('patada_triceps', 'Patada de tríceps', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 15], kg: 0.05, m: { triceps: 1, delt_post: 0.3, lumbar: 0.3 } },
  ['Inclina el torso con la espalda recta.', 'Pega los codos al cuerpo a la altura de la espalda.', 'Estira los brazos hacia atrás sin mover los codos.', 'Aprieta un segundo y vuelve.'],
  ['Bajar los codos al estirar.', 'Balancear la mancuerna.'], 'Exhala al estirar, inhala al volver.', 'Poco peso y mucha pausa arriba.');
E('sentadilla_goblet', 'Sentadilla copa', { met: 5.5, eq: ['mancuernas|pesa_rusa'], r: [8, 12, 15], kg: 0.22, m: { cuadriceps: 1, gluteos: 1, abdomen: 0.6, aductores: 0.6, biceps: 0.3 } },
  ['Sujeta una mancuerna en vertical pegada al pecho.', 'Separa los pies a la anchura de los hombros.', 'Baja con el torso erguido hasta que los codos pasen entre las rodillas.', 'Empuja con todo el pie para subir.'],
  ['Separar el peso del pecho.', 'Redondear la espalda abajo.'], 'Inhala al bajar, exhala al subir.', 'La mejor forma de aprender la técnica de sentadilla.');
E('peso_muerto_rumano', 'Peso muerto rumano', { niv: 2, met: 5.5, eq: ['mancuernas'], r: [8, 10, 12], kg: 0.2, m: { isquios: 1, gluteos: 1, lumbar: 0.6, antebrazo: 0.3, trapecio: 0.3 } },
  ['De pie, con las mancuernas delante de los muslos.', 'Lleva la cadera atrás con las rodillas apenas flexionadas.', 'Baja las pesas pegadas a las piernas hasta media espinilla.', 'Sube empujando la cadera hacia delante.'],
  ['Redondear la espalda.', 'Convertirlo en una sentadilla.', 'Alejar las pesas del cuerpo.'], 'Inhala al bajar, exhala al subir.', 'Baja solo hasta notar el estiramiento en los isquios.');
E('zancada_mancuernas', 'Zancada con mancuernas', { niv: 2, met: 6, eq: ['mancuernas'], r: [8, 10, 12], u: 1, kg: 0.12, m: { cuadriceps: 1, gluteos: 1, isquios: 0.6, antebrazo: 0.3 } },
  ['De pie, con una mancuerna en cada mano.', 'Da un paso largo al frente.', 'Baja hasta que ambas rodillas queden a unos 90°.', 'Empuja con el pie delantero y vuelve. Alterna.'],
  ['Dejar que la rodilla caiga hacia dentro.', 'Dar un paso corto.'], 'Inhala al bajar, exhala al volver.', 'Domina primero la versión sin peso.');
E('pullover', 'Pullover con mancuerna', { niv: 2, met: 4, eq: ['mancuernas', 'banco'], r: [10, 12, 15], kg: 0.15, m: { dorsal: 1, pecho: 1, triceps: 0.6, oblicuos: 0.3 } },
  ['Túmbate en el banco y sujeta una mancuerna con ambas manos sobre el pecho.', 'Lleva la mancuerna hacia atrás con los codos algo doblados.', 'Baja hasta notar el estiramiento en los costados.', 'Vuelve en arco hasta la vertical.'],
  ['Arquear la espalda.', 'Doblar mucho los codos.'], 'Inhala al bajar, exhala al volver.', 'Comprueba que los discos estén bien asegurados.');
E('encogimientos', 'Encogimientos de hombros', { met: 3.5, eq: ['mancuernas'], r: [10, 12, 15], kg: 0.22, m: { trapecio: 1, antebrazo: 0.6 } },
  ['De pie, con las mancuernas a los lados.', 'Sube los hombros hacia las orejas en línea recta.', 'Aprieta arriba un segundo.', 'Baja despacio.'],
  ['Girar los hombros en círculo.', 'Doblar los codos.'], 'Exhala al subir, inhala al bajar.', 'Mantén la barbilla neutra.');

/* ---------- pesa rusa y barra ---------- */
E('swing', 'Swing con pesa rusa', { t: 'cardio', niv: 2, met: 9, s: 1, eq: ['pesa_rusa'], r: [20, 30, 40], kg: 0.2, m: { gluteos: 1, isquios: 1, lumbar: 0.6, abdomen: 0.6, delt_ant: 0.3, antebrazo: 0.6 } },
  ['Sujeta la pesa con ambas manos y lleva la cadera atrás.', 'Pasa la pesa entre los muslos con la espalda recta.', 'Extiende la cadera con fuerza: la pesa sube hasta el pecho.', 'Déjala caer guiándola y repite.'],
  ['Levantar la pesa con los brazos.', 'Hacer una sentadilla en vez de una bisagra de cadera.'], 'Exhala fuerte al extender la cadera.', 'Los brazos son cuerdas: la potencia sale de la cadera.');
E('press_banca', 'Press de banca', { niv: 2, met: 5, eq: ['barra', 'banco'], r: [6, 8, 10], kg: 0.55, m: { pecho: 1, triceps: 0.6, delt_ant: 0.6 } },
  ['Túmbate con los ojos bajo la barra, los pies firmes y las escápulas juntas.', 'Agarra la barra algo más abierto que los hombros y sácala del soporte.', 'Baja controlando hasta tocar la parte media del pecho.', 'Empuja en diagonal hasta quedar sobre los hombros.'],
  ['Rebotar la barra en el pecho.', 'Levantar los glúteos.', 'Doblar las muñecas hacia atrás.'], 'Inhala al bajar, exhala al pasar el punto difícil.', 'Entrena con seguros o con un compañero si vas pesado.');
E('sentadilla_barra', 'Sentadilla con barra', { niv: 2, met: 6, eq: ['barra'], r: [6, 8, 10], kg: 0.65, m: { cuadriceps: 1, gluteos: 1, lumbar: 0.6, isquios: 0.6, aductores: 0.6, abdomen: 0.3 } },
  ['Apoya la barra en la parte alta de la espalda, no en el cuello.', 'Toma aire, aprieta el abdomen y separa los pies a la anchura de los hombros.', 'Baja llevando la cadera atrás y las rodillas hacia fuera.', 'Sube empujando el suelo con todo el pie.'],
  ['Inclinar demasiado el torso.', 'Juntar las rodillas.', 'Levantar los talones.'], 'Toma aire arriba, baja y exhala al subir.', 'Usa un soporte con barras de seguridad.');
E('peso_muerto', 'Peso muerto', { niv: 3, met: 6, eq: ['barra'], r: [5, 6, 8], kg: 0.8, m: { gluteos: 1, isquios: 1, lumbar: 1, cuadriceps: 0.6, trapecio: 0.6, dorsal: 0.6, antebrazo: 0.6 } },
  ['Coloca la barra sobre el centro del pie, con los pies a la anchura de la cadera.', 'Baja la cadera, agarra la barra y pon la espalda recta.', 'Empuja el suelo manteniendo la barra pegada a las piernas.', 'Termina de pie, apretando glúteos, y baja llevando la cadera atrás.'],
  ['Redondear la espalda.', 'Tirar con los brazos.', 'Echar el tronco hacia atrás arriba.'], 'Toma aire abajo, exhala arriba.', 'Empieza ligero: aquí la técnica va siempre primero.');
E('remo_barra', 'Remo con barra', { niv: 2, met: 5.5, eq: ['barra'], r: [6, 8, 10], kg: 0.45, m: { dorsal: 1, espalda_alta: 1, biceps: 0.6, trapecio: 0.6, lumbar: 0.6, delt_post: 0.6 } },
  ['Inclina el torso con la espalda recta y las rodillas flexionadas.', 'Agarra la barra algo más abierto que los hombros.', 'Tira hacia el ombligo juntando las escápulas.', 'Baja despacio hasta estirar los brazos.'],
  ['Subir el torso en cada repetición.', 'Redondear la zona lumbar.'], 'Exhala al tirar, inhala al bajar.', 'Si no puedes parar un segundo arriba, baja el peso.');
E('press_militar', 'Press militar', { niv: 2, met: 5, eq: ['barra'], r: [6, 8, 10], kg: 0.35, m: { delt_ant: 1, delt_lat: 0.6, triceps: 0.6, trapecio: 0.6, abdomen: 0.3 } },
  ['De pie, apoya la barra en la parte alta del pecho.', 'Aprieta glúteos y abdomen.', 'Empuja en vertical apartando un poco la cabeza.', 'Termina con la barra sobre el centro del pie y baja con control.'],
  ['Arquear la espalda.', 'Empujar la barra hacia delante.'], 'Toma aire abajo, exhala al empujar.', 'La barra vacía pesa 20 kg: es un buen punto de partida.');
E('hip_thrust', 'Empuje de cadera', { niv: 2, met: 5, eq: ['barra', 'banco'], r: [8, 10, 12], kg: 0.7, m: { gluteos: 1, isquios: 0.6, cuadriceps: 0.3, aductores: 0.3 } },
  ['Apoya la parte alta de la espalda en el banco y la barra sobre la cadera, con una toalla.', 'Coloca los pies de modo que, arriba, las rodillas queden a 90°.', 'Empuja con los talones y sube la cadera hasta alinearla con el torso.', 'Aprieta un segundo y baja.'],
  ['Arquear la espalda en lugar de extender la cadera.', 'Mirar al techo todo el tiempo.'], 'Exhala al subir, inhala al bajar.', 'Mantén la barbilla recogida y las costillas abajo.');
E('curl_barra', 'Curl con barra', { met: 4, eq: ['barra'], r: [8, 10, 12], kg: 0.25, m: { biceps: 1, antebrazo: 0.6 } },
  ['De pie, agarra la barra con las palmas al frente a la anchura de los hombros.', 'Dobla los codos sin moverlos del costado.', 'Sube hasta el pecho y aprieta.', 'Baja en tres segundos.'],
  ['Echar la espalda atrás.', 'Soltar la bajada.'], 'Exhala al subir, inhala al bajar.', 'Apóyate en una pared para evitar el balanceo.');

/* ---------- barra fija ---------- */
E('dominadas', 'Dominadas', { niv: 3, met: 8, eq: ['barra_fija'], r: [4, 7, 10], m: { dorsal: 1, espalda_alta: 1, biceps: 0.6, trapecio: 0.6, antebrazo: 0.6, abdomen: 0.3 } },
  ['Cuélgate con las palmas al frente, algo más abierto que los hombros.', 'Baja los hombros antes de tirar.', 'Sube llevando los codos hacia las costillas hasta pasar la barbilla.', 'Baja hasta estirar los brazos con control.'],
  ['Balancear las piernas.', 'Hacer medio recorrido.'], 'Exhala al subir, inhala al bajar.', '¿Aún no sale? Sube con un salto y baja en cinco segundos.');
E('dominadas_supinas', 'Dominadas supinas', { niv: 3, met: 8, eq: ['barra_fija'], r: [4, 7, 10], m: { dorsal: 1, biceps: 1, espalda_alta: 0.6, antebrazo: 0.6, abdomen: 0.3 } },
  ['Cuélgate con las palmas hacia ti, a la anchura de los hombros.', 'Activa la espalda bajando los hombros.', 'Sube hasta pasar la barbilla sobre la barra.', 'Baja lento hasta estirar los brazos.'],
  ['Encoger los hombros.', 'Dejarte caer.'], 'Exhala al subir, inhala al bajar.', 'Suele ser más fácil que la prona: buena para empezar.');
E('rodillas_colgado', 'Elevación de rodillas colgado', { niv: 2, met: 5, eq: ['barra_fija'], r: [6, 10, 15], m: { abdomen: 1, oblicuos: 0.6, antebrazo: 0.6, dorsal: 0.3 } },
  ['Cuélgate de la barra con los brazos estirados.', 'Sube las rodillas hacia el pecho.', 'Al final, enrolla un poco la pelvis.', 'Baja despacio sin balancearte.'],
  ['Usar impulso.', 'Subir solo los muslos sin mover la pelvis.'], 'Exhala al subir, inhala al bajar.', 'Con las piernas estiradas es mucho más difícil.');

/* ---------- polea ---------- */
E('jalon_pecho', 'Jalón al pecho', { met: 4.5, eq: ['polea'], r: [8, 10, 12], kg: 0.5, m: { dorsal: 1, espalda_alta: 0.6, biceps: 0.6, antebrazo: 0.3 } },
  ['Siéntate y agarra la barra algo más abierto que los hombros.', 'Inclina apenas el torso atrás y saca pecho.', 'Lleva la barra a la parte alta del pecho bajando los codos.', 'Vuelve despacio hasta estirar los brazos.'],
  ['Llevar la barra detrás de la nuca.', 'Balancearte para tirar.'], 'Exhala al tirar, inhala al volver.', 'Piensa en guardar los codos en los bolsillos.');
E('remo_polea', 'Remo sentado en polea', { met: 4.5, eq: ['polea'], r: [8, 10, 12], kg: 0.5, m: { dorsal: 1, espalda_alta: 1, biceps: 0.6, trapecio: 0.6, delt_post: 0.3 } },
  ['Siéntate con las rodillas algo flexionadas y la espalda recta.', 'Agarra la barra con los brazos estirados.', 'Tira hacia el abdomen juntando las escápulas.', 'Vuelve despacio dejando que la espalda se estire.'],
  ['Balancear el tronco.', 'Encoger los hombros.'], 'Exhala al tirar, inhala al volver.', 'Pausa un segundo con el pecho alto.');
E('triceps_polea', 'Extensión de tríceps en polea', { met: 3.5, eq: ['polea'], r: [10, 12, 15], kg: 0.25, m: { triceps: 1, antebrazo: 0.3 } },
  ['De pie frente a la polea alta, pega los codos al cuerpo.', 'Empuja la barra hacia abajo hasta estirar los brazos.', 'Aprieta un segundo.', 'Sube despacio hasta que los antebrazos pasen la horizontal.'],
  ['Separar los codos.', 'Empujar con el peso del cuerpo.'], 'Exhala al empujar, inhala al subir.', 'Solo se mueven los antebrazos.');
E('face_pull', 'Tirón a la cara', { met: 3.5, eq: ['polea|banda'], r: [12, 15, 18], kg: 0.18, m: { delt_post: 1, espalda_alta: 1, trapecio: 0.6 } },
  ['Coloca la polea a la altura de la cara y agarra la cuerda.', 'Da un paso atrás con los brazos estirados.', 'Tira hacia la frente separando las manos y con los codos altos.', 'Vuelve despacio.'],
  ['Bajar los codos.', 'Usar demasiado peso.'], 'Exhala al tirar, inhala al volver.', 'Cuida tus hombros: inclúyelo cada semana.');

/* ---------- banda elástica ---------- */
E('remo_banda', 'Remo sentado con banda', { met: 3.5, eq: ['banda'], r: [12, 15, 20], m: { dorsal: 1, espalda_alta: 1, biceps: 0.6, delt_post: 0.3 } },
  ['Siéntate con las piernas estiradas y pasa la banda por la planta de los pies.', 'Mantén la espalda erguida.', 'Tira de los extremos hacia la cintura.', 'Vuelve despacio sin perder la tensión.'],
  ['Redondear la espalda.', 'Soltar la banda de golpe.'], 'Exhala al tirar, inhala al volver.', 'Acorta la banda para aumentar la resistencia.');
E('curl_banda', 'Curl de bíceps con banda', { met: 3.5, eq: ['banda'], r: [12, 15, 20], m: { biceps: 1, antebrazo: 0.6 } },
  ['Pisa la banda con ambos pies y sujeta los extremos.', 'Pega los codos al cuerpo.', 'Sube las manos hasta los hombros.', 'Baja resistiendo la tensión.'],
  ['Mover los codos.', 'Dejar que la banda tire de ti.'], 'Exhala al subir, inhala al bajar.', 'Separa más los pies para añadir resistencia.');
E('apertura_banda', 'Aperturas con banda', { met: 3, eq: ['banda'], r: [12, 15, 20], m: { delt_post: 1, espalda_alta: 1, trapecio: 0.6 } },
  ['Sujeta la banda al frente a la altura de los hombros.', 'Abre los brazos en cruz juntando las escápulas.', 'Aguanta un segundo.', 'Vuelve despacio.'],
  ['Encoger los hombros.', 'Arquear la espalda.'], 'Exhala al abrir, inhala al cerrar.', 'Ideal si pasas muchas horas sentado.');
E('press_banda', 'Press de hombros con banda', { met: 3.5, eq: ['banda'], r: [10, 14, 18], m: { delt_ant: 1, delt_lat: 0.6, triceps: 0.6 } },
  ['Pisa la banda y lleva los extremos a la altura de los hombros.', 'Aprieta el abdomen.', 'Empuja hacia arriba hasta estirar los brazos.', 'Baja resistiendo la tensión.'],
  ['Arquear la espalda baja.', 'Adelantar la cabeza.'], 'Exhala al empujar, inhala al bajar.', 'Pisa con un solo pie para que resulte más fácil.');

/* ---------- movilidad y estiramientos ---------- */
const mov = (o) => ({ t: 'movilidad', met: 2.5, s: 1, r: [30, 30, 40], ...o });
E('gato_vaca', 'Gato y vaca', mov({ m: { lumbar: 1, espalda_alta: 0.6, abdomen: 0.6 } }),
  ['Colócate en cuatro apoyos.', 'Inhala, baja el abdomen y mira al frente.', 'Exhala, redondea la espalda y lleva la barbilla al pecho.', 'Enlaza ambas posturas despacio.'], ['Mover solo el cuello.', 'Ir demasiado rápido.'], 'Inhala en la vaca, exhala en el gato.', 'Perfecto al despertar o después de estar sentado.');
E('postura_nino', 'Postura del niño', mov({ met: 2, m: { lumbar: 1, dorsal: 1, gluteos: 0.6 } }),
  ['Arrodíllate y siéntate sobre los talones.', 'Inclínate con los brazos estirados al frente.', 'Apoya la frente en el suelo.', 'Respira profundo y relaja la espalda.'], ['Forzar la cadera hacia los talones.'], 'Respiraciones largas hacia la espalda.', 'Separa las rodillas si te resulta más cómodo.');
E('cobra', 'Cobra', mov({ met: 2, m: { abdomen: 1, lumbar: 0.6, pecho: 0.6 } }),
  ['Túmbate boca abajo con las manos junto al pecho.', 'Eleva el pecho empujando con suavidad.', 'Mantén la cadera en el suelo y los hombros lejos de las orejas.', 'Baja despacio y repite.'], ['Empujar solo con los brazos hasta forzar la zona lumbar.'], 'Inhala al subir, exhala al bajar.', 'Sube solo hasta donde estés cómodo.');
E('estir_isquios', 'Estiramiento de isquiotibiales', mov({ met: 2, m: { isquios: 1, gemelos: 0.6, lumbar: 0.3 } }),
  ['Siéntate con las piernas estiradas.', 'Alarga la espalda y lleva el torso hacia delante desde la cadera.', 'Alcanza las espinillas o los pies.', 'Aguanta sin rebotar.'], ['Redondear la espalda para llegar más lejos.', 'Hacer rebotes.'], 'Exhala y avanza un poco más.', 'Dobla un poco las rodillas si tira demasiado.');
E('estir_cuadriceps', 'Estiramiento de cuádriceps', mov({ met: 2, m: { cuadriceps: 1, tibial: 0.3 } }),
  ['De pie, dobla una rodilla y sujeta el empeine.', 'Junta las rodillas y mete la pelvis.', 'Acerca el talón al glúteo con suavidad.', 'Aguanta y cambia de pierna.'], ['Arquear la espalda.', 'Separar la rodilla hacia fuera.'], 'Respira lento.', 'Apóyate en una pared si pierdes el equilibrio.');
E('estir_flexor', 'Estiramiento de flexor de cadera', mov({ met: 2, m: { cuadriceps: 1, gluteos: 0.6, aductores: 0.3 } }),
  ['Apoya una rodilla en el suelo y adelanta el otro pie.', 'Mete la pelvis apretando el glúteo.', 'Lleva la cadera hacia delante despacio.', 'Aguanta y cambia de lado.'], ['Arquear la zona lumbar.'], 'Exhala al avanzar.', 'Imprescindible si trabajas sentado.');
E('circulos_brazos', 'Círculos de brazos', mov({ met: 3, m: { delt_lat: 1, delt_ant: 0.6, delt_post: 0.6, trapecio: 0.3 } }),
  ['De pie, abre los brazos en cruz.', 'Dibuja círculos pequeños hacia delante.', 'Amplíalos poco a poco.', 'Cambia el sentido a la mitad.'], ['Encoger los hombros.'], 'Respira con normalidad.', 'Prepara los hombros antes de empujar o levantar.');
E('perro_boca_abajo', 'Perro boca abajo', mov({ met: 2.5, m: { isquios: 1, gemelos: 1, dorsal: 0.6, delt_ant: 0.3 } }),
  ['Desde cuatro apoyos, eleva la cadera hacia el techo.', 'Estira los brazos y alarga la espalda.', 'Lleva los talones hacia el suelo.', 'Relaja el cuello y respira.'], ['Redondear la espalda por estirar las piernas.'], 'Respiraciones largas.', 'Dobla las rodillas y prioriza la espalda recta.');
E('estir_pecho', 'Estiramiento de pecho', mov({ met: 2, m: { pecho: 1, delt_ant: 1, biceps: 0.6 } }),
  ['De pie, entrelaza las manos detrás de la espalda.', 'Estira los brazos y junta las escápulas.', 'Eleva un poco las manos y abre el pecho.', 'Aguanta sin arquear la espalda.'], ['Adelantar la cabeza.', 'Forzar los hombros.'], 'Inhala abriendo el pecho.', 'Usa una toalla si no llegas a juntar las manos.');
E('rotacion_torso', 'Rotación de torso', mov({ met: 3, m: { oblicuos: 1, lumbar: 0.6, espalda_alta: 0.3 } }),
  ['De pie, con los codos a la altura del pecho.', 'Gira el torso hacia un lado con suavidad.', 'Vuelve al centro y gira al otro lado.', 'Mantén los pies firmes.'], ['Girar con tirones.'], 'Exhala en cada giro.', 'Aumenta el recorrido poco a poco.');
E('mariposa', 'Estiramiento mariposa', mov({ met: 2, m: { aductores: 1, gluteos: 0.3, lumbar: 0.3 } }),
  ['Siéntate y junta las plantas de los pies.', 'Acerca los talones a la cadera.', 'Alarga la espalda y deja caer las rodillas.', 'Inclínate un poco hacia delante y respira.'], ['Rebotar con las rodillas.', 'Hundir la espalda.'], 'Exhala y suelta tensión.', 'Siéntate sobre un cojín si te cuesta mantener la espalda recta.');
E('estir_triceps', 'Estiramiento de tríceps', mov({ met: 2, m: { triceps: 1, dorsal: 0.6 } }),
  ['Lleva un brazo por encima de la cabeza y dobla el codo.', 'Sujeta el codo con la otra mano.', 'Tira con suavidad hacia el centro.', 'Aguanta y cambia de brazo.'], ['Bajar la cabeza.'], 'Respira lento.', 'Mantén las costillas abajo.');
E('flexion_tronco', 'Flexión de tronco de pie', mov({ met: 2, m: { isquios: 1, lumbar: 0.6, gemelos: 0.6 } }),
  ['De pie, afloja un poco las rodillas.', 'Baja vértebra a vértebra hacia el suelo.', 'Deja colgar cabeza y brazos.', 'Sube despacio.'], ['Bloquear las rodillas.', 'Subir de golpe.'], 'Exhala al bajar, inhala al subir.', 'No hace falta tocar el suelo.');

export const EJ = L;
export const POR_ID = Object.fromEntries(L.map((e) => [e.id, e]));

export const AREAS = {
  completo: { n: 'Cuerpo completo', m: null }, pecho: { n: 'Pecho', m: ['pecho'] }, abdomen: { n: 'Abdomen', m: ['abdomen', 'oblicuos'] }, espalda: { n: 'Espalda', m: ['dorsal', 'espalda_alta', 'trapecio'] },
  hombros: { n: 'Hombros', m: ['delt_ant', 'delt_lat', 'delt_post'] }, biceps: { n: 'Bíceps', m: ['biceps'] }, triceps: { n: 'Tríceps', m: ['triceps'] }, lumbar: { n: 'Espalda baja', m: ['lumbar'] },
  gluteos: { n: 'Glúteos', m: ['gluteos', 'abductores'] }, cuadriceps: { n: 'Cuádriceps', m: ['cuadriceps'] }, isquios: { n: 'Isquiotibiales', m: ['isquios'] }, aductores: { n: 'Aductores', m: ['aductores'] }, gemelos: { n: 'Gemelos', m: ['gemelos'] },
};
/** ¿se puede hacer con este equipo? 'a|b' = cualquiera de los dos */
export const posible = (e, tengo) => e.eq.every((q) => q.split('|').some((x) => tengo.includes(x)));
