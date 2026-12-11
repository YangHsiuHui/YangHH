(() => {
  'use strict';

  const slides = Array.from(document.querySelectorAll('#slideStage .slide'));
  const total = slides.length;
  if (total === 0) return;

  const counterEl = document.getElementById('slideCounter');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const thumbStrip = document.getElementById('thumbStrip');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const playBtn = document.getElementById('playBtn');
  const fsBtn = document.getElementById('fsBtn');
  const deckShell = document.getElementById('deckShell');

  let currentIndex = 0;
  let timerId = null;
  const AUTO_INTERVAL_MS = 5000;

  // 使用純 DOM API 建立縮圖導覽按鈕，杜絕 innerHTML 注入風險
  const thumbButtons = [];
  if (thumbStrip) {
    const fragment = document.createDocumentFragment();
    slides.forEach((slide, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn' + (idx === 0 ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      const rawTitle = slide.getAttribute('data-title');
      btn.textContent = rawTitle ? rawTitle : `第 ${idx + 1} 頁`;
      btn.addEventListener('click', () => {
        stopAutoPlay();
        goToSlide(idx);
      });
      fragment.appendChild(btn);
      thumbButtons.push(btn);
    });
    thumbStrip.appendChild(fragment);
  }

  function goToSlide(targetIdx) {
    if (!Number.isInteger(targetIdx)) return;
    const normalized = ((targetIdx % total) + total) % total;

    slides.forEach((slide, idx) => {
      const isCurrent = idx === normalized;
      slide.classList.toggle('active', isCurrent);
      slide.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
    });

    thumbButtons.forEach((btn, idx) => {
      const isCurrent = idx === normalized;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      if (isCurrent) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    currentIndex = normalized;
    const pageNum = currentIndex + 1;

    if (counterEl) {
      counterEl.textContent = `第 ${pageNum} / ${total} 頁`;
    }
    if (progressBar) {
      progressBar.setAttribute('aria-valuemax', String(total));
      progressBar.setAttribute('aria-valuenow', String(pageNum));
    }
    if (progressFill) {
      const pct = ((pageNum / total) * 100).toFixed(2);
      progressFill.style.width = `${pct}%`;
    }
  }

  function startAutoPlay() {
    if (timerId !== null) return;
    timerId = window.setInterval(() => {
      goToSlide(currentIndex + 1);
    }, AUTO_INTERVAL_MS);
    if (playBtn) {
      playBtn.classList.add('active');
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.textContent = '⏸ 暫停播放';
    }
  }

  function stopAutoPlay() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (playBtn) {
      playBtn.classList.remove('active');
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = '▶ 自動播放';
    }
  }

  function toggleAutoPlay() {
    if (timerId === null) {
      startAutoPlay();
    } else {
      stopAutoPlay();
    }
  }

  function toggleFullscreen() {
    if (!deckShell) return;
    const entering = !deckShell.classList.contains('is-fullscreen');
    deckShell.classList.toggle('is-fullscreen', entering);
    if (fsBtn) {
      fsBtn.classList.toggle('active', entering);
      fsBtn.setAttribute('aria-pressed', entering ? 'true' : 'false');
      fsBtn.textContent = entering ? '✕ 退出全螢幕' : '⛶ 全螢幕';
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      goToSlide(currentIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      goToSlide(currentIndex + 1);
    });
  }

  if (playBtn) {
    playBtn.addEventListener('click', toggleAutoPlay);
  }

  if (fsBtn) {
    fsBtn.addEventListener('click', toggleFullscreen);
  }

  // 鍵盤操作支援（排除表單輸入元素）
  document.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName ? event.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowLeft') {
      stopAutoPlay();
      goToSlide(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      stopAutoPlay();
      goToSlide(currentIndex + 1);
    } else if (event.key === 'Escape' && deckShell && deckShell.classList.contains('is-fullscreen')) {
      toggleFullscreen();
    }
  });

  // 初始化第一頁無障礙狀態
  goToSlide(0);
})();
