const btn = document.getElementById('magBtn');
btn.addEventListener('mousemove', (e) => {
  const r = btn.getBoundingClientRect();
  const dx = (e.clientX - (r.left + r.width / 2)) * 0.35;
  const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
  btn.style.transform = `translate(${dx}px, ${dy}px)`;
});
btn.addEventListener('mouseleave', () => {
  btn.style.transform = 'translate(0, 0)';
});
