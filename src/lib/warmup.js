/**
 * Carregamento como o de um jogo: cada parte pesada (cena 3D, fotos, tinta) entra numa fila
 * e é montada em pedaços curtos enquanto a tela de carregamento mostra o progresso real.
 */
const CANCELLED = Symbol('cancelado');
const SLICE = 10; // ms de trabalho seguido antes de devolver a tela ao navegador
const tasks = [];
let running = false;

const breathe = () =>
  new Promise((resolve) => {
    // Em aba escondida não há quadros: o temporizador garante que a fila continue
    const timer = setTimeout(resolve, 80);
    requestAnimationFrame(() => {
      clearTimeout(timer);
      setTimeout(resolve, 0);
    });
  });

async function pump() {
  if (running) return;
  running = true;
  // Espera todos os componentes da página entrarem na fila
  await breathe();
  for (let task = tasks.find((t) => !t.done); task; task = tasks.find((t) => !t.done)) {
    const current = task;
    let sliceStart = performance.now();
    /** Informa o avanço (0..1) e deixa o navegador respirar quando o trabalho já durou demais */
    const step = async (part) => {
      if (current.off) throw CANCELLED;
      current.part = Math.max(current.part, Math.min(1, part));
      if (performance.now() - sliceStart < SLICE) return;
      await breathe();
      if (current.off) throw CANCELLED;
      sliceStart = performance.now();
    };
    try {
      if (!current.off) await current.run(step);
    } catch (err) {
      if (err !== CANCELLED) console.warn('Falha ao preparar parte da página:', err);
    }
    current.done = true;
    await breathe();
  }
  running = false;
}

/** Coloca um trabalho na fila. weight: quanto ele pesa na barra. Devolve a função que cancela. */
export function enqueue(weight, run) {
  const task = { weight, run, part: 0, done: false, off: false };
  tasks.push(task);
  pump();
  return () => {
    task.off = true;
  };
}

/** Progresso real de 0 a 1 */
export function progress() {
  const live = tasks.filter((t) => !t.off);
  const total = live.reduce((s, t) => s + t.weight, 0);
  return total ? live.reduce((s, t) => s + t.weight * (t.done ? 1 : t.part), 0) / total : 0;
}

export const isReady = () => !running && tasks.every((t) => t.done);

/** Espera uma promessa, mas nunca mais do que o limite: rede ruim não pode prender o carregamento */
export const within = (promise, ms) =>
  Promise.race([Promise.resolve(promise).catch(() => {}), new Promise((resolve) => setTimeout(resolve, ms))]);
