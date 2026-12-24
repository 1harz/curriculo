// Botão de copiar das páginas /md. Os textos de cada idioma vêm dos atributos do botão.
const btn = document.getElementById('copy');
const pre = document.getElementById('md');
const status = document.getElementById('status');
const label = btn.textContent;
let timer;

// Navegadores sem acesso à área de transferência: seleciona o texto e copia do jeito antigo
function legacy() {
  const range = document.createRange();
  range.selectNodeContents(pre);
  const sel = getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {}
  if (ok) sel.removeAllRanges();
  return ok;
}

function done(ok) {
  clearTimeout(timer);
  btn.textContent = ok ? btn.dataset.copied : label;
  status.textContent = ok ? btn.dataset.ok : btn.dataset.fail;
  if (ok) {
    timer = setTimeout(() => {
      btn.textContent = label;
      status.textContent = '';
    }, 4000);
  }
}

btn.addEventListener('click', () => {
  if (!navigator.clipboard) return done(legacy());
  navigator.clipboard.writeText(pre.textContent).then(
    () => done(true),
    () => done(legacy())
  );
});
