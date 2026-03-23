(() => {
    'use strict';

    // === Image pairs (before, after) from img1-img10 ===
    const pairs = [
        { before: 'images/img1.png', after: 'images/img2.png' },
        { before: 'images/img3.png', after: 'images/img4.png' },
        { before: 'images/img5.png', after: 'images/img6.png' },
        { before: 'images/img7.png', after: 'images/img8.png' },
        { before: 'images/img9.png', after: 'images/img10.png' },
    ];

    let currentPair = 0;
    let isDragging = false;
    let sliderPos = 50; // percentage

    // DOM
    const container = document.getElementById('comparisonContainer');
    const imageAfter = document.getElementById('imageAfter');
    const imageBefore = document.getElementById('imageBefore');
    const sliderLine = document.getElementById('sliderLine');
    const imgBefore = document.getElementById('imgBefore');
    const imgAfter = document.getElementById('imgAfter');
    const btnNext = document.getElementById('btnNext');
    const btnShare = document.getElementById('btnShare');
    const dots = document.querySelectorAll('.dot');

    // === Slider position update ===
    function setSliderPosition(pct) {
        pct = Math.max(0, Math.min(100, pct));
        sliderPos = pct;
        imageAfter.style.clipPath = `inset(0 0 0 ${pct}%)`;
        sliderLine.style.left = `${pct}%`;
    }

    // === Get pointer X percentage ===
    function getPointerPct(e) {
        const rect = container.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        return ((clientX - rect.left) / rect.width) * 100;
    }

    // === Mouse events ===
    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        setSliderPosition(getPointerPct(e));
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        setSliderPosition(getPointerPct(e));
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // === Touch events ===
    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        setSliderPosition(getPointerPct(e));
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        setSliderPosition(getPointerPct(e));
    }, { passive: false });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    // === Load pair ===
    function loadPair(index, animate = true) {
        currentPair = index;
        const pair = pairs[index];

        // Fade out
        imageBefore.classList.add('fading');
        imageAfter.classList.add('fading');

        setTimeout(() => {
            imgBefore.src = pair.before;
            imgAfter.src = pair.after;

            // Reset slider to center
            setSliderPosition(50);

            // Fade in
            imageBefore.classList.remove('fading');
            imageAfter.classList.remove('fading');

            // Update dots
            dots.forEach((d, i) => d.classList.toggle('active', i === index));

            // Auto-slide demo
            if (animate) {
                runAutoSlide();
            }
        }, 300);
    }

    // === Auto-slide animation ===
    function runAutoSlide() {
        const duration = 1200;
        const start = performance.now();
        const startPos = 50;

        function step(now) {
            const elapsed = now - start;
            const t = Math.min(elapsed / duration, 1);

            // Ease: slide right -> left -> center
            let pos;
            if (t < 0.33) {
                const p = t / 0.33;
                pos = startPos + (80 - startPos) * easeInOut(p);
            } else if (t < 0.66) {
                const p = (t - 0.33) / 0.33;
                pos = 80 + (20 - 80) * easeInOut(p);
            } else {
                const p = (t - 0.66) / 0.34;
                pos = 20 + (50 - 20) * easeInOut(p);
            }

            setSliderPosition(pos);

            if (t < 1 && !isDragging) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    function easeInOut(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    // === Next button ===
    btnNext.addEventListener('click', () => {
        const next = (currentPair + 1) % pairs.length;
        loadPair(next);
    });

    // === Dot click ===
    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const idx = parseInt(dot.dataset.pair, 10);
            if (idx !== currentPair) {
                loadPair(idx);
            }
        });
    });

    // === Share ===
    btnShare.addEventListener('click', () => {
        const text = '【筋肉ビフォーアフター】この変化ヤバい\uD83D\uDCAA #MuscleLove #ビフォーアフター';
        const url = window.location.href;
        const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        window.open(shareUrl, '_blank', 'noopener,noreferrer');
    });

    // === Init ===
    loadPair(0, true);
})();
