// Programas listos: varios días por semana, con ejercicios, series, repeticiones y descanso (segundos).
import { POR_ID, posible } from './ejercicios.js';
const P = (id, n, d, niv, img, dias) => ({ id, n, d, niv, img, dias: dias.map(([t, l]) => ({ n: t, l: l.split(', ').map((x) => { const [e, sr, desc] = x.split(' '), [s, v] = sr.replace('+', '').split('x').map(Number); return { id: e, series: s, v, desc: +desc, ...(sr.endsWith('+') ? { sup: 1 } : {}) }; }) })) });
/** «4x8+» une el ejercicio con el siguiente en una superserie */
export const PROGRAMAS = [
  P('inicio_casa', 'Primeros pasos en casa', 'Aprende los movimientos básicos sin equipo ni saltos', 0, 'sentadilla', [
    ['Día 1', 'marcha 2x60 30, sentadilla 3x10 60, flexiones_rodillas 3x8 60, puente_gluteos 3x12 45, plancha 3x20 45'],
    ['Día 2', 'marcha 2x60 30, zancada_atras 3x8 60, superman 3x10 45, elevacion_talones 3x15 45, bicho_muerto 3x8 45'],
    ['Día 3', 'sentadilla_sumo 3x12 60, flexiones_rodillas 3x10 60, perro_pajaro 3x8 45, puente_rana 3x15 45, plancha_lateral 2x15 45']]),
  P('inicio_gim', 'Primer mes de gimnasio', 'Máquinas guiadas para ganar base con seguridad', 0, 'press_pecho_maquina', [
    ['Cuerpo completo A', 'prensa_piernas 3x12 90, press_pecho_maquina 3x12 90, remo_maquina 3x12 90, curl_femoral 3x12 60, press_hombro_maquina 2x12 60, plancha 3x25 45'],
    ['Cuerpo completo B', 'sentadilla_goblet 3x12 90, jalon_pecho 3x12 90, contractora 3x12 60, extension_cuadriceps 3x12 60, triceps_polea 2x12 45, curl_polea 2x12 45'],
    ['Cuerpo completo C', 'sentadilla_hack 3x10 90, remo_polea 3x12 90, press_pecho_maquina 3x10 90, abduccion_maquina 3x15 45, gemelo_sentado 3x15 45, press_pallof 2x10 45']]),
  P('fuerza_5x5', 'Fuerza 5 × 5', 'Tres días de básicos con barra: pocos ejercicios y mucho peso', 1, 'sentadilla_barra', [
    ['Día A', 'sentadilla_barra 5x5 180, press_banca 5x5 150, remo_barra 5x5 150, plancha 3x40 60'],
    ['Día B', 'sentadilla_barra 5x5 180, press_militar 5x5 150, peso_muerto 2x5 180, rodillas_colgado 3x10 60'],
    ['Día C', 'sentadilla_frontal 4x5 180, press_cerrado 4x6 120, dominadas 4x6 120, hiperextension 3x12 60']]),
  P('ppl', 'Empuje, tirón y pierna', 'El reparto clásico para ganar músculo en el gimnasio', 1, 'press_banca', [
    ['Empuje', 'press_banca 4x8 120, press_inclinado 3x10 90, press_hombro 3x10 90, elevacion_lateral 4x12 45, cruce_poleas 3x12 45, triceps_nuca_polea 3x12 45'],
    ['Tirón', 'remo_barra 4x8 120, jalon_pecho 4x10 90, remo_maquina 3x10 90, face_pull 3x15 45, curl_scott 3x10 60, curl_martillo 3x12 45'],
    ['Pierna', 'sentadilla_barra 4x8 150, rumano_barra 3x10 120, prensa_piernas 3x12 90, curl_femoral 3x12 60, gemelo_sentado 4x15 45, piernas_colgado 3x10 60']]),
  P('torso_pierna', 'Torso y pierna', 'Cuatro días: cada músculo, dos veces por semana', 1, 'remo_barra', [
    ['Torso, fuerza', 'press_banca 4x6 150, remo_barra 4x6 150, press_militar 3x8 120, jalon_supino 3x8 90, triceps_polea 3x10+ 45, curl_barra 3x10 60'],
    ['Pierna, fuerza', 'sentadilla_barra 4x6 180, rumano_barra 4x8 120, zancada_mancuernas 3x10 90, elevacion_talones 4x15 45, plancha 3x45 45'],
    ['Torso, volumen', 'press_inclinado 4x10 90, remo_polea 4x10 90, contractora 3x12 60, brazos_rectos 3x12 60, elevacion_lateral 4x15+ 45, pajaros 4x15 60'],
    ['Pierna, volumen', 'sentadilla_hack 4x10 120, hip_thrust 4x10 90, extension_cuadriceps 3x15 60, curl_femoral 3x12 60, gemelo_sentado 4x15 45, crunch_inverso 3x15 45']]),
  P('gluteos', 'Glúteos y piernas', 'Tres días para dar forma y fuerza al tren inferior', 1, 'hip_thrust', [
    ['Fuerza', 'hip_thrust 4x8 120, bulgara_mancuernas 3x8 90, rumano_barra 3x10 90, abduccion_maquina 3x15 45, puente_rana 2x20 45'],
    ['Aislamiento', 'peso_muerto_sumo 4x6 150, zancada_cruzada 3x12 60, patada_tobillera 3x15+ 30, abduccion_pie 3x15 60, hiperextension 3x12 60'],
    ['Volumen', 'sentadilla_sumo_mancuerna 4x12 90, subida_mancuernas 3x10 75, curl_femoral 3x12 60, paso_lateral 3x12+ 30, puente_minibanda 3x20 60']]),
  P('gluteos_casa', 'Glúteos en casa', 'Solo tu cuerpo y una minibanda opcional', 0, 'puente_gluteos', [
    ['Día 1', 'puente_gluteos 4x15 45, zancada_atras 3x12 60, hidrante 3x15+ 20, patada_gluteo 3x15 45, sentadilla_pared 3x30 45'],
    ['Día 2', 'puente_una_pierna 3x10 45, sentadilla_sumo 4x15 60, zancada_cruzada 3x12 60, puente_rana 3x20 45, peso_muerto_1p 3x10 45'],
    ['Día 3', 'zancada_lateral 3x12 60, puente_gluteos 3x20+ 20, puente_rana 3x20 60, hidrante 3x15 30, buenos_dias 3x15 45']]),
  P('mancuernas', 'Solo mancuernas', 'Un par de mancuernas y el suelo bastan', 1, 'press_arnold', [
    ['Torso', 'press_suelo 4x10 90, remo_inclinado 4x10 90, press_arnold 3x10 75, curl_biceps 3x12+ 30, extension_triceps 3x12 60, remo_renegado 2x8 60'],
    ['Pierna', 'sentadilla_goblet 4x12 90, peso_muerto_rumano 4x10 90, zancada_lateral_mancuerna 3x10 60, talones_mancuernas 3x20 45, giro_ruso 3x16 45'],
    ['Completo', 'thruster 4x10 90, remo_menton 3x12 60, peso_muerto_1p_mancuernas 3x8 60, elevacion_lateral 3x12 45, paseo_granjero 3x40 60']]),
  P('calistenia', 'Calistenia', 'Domina tu propio peso en barra y paralelas', 1, 'dominadas', [
    ['Tirón', 'colgarse 3x30 45, dominadas 4x6 120, dominadas_supinas 3x6 120, remo_anillas 3x10 75, piernas_colgado 3x8 60'],
    ['Empuje', 'fondos_paralelas 4x8 120, flexiones 4x12 75, flexiones_pica 3x8 75, flexiones_diamante 3x8 60, hueco 3x25 45'],
    ['Pierna y centro', 'bulgara 4x10 75, sentadilla_salto 3x20 60, peso_muerto_1p 3x10 60, elevacion_talones 4x20 45, v_ups 3x10 60']]),
  P('bandas', 'Bandas de viaje', 'Cuerpo completo con una banda en la maleta', 0, 'sentadilla_banda', [
    ['Día 1', 'sentadilla_banda 3x15 60, press_pecho_banda 3x15 60, remo_banda 3x15 60, press_pallof 3x10 45, curl_banda 2x15 45'],
    ['Día 2', 'peso_muerto_banda 3x15 60, press_banda 3x12 60, face_pull 3x15 45, triceps_nuca_polea 3x15 45, apertura_banda 2x15 45']]),
  P('quema', 'Quema en 20 minutos', 'Intervalos sin equipo para mejorar el corazón', 1, 'burpees', [
    ['Intervalos 1', 'saltos_tijera 4x30+ 10, escaladores 4x30+ 10, sentadilla_salto 4x20 60, rodillas_altas 3x30+ 10, plancha_salto 3x30 60'],
    ['Intervalos 2', 'burpees 4x20+ 10, patinador 4x30 60, boxeo 4x40+ 10, zancada_salto 4x8 60, escaladores 3x30 45']]),
  P('suave', 'Cardio suave sin saltos', 'De pie y sin impacto, para rodillas sensibles', 0, 'marcha', [
    ['Día 1', 'marcha 4x60+ 10, boxeo 4x40 45, sentadilla 3x10+ 15, zancada_lateral 3x8 45, marcha 3x60 30'],
    ['Día 2', 'marcha 3x60+ 10, talones_gluteo 3x30 45, buenos_dias 3x15+ 15, boxeo 3x45 45, toque_talones 3x12 30']]),
  P('abdomen', 'Abdomen completo', 'Recto, oblicuos y zona profunda, dos días', 1, 'plancha', [
    ['Estabilidad', 'plancha 3x40 30, press_pallof 3x10 30, bicho_muerto 3x10 30, plancha_oso 3x25 30, plancha_lateral 3x25 30'],
    ['Dinámico', 'crunch_inverso 3x15+ 10, toque_talones 3x15 40, elevacion_piernas 3x12+ 10, bicicleta 3x30 40, toque_hombros 3x12 30']]),
  P('espalda_sana', 'Espalda sana', 'Fortalece y mueve la espalda si pasas horas sentado', 0, 'perro_pajaro', [
    ['Día 1', 'gato_vaca 2x40 10, perro_pajaro 3x8 30, puente_gluteos 3x12 30, superman 3x10 30, estir_flexor 2x30 10, torsion_tumbado 2x30 10'],
    ['Día 2', 'rotacion_torso 2x30 10, bicho_muerto 3x8 30, plancha_lateral 3x15 30, buenos_dias 3x12 30, estir_gluteo 2x30 10, postura_nino 2x40 10']]),
  P('flexibilidad', 'Flexibilidad total', 'Estiramientos lentos de pies a cabeza', 0, 'flexion_tronco', [
    ['Cadera y piernas', 'sentadilla_profunda 2x40 10, estir_flexor 2x40 10, estir_isquios 2x40 10, mariposa 2x45 10, estir_cuadriceps 2x30 10, estir_gluteo 2x40 10, estir_gemelo 2x30 10'],
    ['Espalda y hombros', 'gato_vaca 2x40 10, estir_cuello 2x20 10, estir_hombro 2x30 10, estir_pecho 2x30 10, estir_triceps 2x30 10, perro_boca_abajo 2x40 10, torsion_tumbado 2x40 10']]),
  P('funcional', 'Fuerza funcional', 'Saco, pesa rusa y cuerdas para moverte mejor', 2, 'cargada_saco', [
    ['Potencia', 'cargada_saco 5x6 90, swing 4x30 60, balon_slam 4x12 60, ondas_cuerdas 5x25 45, paseo_granjero 3x45 60'],
    ['Resistencia', 'sentadilla_saco 4x12 75, press_landmine 4x10 75, remo_landmine 4x10 75, subir_escaleras 3x90 60, golpes_cuerdas 4x15 60']]),
];
export const todoPosible = (p, eq) => p.dias.every((d) => d.l.every((x) => posible(POR_ID[x.id], eq)));
const CAL = [['circulos_brazos', 30], ['rotacion_torso', 30], ['gato_vaca', 30]], ENF = [['postura_nino', 30], ['estir_isquios', 30]];
export function sesionDe(p, i) {
  const d = p.dias[i], suave = d.l.every((x) => POR_ID[x.id].t === 'movilidad'), f = (l, fase) => (suave || p.id === 'espalda_sana' ? [] : l.map(([id, v]) => ({ id, series: 1, v, desc: 5, fase })));
  return { n: `${p.n} · ${d.n}`, tipo: suave ? 'movilidad' : d.l.filter((x) => POR_ID[x.id].t === 'cardio').length > d.l.length / 2 ? 'cardio' : 'fuerza', b: [...f(CAL, 'cal'), ...d.l.map((x) => ({ ...x, fase: 'main' })), ...f(ENF, 'enf')] };
}
