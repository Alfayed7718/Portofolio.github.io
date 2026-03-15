document.addEventListener('DOMContentLoaded', () => {
  // bubbles (if present)
  const wrap = document.querySelector('.bubble-wrap');
  if (wrap) {
    const bubbleCount = 30;
    for (let i = 0; i < bubbleCount; i++) {
      const bubble = document.createElement('div');
      bubble.classList.add('bubble');
      const size = Math.random() * 60 + 20;
      bubble.style.width = size + 'px';
      bubble.style.height = size + 'px';
      bubble.style.left = Math.random() * 100 + '%';
      bubble.style.top = Math.random() * 100 + '%';
      bubble.style.animationDuration = Math.random() * 6 + 6 + 's';
      wrap.appendChild(bubble);
    }
  }

  // blob cursor effect (if present)
  const blobs = document.querySelectorAll('.main > div');
  if (blobs.length) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });

    blobs.forEach((blob, i) => {
      let x = mouseX, y = mouseY;
      function animate() {
        x += (mouseX - x) * Math.max(0.02, (0.1 - i * 0.02));
        y += (mouseY - y) * Math.max(0.02, (0.1 - i * 0.02));
        blob.style.transform = `translate(${x}px, ${y}px)`;
        requestAnimationFrame(animate);
      }
      animate();
    });
  }

  // product image hover behavior
  const images = document.querySelectorAll('.produk-card-img');
  if (images.length) {
    images.forEach(img => {
      img.addEventListener('mouseenter', () => {
        images.forEach(other => other.classList.add('dim'));
        img.classList.remove('dim'); img.classList.add('active');
      });
      img.addEventListener('mouseleave', () => {
        images.forEach(other => other.classList.remove('dim', 'active'));
      });
    });
  }

  // feather icons
  if (typeof feather !== 'undefined') feather.replace();

  // ensure each skill-item has a percent + bar and animate when visible
  const items = document.querySelectorAll('.skill-item');
  items.forEach(it => {
    const target = Math.max(0, Math.min(100, Number(it.dataset.percent || 0)));
    let prog = it.querySelector('.skill-progress');
    if (!prog) {
      prog = document.createElement('div'); prog.className = 'skill-progress'; prog.setAttribute('aria-hidden','false');
      const pct = document.createElement('div'); pct.className = 'percent'; pct.textContent = target + '%';
      const bar = document.createElement('div'); bar.className = 'bar'; bar.setAttribute('role','progressbar');
      bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.setAttribute('aria-valuenow','0');
      const fill = document.createElement('div'); fill.className = 'fill'; fill.style.width = '0%';
      bar.appendChild(fill); prog.appendChild(pct); prog.appendChild(bar); it.appendChild(prog);
    } else {
      let pct = prog.querySelector('.percent'); if (!pct) { pct = document.createElement('div'); pct.className = 'percent'; prog.insertBefore(pct, prog.firstChild); }
      pct.textContent = target + '%';
      let bar = prog.querySelector('.bar');
      if (!bar) { bar = document.createElement('div'); bar.className = 'bar'; bar.setAttribute('role','progressbar'); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.setAttribute('aria-valuenow','0'); const fill = document.createElement('div'); fill.className = 'fill'; fill.style.width = '0%'; bar.appendChild(fill); prog.appendChild(bar); }
      else { let fill = bar.querySelector('.fill'); if (!fill) { fill = document.createElement('div'); fill.className = 'fill'; fill.style.width = '0%'; bar.appendChild(fill); } else { fill.style.width = '0%'; } bar.setAttribute('aria-valuenow','0'); }
    }
  });

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target; if (el.dataset.animated) { obs.unobserve(el); return; } el.dataset.animated = '1';
      const target = Math.max(0, Math.min(100, Number(el.dataset.percent || 0)));
      const fill = el.querySelector('.skill-progress .fill');
      const bar = el.querySelector('.skill-progress .bar');
      const pct = el.querySelector('.skill-progress .percent');
      const duration = 900; const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = Math.round(eased * target);
        if (fill) fill.style.width = cur + '%'; if (bar) bar.setAttribute('aria-valuenow', cur); if (pct) pct.textContent = cur + '%';
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.2 });

  items.forEach(it => {
    const bar = it.querySelector('.skill-progress .bar');
    const pct = it.querySelector('.skill-progress .percent');
    if (bar) bar.setAttribute('aria-valuenow', 0);
    if (pct) pct.textContent = '0%';
    io.observe(it);
  });

  // Image Modal Functionality
  const sertifImages = document.querySelectorAll('.sertif-image');
  const imageModal = document.getElementById('imageModal');
  const closeBtn = document.querySelector('.image-modal-close');
  const modalContent = document.querySelector('.image-modal-content');
  let currentZoom = 1;

  if (sertifImages.length && imageModal) {
    sertifImages.forEach(img => {
      img.addEventListener('click', () => {
        modalContent.src = img.src; // Set modal image to clicked image
        imageModal.classList.add('active');
        currentZoom = 1;
        modalContent.style.transform = 'scale(1)';
      });
    });

    closeBtn.addEventListener('click', () => {
      imageModal.classList.remove('active');
    });

    imageModal.addEventListener('click', (e) => {
      if (e.target === imageModal) {
        imageModal.classList.remove('active');
      }
    });

    // Click to zoom
    modalContent.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentZoom === 1) {
        currentZoom = 2;
      } else {
        currentZoom = 1;
      }
      modalContent.style.transform = `scale(${currentZoom})`;
      modalContent.style.cursor = currentZoom > 1 ? 'zoom-out' : 'zoom-in';
    });

    // Zoom functionality with mouse wheel
    imageModal.addEventListener('wheel', (e) => {
      if (imageModal.classList.contains('active')) {
        e.preventDefault();
        const zoomSpeed = 0.1;
        currentZoom += e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
        currentZoom = Math.max(1, Math.min(currentZoom, 3));
        modalContent.style.transform = `scale(${currentZoom})`;
        modalContent.style.cursor = currentZoom > 1 ? 'zoom-out' : 'zoom-in';
      }
    }, { passive: false });

    // Touch zoom (pinch)
    let touchDistance = 0;
    imageModal.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchDistance = Math.sqrt(dx * dx + dy * dy);
      }
    });

    imageModal.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const newDistance = Math.sqrt(dx * dx + dy * dy);
        const scale = newDistance / touchDistance;
        currentZoom = Math.max(1, Math.min(currentZoom * scale, 3));
        modalContent.style.transform = `scale(${currentZoom})`;
        modalContent.style.cursor = currentZoom > 1 ? 'zoom-out' : 'zoom-in';
        touchDistance = newDistance;
      }
    });
  }
});
