type NavigatorInfo = {
  hardwareConcurrency?: number
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

/**
 * Aparelho fraco ou em modo economia: sem WebGL, só o fundo estático.
 * deviceMemory e saveData não existem em todos os navegadores, por isso o fallback.
 * O Chrome arredonda deviceMemory para baixo (8 GB reais costumam virar 4), então o corte é 2 GB.
 */
export function isLowEndDevice(nav: NavigatorInfo = navigator) {
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData === true
}
