// Page behaviour that works with or without the 3D scene.
const $ = id => document.getElementById(id);
const name = $('product');

// The product name is remembered on this device and used in the command at the end.
try { name.value = localStorage.getItem('codeving-name') || name.value; } catch { /* storage is off */ }
/** Rewrites the starter command with the product name as a folder name that is safe to paste into a terminal. */
function draw() {
  const folder = name.value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-product';
  $('cmd').textContent = `mkdir ${folder} && cd ${folder} && git init`;
}
name.addEventListener('input', () => {
  draw();
  try { localStorage.setItem('codeving-name', name.value); } catch { /* storage is off */ }
});
draw();

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('cmd').textContent);
    $('copied').textContent = 'Copied. Paste it into your terminal. The second line is yours.';
  } catch {
    getSelection().selectAllChildren($('cmd'));
    $('copied').textContent = 'The line is selected. Copy it with your keyboard.';
  }
});
