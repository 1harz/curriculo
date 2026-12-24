const WINDOW = 45;
const SLOW = 21; // ms por quadro: abaixo de ~48 quadros por segundo

/**
 * Qualidade automática: mede os quadros e desce um nível quando o aparelho não acompanha.
 * Se nem no nível mais leve melhora (celular em economia de energia trava em 30 quadros),
 * volta para o nível em que estava, porque a resolução não era o problema.
 */
export function createGovernor(max, apply) {
  let level = 0;
  let sum = 0;
  let n = 0;
  let first = 0;
  let from = 0;
  let locked = false;
  const set = (v) => {
    level = v;
    sum = n = 0;
    apply(v);
  };
  return {
    set,
    lock() {
      locked = true;
    },
    sample(ms) {
      if (locked || document.hidden || ms <= 0 || ms > 250) return;
      sum += ms;
      if (++n < WINDOW) return;
      const avg = sum / n;
      sum = n = 0;
      if (avg <= SLOW) return;
      if (!first) {
        first = avg;
        from = level;
      }
      if (level < max) set(level + 1);
      else {
        locked = true;
        if (avg > first * 0.93) set(from);
      }
    },
  };
}

/**
 * Teste rápido durante o carregamento: desenha algumas vezes o quadro mais pesado, espera a placa
 * de vídeo terminar de verdade e desce a qualidade até caber no tempo de um quadro.
 */
export async function calibrate({ governor, max, budget, gl, draw, pause }) {
  const px = new Uint8Array(4);
  const cost = () => {
    const start = performance.now();
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return performance.now() - start;
  };
  for (let level = 0; ; level++) {
    cost();
    const runs = [];
    for (let i = 0; i < 3; i++) {
      await pause();
      runs.push(cost());
    }
    if (level === max || runs.sort((a, b) => a - b)[1] < budget) return;
    governor.set(level + 1);
  }
}
