/* CYBERPUNK PORTFOLIO 2.0
   - Matrix Rain canvas
   - Particle Neon canvas
   - Music autoplay handling + toggle
   - Hover / Click sounds
   - Smooth scroll for Projects button
*/

(function(){
  // --- CANVAS: Matrix Rain ---
  const matrix = document.getElementById('matrixCanvas');
  const mCtx = matrix.getContext('2d');

  // --- CANVAS: Particles ---
  const particleCanvas = document.getElementById('particleCanvas');
  const pCtx = particleCanvas.getContext('2d');

  function resizeAll(){
    matrix.width = particleCanvas.width = window.innerWidth;
    matrix.height = particleCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeAll);
  resizeAll();

  // Matrix rain setup
  const letters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%^&*()*&^%';
  const fontSize = 14;
  let columns = Math.floor(matrix.width / fontSize);
  let drops = new Array(columns).fill(1);

  function resetMatrix(){
    columns = Math.floor(matrix.width / fontSize);
    drops = new Array(columns).fill(1);
  }
  window.addEventListener('resize', () => {
    resetMatrix();
  });

  // Particles setup
  const particles = [];
  const PARTICLE_COUNT = Math.max(40, Math.floor(window.innerWidth / 20));

  function rand(min, max){ return Math.random()*(max-min)+min; }

  class Particle {
    constructor(){
      this.reset();
    }
    reset(){
      this.x = rand(0, particleCanvas.width);
      this.y = rand(0, particleCanvas.height);
      this.vx = rand(-0.2, 0.2);
      this.vy = rand(-0.25, -0.05);
      this.r = rand(1,3.2);
      this.alpha = rand(0.12,0.9);
      this.color = Math.random() > 0.5 ? 'rgba(0,255,242,'+this.alpha+')' : 'rgba(255,0,200,'+this.alpha+')';
    }
    update(){
      this.x += this.vx;
      this.y += this.vy;
      if(this.y < -10 || this.x < -20 || this.x > particleCanvas.width+20){
        this.reset();
        this.y = particleCanvas.height + rand(0,80);
      }
    }
    draw(){
      pCtx.beginPath();
      pCtx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      pCtx.fillStyle = this.color;
      pCtx.fill();
    }
  }

  for(let i=0;i<PARTICLE_COUNT;i++) particles.push(new Particle());

  // Animation loop
  function animate(){
    // matrix
    mCtx.fillStyle = 'rgba(0,0,0,0.12)';
    mCtx.fillRect(0,0,matrix.width,matrix.height);

    mCtx.fillStyle = 'rgba(0,255,0,0.6)';
    mCtx.font = fontSize+'px monospace';

    for(let i=0;i<drops.length;i++){
      const text = letters.charAt(Math.floor(Math.random()*letters.length));
      mCtx.fillText(text, i*fontSize, drops[i]*fontSize);
      if(drops[i]*fontSize > matrix.height && Math.random() > 0.975) drops[i]=0;
      drops[i]++;
    }

    // particles
    pCtx.clearRect(0,0,particleCanvas.width, particleCanvas.height);
    for(const p of particles){ p.update(); p.draw(); }

    requestAnimationFrame(animate);
  }
  animate();

  // --- AUDIO: music & sounds ---
  const bgMusic = document.getElementById('bgMusic');
  const hoverSound = document.getElementById('hoverSound');
  const clickSound = document.getElementById('clickSound');
  const toggleBtn = document.getElementById('toggleMusicBtn');
  const projectsBtn = document.getElementById('projectsBtn');

  // set initial volumes
  try { bgMusic.volume = 0.45; hoverSound.volume = 0.35; clickSound.volume = 0.5; } catch(e){}

  // Attempt autoplay: many browsers block it — use user gesture fallback
  function tryAutoplay(){
    bgMusic.play().catch(()=>{/*blocked*/});
    document.removeEventListener('click', tryAutoplay);
  }
  document.addEventListener('click', tryAutoplay);

  // Toggle music button
  toggleBtn.addEventListener('click', () => {
    playClick();
    if(bgMusic.paused){
      bgMusic.play();
      toggleBtn.textContent = '🔊 Pause Music';
    } else {
      bgMusic.pause();
      toggleBtn.textContent = '🎵 Play Music';
    }
  });

  // hover & click sounds
  function playHover(){
    if(!hoverSound) return;
    hoverSound.currentTime = 0;
    hoverSound.play().catch(()=>{});
  }
  function playClick(){
    if(!clickSound) return;
    clickSound.currentTime = 0;
    clickSound.play().catch(()=>{});
  }

  // add event listeners to interactive elements
  document.querySelectorAll('.neon-btn, a, .project').forEach(el=>{
    el.addEventListener('mouseenter', playHover);
    el.addEventListener('click', playClick);
  });

  // smooth scroll to projects
  projectsBtn.addEventListener('click', ()=>{
    document.getElementById('projects').scrollIntoView({behavior:'smooth'});
  });

  // small performance improvement when tab is hidden
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ bgMusic.muted = true; } else { bgMusic.muted = false; }
  });

})();
