/* =========================================================
   PHOTO MANIFEST
   Edit captions/paths here — every gallery on the page pulls from this list.
   ========================================================= */
const PHOTOS = [
  { src: 'images\\1.jpeg', caption: 'Close together' },
  { src: 'images\\2.jpeg', caption: 'A little handmade gift' },
  { src: 'images\\3.jpeg', caption: 'Sunny afternoon' },
  { src: 'images\\4.jpeg', caption: 'Waiting for the train' },
  { src: 'images\\5.jpeg', caption: 'Thumbs up, always' },
  { src: 'images\\6.jpeg', caption: 'Platform photos' },
  { src: 'images\\7.jpeg', caption: 'On the way home' },
];

/* =========================================================
   ANNIVERSARY DATE — change this to your real date
   ========================================================= */
const ANNIVERSARY_DATE = new Date('2026-04-01T00:00:00');

/* =========================================================
   UTIL
   ========================================================= */
const $  = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
const rand = (min, max) => Math.random() * (max - min) + min;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  buildMemoriesGallery();
  buildMasonryGallery();
  buildSlideshow();
  initRevealOnScroll();
  initEntranceOverlay();
  initMusicPlayer();
  initHeartCanvas();
  initCounter();
  initSurpriseModal();
  initSky();
  if(!reducedMotion){
    initAmbientLayer('ambientHearts', 'a-heart', '❤', 14, 'drift-down', [14,26]);
    initAmbientLayer('ambientPetals', 'a-petal', '', 10, 'drift-down', [10,16]);
    initAmbientLayer('ambientSparkles', 'a-sparkle', '', 22, 'sparkle-pulse', [2,4]);
    initAmbientLayer('ambientBokeh', 'a-bokeh', '', 6, 'bokeh-float', [6,10]);
    initHeroHearts();
    initTimelineFloaters();
    initEndingPetals();
  }
});

/* =========================================================
   GALLERY BUILDERS
   ========================================================= */
function buildMemoriesGallery(){
  const grid = $('#memoriesGrid');
  if(!grid) return;
  grid.innerHTML = PHOTOS.map((p, i) => `
    <div class="memory-card reveal" data-reveal="fade-up" data-delay="${(i % 4) + 1}">
      <div class="img-wrap"><img src="${p.src}" alt="${p.caption}" loading="lazy"></div>
      <div class="memory-caption"><span>${p.caption}</span></div>
    </div>
  `).join('');
}

function buildMasonryGallery(){
  const grid = $('#masonryGrid');
  if(!grid) return;
  // repeat set slightly to fill a nice masonry rhythm
  const set = [...PHOTOS, ...PHOTOS.slice(0,3)];
  grid.innerHTML = set.map((p, i) => `
    <div class="masonry-item" style="transition-delay:${(i % 6) * 0.06}s">
      <img src="${p.src}" alt="${p.caption}" loading="lazy">
    </div>
  `).join('');
  // observe for scroll animation
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  $$('.masonry-item', grid).forEach(el => io.observe(el));
}

/* =========================================================
   SLIDESHOW
   ========================================================= */
function buildSlideshow(){
  const track = $('#slideTrack');
  const dotsWrap = $('#slideDots');
  if(!track) return;

  track.innerHTML = PHOTOS.map(p => `
    <div class="slide"><img src="${p.src}" alt="${p.caption}"></div>
  `).join('');
  dotsWrap.innerHTML = PHOTOS.map((_, i) => `<button class="slide-dot${i===0?' active':''}" data-index="${i}" aria-label="Go to photo ${i+1}"></button>`).join('');

  let index = 0;
  const total = PHOTOS.length;
  const dots = $$('.slide-dot', dotsWrap);

  function go(to){
    index = (to + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d,i) => d.classList.toggle('active', i===index));
  }

  $('#slidePrev').addEventListener('click', () => go(index - 1));
  $('#slideNext').addEventListener('click', () => go(index + 1));
  dots.forEach(d => d.addEventListener('click', () => go(Number(d.dataset.index))));

  let timer = setInterval(() => go(index + 1), 4000);
  const slideshowEl = $('#slideshow-el');
  slideshowEl.addEventListener('mouseenter', () => clearInterval(timer));
  slideshowEl.addEventListener('mouseleave', () => timer = setInterval(() => go(index + 1), 4000));
}

/* =========================================================
   SCROLL REVEAL
   ========================================================= */
function initRevealOnScroll(){
  const items = $$('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: .18, rootMargin: '0px 0px -60px 0px' });
  items.forEach(el => io.observe(el));
}

/* =========================================================
   ENTRANCE OVERLAY -> UNLOCK AUDIO
   ========================================================= */
function initEntranceOverlay(){
  const overlay = $('#entranceOverlay');
  const audio = $('#bgAudio');
  if(!overlay) return;

  const dismiss = () => {
    overlay.classList.add('hidden');
    // try to start music automatically after the unlocking gesture
    audio.volume = 0.5;
    audio.play().then(() => {
      $('#musicPlayer').classList.add('is-playing');
      $('#musicPlayPause').textContent = '⏸';
    }).catch(() => {
      // Autoplay blocked or audio file missing — that's fine, player stays ready for manual play
    });
    overlay.removeEventListener('click', dismiss);
    document.removeEventListener('keydown', dismiss);
  };

  overlay.addEventListener('click', dismiss);
  document.addEventListener('keydown', dismiss, { once: true });
}

/* =========================================================
   MUSIC PLAYER
   ========================================================= */
function initMusicPlayer(){
  const player = $('#musicPlayer');
  const toggleBtn = $('#musicToggle');
  const playPauseBtn = $('#musicPlayPause');
  const volumeSlider = $('#musicVolume');
  const muteBtn = $('#musicMute');
  const audio = $('#bgAudio');
  audio.volume = 0.5;

  toggleBtn.addEventListener('click', () => player.classList.toggle('panel-open'));

  playPauseBtn.addEventListener('click', () => {
    if(audio.paused){
      audio.play().then(() => {
        player.classList.add('is-playing');
        playPauseBtn.textContent = '⏸';
      }).catch(() => {
        playPauseBtn.textContent = '▶';
        alert('Add your song file at audio/khalik-maaya.mp3 to enable playback.');
      });
    } else {
      audio.pause();
      player.classList.remove('is-playing');
      playPauseBtn.textContent = '▶';
    }
  });

  volumeSlider.addEventListener('input', (e) => {
    audio.volume = Number(e.target.value) / 100;
    audio.muted = false;
    muteBtn.textContent = '🔊';
  });

  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? '🔇' : '🔊';
  });

  audio.addEventListener('play', () => {
    player.classList.add('is-playing');
    playPauseBtn.textContent = '⏸';
  });
  audio.addEventListener('pause', () => {
    player.classList.remove('is-playing');
    playPauseBtn.textContent = '▶';
  });
}

/* =========================================================
   INTERACTIVE HEART CANVAS
   ========================================================= */
function initHeartCanvas(){
  const canvas = $('#heartCanvas');
  if(!canvas) return;
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for(let i=0;i<5;i++){
      const heart = document.createElement('span');
      heart.className = 'pop-heart';
      heart.textContent = '❤';
      const size = rand(14, 34);
      heart.style.left = (x + rand(-20,20)) + 'px';
      heart.style.top = (y + rand(-10,10)) + 'px';
      heart.style.fontSize = size + 'px';
      heart.style.animationDuration = rand(1.2, 2.0) + 's';
      canvas.appendChild(heart);
      setTimeout(() => heart.remove(), 2200);
    }
    const hint = $('.heart-canvas-hint', canvas);
    if(hint) hint.style.display = 'none';
  });
}

/* =========================================================
   LOVE COUNTER
   ========================================================= */
function initCounter(){
  const daysEl = $('#countDays'), hoursEl = $('#countHours'), minsEl = $('#countMinutes'), secsEl = $('#countSeconds');
  const label = $('#anniversaryLabel');
  if(!daysEl) return;

  if(label){
    label.textContent = ANNIVERSARY_DATE.toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' });
  }

  function tick(){
    const now = new Date();
    let diff = Math.max(0, now - ANNIVERSARY_DATE);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    daysEl.textContent = String(days).padStart(3,'0');
    hoursEl.textContent = String(hours).padStart(2,'0');
    minsEl.textContent = String(mins).padStart(2,'0');
    secsEl.textContent = String(secs).padStart(2,'0');
  }
  tick();
  setInterval(tick, 1000);
}

/* =========================================================
   SURPRISE MODAL + CONFETTI + HEART EXPLOSION
   ========================================================= */
function initSurpriseModal(){
  const btn = $('#surpriseBtn');
  const overlay = $('#modalOverlay');
  const closeBtn = $('#modalClose');
  if(!btn) return;

  btn.addEventListener('click', () => {
    overlay.classList.add('open');
    burstHearts();
    launchConfetti();
  });
  closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if(e.target === overlay) overlay.classList.remove('open'); });
}

function burstHearts(){
  const layer = $('#ambientHearts') || document.body;
  for(let i=0;i<24;i++){
    const heart = document.createElement('span');
    heart.textContent = '❤';
    heart.style.position = 'fixed';
    heart.style.left = rand(10,90) + 'vw';
    heart.style.bottom = '-40px';
    heart.style.fontSize = rand(16,40) + 'px';
    heart.style.color = Math.random() > .5 ? '#B76E79' : '#C9A24B';
    heart.style.zIndex = 601;
    heart.style.pointerEvents = 'none';
    heart.style.opacity = '.9';
    heart.style.transition = `transform ${rand(2.5,4)}s cubic-bezier(.15,.6,.4,1), opacity ${rand(2.5,4)}s ease`;
    document.body.appendChild(heart);
    requestAnimationFrame(() => {
      heart.style.transform = `translateY(-${rand(70,100)}vh) translateX(${rand(-60,60)}px) rotate(${rand(-90,90)}deg)`;
      heart.style.opacity = '0';
    });
    setTimeout(() => heart.remove(), 4200);
  }
}

function launchConfetti(){
  const canvas = $('#confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#B76E79', '#C9A24B', '#F3D7DD', '#FFFFFF', '#E4C989'];
  const pieces = Array.from({length: 130}, () => ({
    x: rand(0, canvas.width),
    y: rand(-canvas.height, 0),
    w: rand(6,11),
    h: rand(8,14),
    color: colors[Math.floor(Math.random()*colors.length)],
    speed: rand(2,5),
    drift: rand(-1.5,1.5),
    rot: rand(0,360),
    rotSpeed: rand(-6,6),
  }));

  let frame = 0;
  const maxFrames = 220;
  function animate(){
    frame++;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p => {
      p.y += p.speed;
      p.x += p.drift;
      p.rot += p.rotSpeed;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI/180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    });
    if(frame < maxFrames){
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0,0,canvas.width,canvas.height);
    }
  }
  animate();
}

/* =========================================================
   STARRY SKY: stars + shooting stars
   ========================================================= */
function initSky(){
  const starsLayer = $('#starsLayer');
  if(starsLayer){
    let html = '';
    for(let i=0;i<90;i++){
      const size = rand(1,2.6);
      html += `<span class="star" style="left:${rand(0,100)}%; top:${rand(0,100)}%; width:${size}px; height:${size}px; animation-delay:${rand(0,3)}s; animation-duration:${rand(2,4.5)}s;"></span>`;
    }
    starsLayer.innerHTML = html;
  }

  const shootingWrap = $('#shootingStars');
  if(shootingWrap && !reducedMotion){
    function spawnShootingStar(){
      const star = document.createElement('div');
      star.className = 'shooting-star';
      const top = rand(5, 45);
      const left = rand(10, 80);
      star.style.top = top + '%';
      star.style.left = left + '%';
      star.style.opacity = '0';
      shootingWrap.appendChild(star);
      const angle = rand(15,35);
      star.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
        { transform: 'translate(20px,20px) rotate(0deg)', opacity: 1, offset: 0.1 },
        { transform: `translate(${260}px, ${260 * Math.tan(angle*Math.PI/180)}px) rotate(0deg)`, opacity: 0 }
      ], { duration: 1200, easing: 'ease-in' });
      setTimeout(() => star.remove(), 1300);
      setTimeout(spawnShootingStar, rand(3500, 8000));
    }
    setTimeout(spawnShootingStar, 1500);
  }
}

/* =========================================================
   AMBIENT PARTICLE LAYERS (hearts, petals, sparkles, bokeh)
   ========================================================= */
function initAmbientLayer(containerId, className, glyph, count, animName, durationRange){
  const container = $('#' + containerId);
  if(!container) return;
  let html = '';
  for(let i=0;i<count;i++){
    const left = rand(0,100);
    const duration = rand(durationRange[0], durationRange[1]);
    const delay = rand(0, duration);
    const size = rand(10, 26);
    let style = `left:${left}%; animation:${animName} ${duration}s linear ${-delay}s infinite;`;
    if(animName === 'sparkle-pulse' || animName === 'bokeh-float'){
      style += ` top:${rand(0,100)}%;`;
    } else {
      style += ` top:-5vh;`;
    }
    if(className === 'a-heart'){
      style += ` font-size:${size}px;`;
      html += `<span class="ambient-item ${className}" style="${style}">${glyph}</span>`;
    } else if(className === 'a-petal'){
      style += ` width:${size}px; height:${size}px;`;
      html += `<span class="ambient-item ${className}" style="${style}"></span>`;
    } else if(className === 'a-sparkle'){
      const s = rand(3,7);
      style += ` width:${s}px; height:${s}px; animation-duration:${rand(2,4)}s;`;
      html += `<span class="ambient-item ${className}" style="${style}"></span>`;
    } else if(className === 'a-bokeh'){
      const s = rand(60,160);
      style += ` width:${s}px; height:${s}px; animation-duration:${rand(6,10)}s;`;
      html += `<span class="ambient-item ${className}" style="${style}"></span>`;
    }
  }
  container.innerHTML = html;
}

/* Hero-only floating hearts (denser, contained to hero) */
function initHeroHearts(){
  const wrap = $('#heroHearts');
  if(!wrap) return;
  let html = '';
  for(let i=0;i<10;i++){
    const left = rand(4,96);
    const duration = rand(9,16);
    const delay = rand(0,duration);
    const size = rand(12,22);
    html += `<span class="ambient-item a-heart" style="left:${left}%; top:-5vh; font-size:${size}px; animation: drift-down ${duration}s linear ${-delay}s infinite;">❤</span>`;
  }
  wrap.innerHTML = html;
}

/* Timeline floating photos in the background */
function initTimelineFloaters(){
  const wrap = $('#timelineFloaters');
  if(!wrap) return;
  const chosen = [PHOTOS[0], PHOTOS[2], PHOTOS[4]].filter(Boolean);
  wrap.innerHTML = chosen.map((p, i) => {
    const top = rand(6, 70);
    const side = i % 2 === 0 ? 'left' : 'right';
    const offset = rand(-2, 6);
    const duration = rand(10, 16);
    return `<img src="${p.src}" alt="" style="position:absolute; ${side}:${offset}%; top:${top}%; width:${rand(90,140)}px; border-radius:16px; opacity:.16; filter:blur(.3px); box-shadow:0 20px 40px rgba(183,110,121,.25); animation: drift-side ${duration}s ease-in-out infinite;">`;
  }).join('');
}

/* Falling rose petals across the ending section */
function initEndingPetals(){
  const wrap = $('#endingPetals');
  if(!wrap) return;
  let html = '';
  for(let i=0;i<18;i++){
    const left = rand(0,100);
    const duration = rand(8,15);
    const delay = rand(0,duration);
    const size = rand(10,22);
    html += `<span class="ambient-item a-petal" style="left:${left}%; top:-5vh; width:${size}px; height:${size}px; animation: drift-down ${duration}s linear ${-delay}s infinite;"></span>`;
  }
  wrap.innerHTML = html;
}
