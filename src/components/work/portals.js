// Onde cada projeto "guarda" o próximo dentro da própria foto.
// size: tamanho da imagem. base: parte aproveitada [x, y, largura, altura].
// quad: cantos da janela em pixels (sup. esq., sup. dir., inf. dir., inf. esq.).
// screen: true desenha uma moldura de tela em volta da janela.
export const PORTALS = {
  logistica: { size: [1376, 768], base: [-250, 0, 1376, 768], quad: [[398, 344], [728, 297], [728, 515], [398, 505]], screen: true },
  infra: { size: [1376, 768], base: [0, 0, 1332, 768], quad: [[930, 256], [1318, 296], [1318, 505], [930, 570]], screen: true },
  nur: { size: [1264, 848], base: [0, 0, 1264, 848], quad: [[512, 200], [736, 180], [752, 306], [545, 326]], screen: true },
  hrz: { size: [1376, 768], base: [0, 70, 1004, 698], quad: [[604, 221], [979, 240], [942, 530], [566, 484]], screen: false },
};

// Usado por projetos novos que ainda não têm uma janela marcada
export const DEFAULT_PORTAL = { size: [1376, 768], base: [0, 0, 1376, 768], quad: [[560, 270], [816, 270], [816, 414], [560, 414]], screen: true };
