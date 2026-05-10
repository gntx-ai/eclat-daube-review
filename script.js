let current = 1;
const total = document.querySelectorAll('.slide').length;
const dotsContainer = document.getElementById('dots');
const counter = document.getElementById('counter');

// Initialize dots
for (let i = 1; i <= total; i++) { 
  const dot = document.createElement('div'); 
  dot.className = 'dot' + (i === 1 ? ' active' : ''); 
  dot.onclick = () => goToSlide(i); 
  dotsContainer.appendChild(dot); 
}

function goToSlide(n) { 
  const prev = document.querySelector('.slide.active'); 
  const next = document.querySelector(`.slide[data-slide="${n}"]`); 
  
  if (prev) prev.classList.remove('active'); 
  if (next) { 
    next.classList.add('active'); 
    animateSlide(next); 
  } 
  
  current = n; 
  updateNav(); 
}

// Attach changeSlide to window so it can be called from inline onclick events in HTML
window.changeSlide = function(dir) { 
  let next = current + dir; 
  if (next < 1) next = total; 
  if (next > total) next = 1; 
  goToSlide(next); 
};

function updateNav() { 
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i + 1 === current)); 
  counter.textContent = current + ' / ' + total; 
}

// Keyboard navigation
document.addEventListener('keydown', (e) => { 
  if (e.key === 'ArrowRight' || e.key === ' ') { 
    e.preventDefault(); 
    window.changeSlide(1); 
  } 
  if (e.key === 'ArrowLeft') { 
    e.preventDefault(); 
    window.changeSlide(-1); 
  } 
});

// Touch navigation for mobile
let touchStartX = 0; 
document.addEventListener('touchstart', (e) => { 
  touchStartX = e.touches[0].clientX; 
}, { passive: true }); 

document.addEventListener('touchend', (e) => { 
  const diff = touchStartX - e.changedTouches[0].clientX; 
  if (Math.abs(diff) > 50) window.changeSlide(diff > 0 ? 1 : -1); 
});

// Animations on reveal
function animateSlide(slide) {
  slide.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transition = 'none'; 
    el.style.opacity = '0'; 
    el.style.transform = 'translateY(20px)'; 
    // Trigger reflow to restart animation
    void el.offsetHeight;
    
    const delay = i * 0.08;
    el.style.transition = `opacity .35s ease ${delay}s, transform .35s ease ${delay}s`;
    el.style.opacity = '1'; 
    el.style.transform = 'translateY(0px)';
  });
  animateSlideEffects(slide);
}

function animateSlideEffects(slide) {
  slide.querySelectorAll('.bar-fill:not(.fill-init)').forEach((bar, i) => { 
    bar.classList.add('fill-init'); 
    bar.style.width = '0%'; 
    bar.style.transition = `width .55s ease ${i * 0.08}s`; 
    // Trigger reflow
    void bar.offsetHeight; 
    bar.style.width = bar.dataset.width + '%'; 
  });
}

// Mouse spotlight effect (light following the cursor)
document.addEventListener('mousemove', (e) => { 
  const spotlight = document.querySelector('.mouse-spotlight'); 
  if (spotlight) { 
    spotlight.style.background = `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(249,115,22,0.06), transparent 40%)`; 
  } 
});

// Parallax background shapes
(function(){ 
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2; 
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2; 
  
  document.addEventListener('mousemove', (e) => { 
    mouseX = e.clientX; 
    mouseY = e.clientY; 
  }); 
  
  function tick(){ 
    const ox = (mouseX - cx) / cx;
    const oy = (mouseY - cy) / cy; 
    
    document.querySelectorAll('.deco-shape').forEach(shape => { 
      const speed = parseFloat(shape.dataset.speed) || 0.03; 
      shape.style.transform = `translate(${ox * speed * 100}px, ${oy * speed * 100}px)`; 
    }); 
    requestAnimationFrame(tick); 
  }
  tick();
})(); 

// Particle system setup
window.initParticles = function(canvas, options) { 
  if (!canvas) return; 
  const ctx = canvas.getContext('2d'); 
  
  const resize = () => {
    canvas.width = canvas.offsetWidth; 
    canvas.height = canvas.offsetHeight; 
  };
  window.addEventListener('resize', resize);
  resize();

  const interactive = options.interactive !== false; 
  const count = options.count || (interactive ? 55 : 18); 
  let mx = -1000, my = -1000; 
  
  const particles = Array.from({ length: count }, () => ({ 
    x: Math.random() * canvas.width, 
    y: Math.random() * canvas.height, 
    vx: (Math.random() - 0.5) * 0.3, 
    vy: (Math.random() - 0.5) * 0.3, 
    size: Math.random() * 2.5 + 0.8, 
    alpha: Math.random() * 0.35 + 0.1 
  })); 
  
  if (interactive) { 
    canvas.addEventListener('mousemove', (e) => { 
      const rect = canvas.getBoundingClientRect(); 
      mx = e.clientX - rect.left; 
      my = e.clientY - rect.top; 
    }); 
    canvas.addEventListener('mouseleave', () => { 
      mx = -1000; 
      my = -1000; 
    }); 
  } 
  
  function animate(){ 
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    
    particles.forEach(p => { 
      if (interactive) { 
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy); 
        
        if (dist < 120) { 
          const force = (120 - dist) / 120 * 2; 
          p.vx += (dx / dist) * force * 0.1; 
          p.vy += (dy / dist) * force * 0.1; 
        } 
      } 
      
      p.vx *= 0.98; 
      p.vy *= 0.98; 
      p.x += p.vx; 
      p.y += p.vy; 
      
      // Wrap around edges
      if (p.x < 0) p.x = canvas.width; 
      if (p.x > canvas.width) p.x = 0; 
      if (p.y < 0) p.y = canvas.height; 
      if (p.y > canvas.height) p.y = 0; 
      
      ctx.beginPath(); 
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); 
      ctx.fillStyle = `rgba(249,115,22,${p.alpha})`; 
      ctx.fill(); 
    }); 
    
    requestAnimationFrame(animate); 
  }
  
  animate();
};

// Initialize specific canvases on load
document.querySelectorAll('.particle-canvas').forEach(c => window.initParticles(c, { interactive: true, count: 55 }));
document.querySelectorAll('.particle-canvas-ambient').forEach(c => window.initParticles(c, { interactive: false, count: 18 }));

// Initial animation trigger for the first active slide
animateSlide(document.querySelector('.slide.active'));
