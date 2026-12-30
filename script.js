const tombol = document.querySelectorAll('.tab button');
const proyek = document.querySelectorAll('#proyek article');

function tampilkan(nomor) {
  proyek.forEach((item, i) => {
    item.hidden = i !== nomor;
  });
  tombol.forEach((item, i) => {
    item.classList.toggle('aktif', i === nomor);
  });
}

tombol.forEach((item, i) => {
  item.addEventListener('click', () => tampilkan(i));
});

tampilkan(0);

const teks = ['Web Developer | IT Support | Data Entry'];
const ketik = document.querySelector('#ketik');
let kata = 0, huruf = 0, hapus = false;

function mengetik() {
    huruf += hapus ? -1 : 1;
    ketik.textContent = teks[kata].slice(0, huruf);
    let jeda = hapus ? 50 : 100;

    if (huruf === teks[kata].length) {hapus = true; jeda = 1500;}
    if (huruf === 0) {hapus = false; kata = (kata + 1) % teks.length;}
    setTimeout(mengetik, jeda);
}
mengetik();

const pengamat = new IntersectionObserver((daftar) => {
  daftar.forEach((d) => {
    if (d.isIntersecting) d.target.classList.remove('muncul');
  });
});
document.querySelectiorAll('section').forEach((s) => {
    s.classList.add('muncul');
    pengamat.observe(s);
});

const kanvas = document.querySelector('#partikel');
const ctx = kanvas.getContext('2d');

function ukuran() {
  kanvas.width = innerWidth;
  kanvas.height = innerHeight;
}
ukuran();
addEventListener('resize', ukuran);

const titik = Array.from({ length: 70 }, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  vx: Math.random() - 0.5,
  vy: Math.random() - 0.5
}));

function gambar() {
  ctx.clearRect(0, 0, kanvas.width, kanvas.height);
  ctx.fillStyle = ctx.strokeStyle = 'rgba(125, 211, 192, 0.5)';

  titik.forEach((a) => {
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < 0 || a.x > kanvas.width) a.vx *= -1;
    if (a.y < 0 || a.y > kanvas.height) a.vy *= -1;
    ctx.fillRect(a.x, a.y, 3, 3);

    titik.forEach((b) => {
      if (Math.hypot(a.x - b.x, a.y - b.y) < 100) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    });
  });
  requestAnimationFrame(gambar);
}
gambar();