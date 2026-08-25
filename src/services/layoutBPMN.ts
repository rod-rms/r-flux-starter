// Constantes de geometria compartilhadas entre o motor de IA (que define a
// posição inicial dos elementos) e o canvas do editor (que desenha as raias).
// Mantê-las num único lugar evita que os dois fiquem depois desalinhados.

export const ALTURA_RAIA = 160
export const TOPO_CABECALHO = 46

export function yCentroRaia(indice: number): number {
  return TOPO_CABECALHO + indice * ALTURA_RAIA + ALTURA_RAIA / 2
}
