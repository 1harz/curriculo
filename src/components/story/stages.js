// Roteiro da câmera. Cada etapa diz para onde olhar e o quanto cada peça se afasta.
// az/el em graus, dist em unidades da cena, shift = deslocamento do objeto na tela (fração).
// lift: altura de [tampa de baixo, bateria, placa, refrigeração, teclado + tela]
const HERO = {
  target: [0, 0.62, -0.25], az: -26, el: 13, dist: 9.4, fov: 30,
  shift: [0.09, 0.17], mShift: [0, 0.1], lift: [0, 0, 0, 0, 0], lid: 104, layers: 0,
};

export const STAGES = [
  {
    id: 'overview',
    colors: ['#24262e', '#0a0b0e'],
    accent: '#c9d2ff',
    target: [0, 0.62, -0.1], az: 34, el: 19, dist: 12, fov: 30, spin: 1,
    shift: [0.05, 0.01], mShift: [0, 0.12], lift: [-1.5, -0.95, -0.38, 0.28, 0.98], lid: 112, layers: 0,
  },
  {
    id: 'fullstack',
    target: [0.1, 2.2, -0.75], az: 33, el: 7, dist: 6.4, fov: 32,
    shift: [0.2, 0.02], mShift: [0, 0.12], lift: [-2.4, -1.7, -1.0, -0.2, 1.0], lid: 100, layers: 1,
  },
  {
    id: 'infra',
    target: [-0.5, 0.22, -0.45], az: -34, el: 36, dist: 3.7, fov: 34,
    shift: [0.17, 0], mShift: [0.02, 0.12], lift: [-1.9, -1.2, -0.3, 0.3, 3.6], lid: 100, layers: 0,
  },
  {
    id: 'integrations',
    target: [0.05, 0, -0.32], az: 40, el: 40, dist: 3.1, fov: 34,
    shift: [0.2, -0.02], mShift: [0, 0.12], lift: [-3.4, -2.4, 0, 3.2, 4.6], lid: 100, layers: 0,
  },
  {
    id: 'ai',
    target: [0, 0.17, -0.46], az: -24, el: 30, dist: 1.72, fov: 34,
    shift: [0.17, 0.02], mShift: [0, 0.12], lift: [-3.6, -2.6, 0, 3.4, 4.8], lid: 100, layers: 0,
  },
];

// Mergulho final: a câmera entra no núcleo do chip
export const DIVE = {
  target: [0, 0.009, -0.46], az: 66, el: 88, dist: 0.035, fov: 62,
  shift: [0, 0], mShift: [0, 0], lift: [-3.6, -2.6, 0, 3.4, 4.8], lid: 100, layers: 0,
};
export { HERO };
