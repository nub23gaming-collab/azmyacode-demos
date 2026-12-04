const cube = document.getElementById('cube');
const faces = ['f-front', 'f-back', 'f-right', 'f-left', 'f-top', 'f-bottom'];
for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.style.setProperty('--x', x);
      sub.style.setProperty('--y', y);
      sub.style.setProperty('--z', z);
      sub.innerHTML = faces.map((f) => `<div class="face ${f}"></div>`).join('');
      cube.appendChild(sub);
    }
  }
}
