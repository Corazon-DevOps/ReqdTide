'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const header = $('header'), menu = $('#hamburger');
const links = all('nav a');
const chapters = links.map(link => $(link.hash));

function trackSection() {
  header.classList.toggle('solid', scrollY > 36);
  const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const chapter = last ? links.length - 1 : chapters.reduce((found, node, n) =>
    node.getBoundingClientRect().top <= innerHeight * .32 ? n : found, 0);
  links.forEach((link, n) => {
    if (chapter === n) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
addEventListener('scroll', trackSection, {passive:true});
addEventListener('resize', trackSection);
trackSection();

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const shots = all('.shot'), slides = all('.slides button');
const cinema = $('#cinema'), player = $('#cinema video'), wait = $('#wait');
const sound = $('#sound'), music = $('audio');
let current = 0, visible = true, withMusic = false;
music.volume = .46;

function setSound(enabled) {
  withMusic = enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  $('#sound-text').textContent = enabled ? 'Som on' : 'Som off';
}
function syncMedia() {
  const ready = !document.hidden && !cinema.open;
  if (ready && withMusic) {
    music.play().catch(e => { if (e.name !== 'AbortError') setSound(false); });
  } else music.pause();
  shots.forEach((shot, n) => {
    const video = shot.querySelector('video');
    if (!video) return;
    if (ready && visible && n === current && !reduce.matches && !wait.open) {
      video.play().catch(() => {}); // O cartaz permanece se o dispositivo bloquear reprodução automática.
    } else video.pause();
  });
  updateRain();
}
sound.onclick = () => {
  setSound(!withMusic);
  syncMedia();
};
function select(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((el, i) => {
    el.setAttribute('aria-pressed', String(current === i));
    shots[i].classList.toggle('active', current === i);
  });
  $('.meter span').textContent = String(current+1).padStart(2,'0');
  $('.meter').style.setProperty('--progress', (current+1)*100/slides.length + '%');
  syncMedia();
}
slides.forEach((el,i) => el.onclick = () => select(i));
$('#prev').onclick = () => select(current-1);
$('#next').onclick = () => select(current+1);
$('.reel').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  select(current + (e.key === 'ArrowRight' ? 1 : -1));
  slides[current].focus({preventScroll:true});
});
function onSwipe(element, change) {
  let start;
  element.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  element.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(65, Math.abs(dy)*1.7)) change(dx < 0 ? 1 : -1);
  }, {passive:true});
}
onSwipe($('#inicio'), step => select(current + step));

for (const modal of [wait,cinema]) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  modal.onclose = () => {
    if (modal === cinema) {
      player.pause();
      player.replaceChildren();
      player.removeAttribute('src');
      player.load();
    }
    syncMedia();
  };
}
all('[data-wait]').forEach(button => button.onclick = () => {
  $('#copy strong').textContent = 'Copiar';
  wait.showModal();
  syncMedia();
});
$('#copy').onclick = async () => {
  const phrase = $('#copy span'), feedback = $('#copy strong');
  try {
    await navigator.clipboard.writeText(phrase.textContent);
    feedback.textContent = 'Copiado!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(phrase);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    feedback.textContent = document.execCommand('copy') ? 'Copiado!' : 'Copie o texto';
  }
};
const titles = ['Prólogo completo','A luz errada','A separação','O despertar'];
all('[data-film]').forEach(button => button.onclick = () => {
  const id = Number(button.dataset.film);
  $('#film-title').textContent = titles[id];
  $('.film p').hidden = true;
  cinema.showModal();
  syncMedia();
  const base = 'media/' + (id ? 'cena'+id : 'prologo');
  const track = document.createElement('track');
  Object.assign(track,{kind:'captions', src:base+'.vtt', srclang:'pt-BR', label:'Português (Brasil)'});
  player.append(track);
  player.src = base + '.mp4';
  player.play().catch(() => {}); // Controles nativos disponíveis para iniciar manualmente.
});
player.onerror = () => { if (cinema.open) $('.film p').hidden = false; };

// Chuva com velocidades por profundidade e faíscas que partem da posição real do sinalizador.
const canvas = $('#rain'), ctx = canvas.getContext('2d');
let drops = [], sparks = [], frame, lastTime = 0, flareX, flareY;
function measure() {
  const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
  const img = $('.shot img');
  const [px,py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v)/100);
  const scale = Math.max(img.width/img.naturalWidth,img.height/img.naturalHeight);
  flareX = scale*img.naturalWidth*(.82-px)+img.width*px;
  flareY = scale*img.naturalHeight*(.625-py)+img.height*py;
  drops = Array.from({length:Math.min(290,w*h/6200)}, () => ({
    x: Math.random()*(w+120), y: Math.random()*h, speed: 350+Math.random()*730
  }));
  sparks = [];
}
function paint(time) {
  frame = requestAnimationFrame(paint);
  if (time-lastTime < 30) return;
  const dt = Math.min(.05,(time-lastTime)/1000);
  lastTime = time;
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.lineWidth = .72;
  ctx.strokeStyle = '#c6e4ee33';
  ctx.beginPath();
  for (const d of drops) {
    d.y += d.speed*dt;
    d.x -= d.speed*.24*dt;
    if (d.y > h || d.x < -5) {d.x = Math.random()*(w+120); d.y = -Math.random()*35;}
    ctx.moveTo(d.x,d.y);
    ctx.lineTo(d.x+ .004*d.speed,d.y-.016*d.speed);
  }
  ctx.stroke();
  if (Math.random()<.68 && isFinite(flareX)) sparks.push({x:flareX,y:flareY,life:1,vx:Math.random()*105-30,vy:Math.random()*80+44});
  for (const s of sparks) {
    s.x += dt*s.vx;
    s.y -= dt*s.vy;
    s.life -= dt*.78;
    ctx.fillStyle = 'rgba(255,113,46,'+Math.max(0,s.life)+')';
    ctx.fillRect(s.x,s.y,1.6,2.4);
  }
  sparks = sparks.filter(s => s.life > 0);
}
function updateRain() {
  cancelAnimationFrame(frame);
  if (ctx) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (visible && !document.hidden && !reduce.matches && !cinema.open && !wait.open && !current)
      frame = requestAnimationFrame(paint);
  }
}
new ResizeObserver(measure).observe(canvas);
$('.shot img').addEventListener('load',measure);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMedia();
}).observe($('#inicio'));
document.addEventListener('visibilitychange',syncMedia);
reduce.addEventListener('change',syncMedia);

// A etapa atual continua marcada mesmo ao consultar uma versão anterior.
const milestones = all('.track [role="tab"]');
const entries = milestones.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
const latest = milestones.findIndex(tab => tab.getAttribute('aria-current') === 'step');
let selected = latest;
function showMilestone(index, focusTab = false) {
  selected = Math.max(0, Math.min(index, milestones.length - 1));
  milestones.forEach((tab, i) => {
    const active = selected === i;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    entries[i].hidden = !active;
  });
  $('#older').disabled = selected === 0;
  $('#newer').disabled = selected === milestones.length - 1;
  const track = milestones[selected].parentElement;
  const tab = milestones[selected];
  track.scrollLeft += tab.getBoundingClientRect().left - track.getBoundingClientRect().left
    + (tab.offsetWidth - track.clientWidth) / 2;
  if (focusTab) milestones[selected].focus({preventScroll:true});
}
milestones.forEach((tab, i) => tab.onclick = () => showMilestone(i));
$('.track').addEventListener('keydown', event => {
  const target = {ArrowLeft:selected-1, ArrowRight:selected+1, Home:0, End:milestones.length-1};
  if (!Object.hasOwn(target,event.key)) return;
  event.preventDefault();
  showMilestone(target[event.key],true);
});
$('#older').onclick = () => showMilestone(selected-1);
$('#newer').onclick = () => showMilestone(selected+1);
all('a[href="#desenvolvimento"]').forEach(link => link.addEventListener('click', () => showMilestone(latest)));
onSwipe($('.logbook'), step => showMilestone(selected + step));
showMilestone(latest);
