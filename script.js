/* =====================================================
   MERVIN R — VLSI PORTFOLIO — script.js
   Loader · Chip Canvas · Cursor · Transitions · Effects
   ===================================================== */

'use strict';

/* =========================================
   SVG Gradient for Ring Progress Bars
   ========================================= */
(function injectSVGDefs() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'svg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
        <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#C9A84C"/>
                <stop offset="100%" style="stop-color:#E6C875"/>
            </linearGradient>
        </defs>
    `;
    document.body.prepend(svg);
})();

/* =========================================
   Utility
   ========================================= */
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =========================================
   Loader
   ========================================= */
const loader = qs('#loader');

window.addEventListener('load', () => {
    // Give progress bar time to finish visually
    setTimeout(() => {
        loader.classList.add('fade-out');
        setTimeout(() => {
            loader.style.display = 'none';
            // Trigger hero reveals after loader
            triggerHeroReveals();
        }, 700);
    }, 2400);
});

function triggerHeroReveals() {
    qsa('.hero-section .reveal').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 120);
    });
    // Animate hero stats
    animateStats();
}

/* =========================================
   Chip Circuit Canvas Background
   ========================================= */
(function initChipCanvas() {
    const canvas = qs('#chip-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H, nodes = [], traces = [];

    const BLUE = 'rgba(0, 102, 255,';
    const CYAN = 'rgba(0, 212, 255,';

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        buildGraph();
    }

    function buildGraph() {
        nodes = [];
        traces = [];
        const cols = Math.floor(W / 80);
        const rows = Math.floor(H / 80);

        for (let r = 0; r <= rows; r++) {
            for (let c = 0; c <= cols; c++) {
                if (Math.random() > 0.55) {
                    nodes.push({
                        x: c * 80 + Math.random() * 20 - 10,
                        y: r * 80 + Math.random() * 20 - 10,
                        r: Math.random() * 2.5 + 1,
                        alpha: Math.random() * 0.6 + 0.2,
                        pulse: Math.random() * Math.PI * 2,
                        speed: (Math.random() * 0.01 + 0.005),
                        color: Math.random() > 0.5 ? BLUE : CYAN,
                        active: false,
                        signal: null,
                    });
                }
            }
        }

        // Connect nearby nodes with traces
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120 && Math.random() > 0.6) {
                    traces.push({
                        from: i, to: j,
                        alpha: Math.random() * 0.25 + 0.05,
                        color: Math.random() > 0.5 ? BLUE : CYAN,
                        signal: null,
                        signalPos: 0,
                    });
                }
            }
        }
    }

    let animFrame;
    function draw() {
        ctx.clearRect(0, 0, W, H);
        const t = Date.now() * 0.001;

        // Draw traces
        traces.forEach(trace => {
            const a = nodes[trace.from];
            const b = nodes[trace.to];
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);

            // Manhattan routing (right angle traces like PCB)
            if (Math.random() > 0.999) {
                // Occasionally fire a signal
                trace.signal = 0;
            }

            ctx.lineTo(b.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = trace.color + trace.alpha + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();

            // Animate signal on trace
            if (trace.signal !== null) {
                trace.signal += 0.015;
                const progress = trace.signal;
                if (progress > 1) {
                    trace.signal = null;
                } else {
                    // Signal dot moving along L-path
                    let sx, sy;
                    const midX = b.x;
                    const midY = a.y;
                    const leg1 = Math.abs(midX - a.x);
                    const leg2 = Math.abs(b.y - midY);
                    const total = leg1 + leg2;
                    const dist = progress * total;
                    if (dist <= leg1) {
                        sx = a.x + (dist / leg1) * (midX - a.x);
                        sy = a.y;
                    } else {
                        sx = midX;
                        sy = midY + ((dist - leg1) / leg2) * (b.y - midY);
                    }
                    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 6);
                    grad.addColorStop(0, trace.color + '1)');
                    grad.addColorStop(1, trace.color + '0)');
                    ctx.beginPath();
                    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
                    ctx.fillStyle = grad;
                    ctx.fill();
                }
            }
        });

        // Draw nodes
        nodes.forEach(node => {
            node.pulse += node.speed;
            const pulse = Math.sin(node.pulse) * 0.3 + 0.7;
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.r * pulse, 0, Math.PI * 2);
            ctx.fillStyle = node.color + (node.alpha * pulse) + ')';
            ctx.fill();

            // Occasional glow
            if (Math.sin(node.pulse * 0.5) > 0.9) {
                const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 12);
                glow.addColorStop(0, node.color + '0.3)');
                glow.addColorStop(1, node.color + '0)');
                ctx.beginPath();
                ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();
            }
        });

        animFrame = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', () => { clearTimeout(window._resizeTimer); window._resizeTimer = setTimeout(resize, 200); });
    resize();
    draw();
})();




/* =========================================
   Navbar scroll + active link
   ========================================= */
const navbar = qs('#navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    updateActiveNav();
});

function updateActiveNav() {
    const sections = qsa('section[id]');
    let current = '';

    sections.forEach(section => {
        const top = section.offsetTop - 150;
        if (window.scrollY >= top) {
            current = section.getAttribute('id');
        }
    });

    qsa('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === current) {
            link.classList.add('active');
        }
    });
}

/* =========================================
   Mobile Menu
   ========================================= */
const mobileMenuBtn = qs('#mobileMenuBtn');
const navLinks = qs('#navLinks');

if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('mobile-open');
        mobileMenuBtn.classList.toggle('open');
    });

    qsa('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('mobile-open');
            mobileMenuBtn.classList.remove('open');
        });
    });
}

/* =========================================
   Page Transition Effect on Nav Links
   ========================================= */
const ptOverlay = qs('#page-transition');

function triggerTransition(callback) {
    if (!ptOverlay) { callback && callback(); return; }

    ptOverlay.classList.add('active');

    setTimeout(() => {
        callback && callback();
    }, 350);

    setTimeout(() => {
        ptOverlay.classList.remove('active');
        ptOverlay.classList.add('exit');
        setTimeout(() => ptOverlay.classList.remove('exit'), 600);
    }, 700);
}

// Intercept anchor links for smooth transitions
qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const target = link.getAttribute('href');
        if (target === '#') return;

        const targetEl = qs(target);
        if (!targetEl) return;

        e.preventDefault();

        triggerTransition(() => {
            targetEl.scrollIntoView({ behavior: 'instant' });
            setTimeout(() => window.scrollTo({ top: targetEl.offsetTop, behavior: 'smooth' }), 50);
        });
    });
});

/* =========================================
   Scroll Reveal (Intersection Observer)
   ========================================= */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');

        // Trigger skill bar animations
        entry.target.querySelectorAll('.bar-fill').forEach(bar => {
            bar.classList.add('animate');
        });

        // Trigger CGPA bar
        entry.target.querySelectorAll('.cgpa-bar').forEach(bar => {
            bar.classList.add('animate');
        });

        // Trigger ring fills
        entry.target.querySelectorAll('.ring-fill').forEach(ring => {
            animateRingFill(ring);
        });

        revealObserver.unobserve(entry.target);
    });
}, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
});

// Also observe skill categories and individual cards directly
qsa('.reveal, .skill-cat, .skill-chip-card, .project-card, .timeline-node, .cert-card, .about-info-card, .edu-courses').forEach(el => {
    if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
    }
    revealObserver.observe(el);
});

/* =========================================
   Ring Progress Fill Animation
   ========================================= */
function animateRingFill(circle) {
    const pct = parseFloat(circle.getAttribute('data-pct')) || 0;
    const circumference = 2 * Math.PI * 32; // r=32
    const offset = circumference - (pct / 100) * circumference;

    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = circumference;
    circle.style.stroke = 'url(#ringGrad)';

    requestAnimationFrame(() => {
        circle.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(0.16, 1, 0.3, 1)';
        circle.style.strokeDashoffset = offset;
    });
}

// Observe skill chip cards for ring animation
const ringObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.ring-fill').forEach(animateRingFill);
        entry.target.querySelectorAll('.bar-fill').forEach(bar => bar.classList.add('animate'));
        ringObserver.unobserve(entry.target);
    });
}, { threshold: 0.2 });

qsa('.skill-chip-card, .skill-cat').forEach(el => ringObserver.observe(el));

/* =========================================
   Animated Stat Numbers (Hero)
   ========================================= */
function animateStats() {
    qsa('.stat-val[data-target]').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        const duration = 1800;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target);
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = target;
        }

        requestAnimationFrame(update);
    });
}

/* =========================================
   Glow Keywords — Initial page load blink
   ========================================= */
window.addEventListener('load', () => {
    // Light up all keywords on page sequentially
    const keywords = qsa('.glow-keyword');

    keywords.forEach((kw, i) => {
        setTimeout(() => {
            kw.classList.add('lit');
            setTimeout(() => kw.classList.remove('lit'), 1200);
        }, 3000 + i * 200);
    });
});

/* =========================================
   Magnetic Button Effect
   ========================================= */
qsa('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const strength = 0.25;
        btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });

    btn.addEventListener('mouseleave', () => {
        btn.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
        btn.style.transform = 'translate(0, 0)';
        setTimeout(() => btn.style.transition = '', 500);
    });

    btn.addEventListener('mouseenter', () => {
        btn.style.transition = 'none';
    });
});

/* =========================================
   Contact Form
   ========================================= */
const contactForm = qs('#contactForm');
const submitBtn = qs('#submitBtn');

if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', async e => {
        e.preventDefault();

        // Validate fields
        const name = contactForm.querySelector('[name="name"]').value.trim();
        const email = contactForm.querySelector('[name="email"]').value.trim();
        const subject = contactForm.querySelector('[name="subject"]').value.trim();
        const message = contactForm.querySelector('[name="message"]').value.trim();

        if (!name || !email || !subject || !message) {
            alert("Please fill out all required fields.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const originalHTML = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ph ph-circle-notch"></i> Sending...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';

        const formData = new FormData(contactForm);

        try {
            const response = await fetch('https://formsubmit.co/ajax/rmervin2005nkl@gmail.com', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                submitBtn.innerHTML = '<i class="ph ph-check-circle"></i> Message Sent!';
                submitBtn.style.opacity = '1';
                submitBtn.style.background = 'linear-gradient(135deg, #059669, #10b981)';
                contactForm.reset();
                
                setTimeout(() => {
                    submitBtn.innerHTML = originalHTML;
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                }, 3500);
            } else {
                // FormSubmit might fail if it's the first time and needs activation
                contactForm.submit();
            }
        } catch (error) {
            console.error('Error:', error);
            // Fallback to standard submission on network error
            contactForm.submit();
        }
    });
}

/* =========================================
   Footer Year
   ========================================= */
const yearEl = qs('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* =========================================
   Keyword Hover Glow on Hover
   ========================================= */
qsa('.glow-keyword').forEach(kw => {
    kw.addEventListener('mouseenter', () => kw.classList.add('lit'));
    kw.addEventListener('mouseleave', () => kw.classList.remove('lit'));
});

/* =========================================
   Tool Tag Hover Ripple
   ========================================= */
qsa('.tool-tag').forEach(tag => {
    tag.addEventListener('click', e => {
        const ripple = document.createElement('span');
        ripple.style.cssText = `
            position:absolute; border-radius:50%;
            background:rgba(0,212,255,0.3);
            width:100px; height:100px;
            top:${e.offsetY - 50}px; left:${e.offsetX - 50}px;
            transform:scale(0); animation:ripple 0.5s ease-out;
            pointer-events:none;
        `;
        tag.style.position = 'relative';
        tag.style.overflow = 'hidden';
        tag.appendChild(ripple);
        setTimeout(() => ripple.remove(), 500);
    });
});

// Inject ripple keyframe
const rippleStyle = document.createElement('style');
rippleStyle.textContent = '@keyframes ripple { to { transform: scale(3); opacity: 0; } }';
document.head.appendChild(rippleStyle);

/* =========================================
   Smooth Scroll polyfill override for
   transitions (already handled above)
   ========================================= */
document.querySelectorAll('.scroll-cue').forEach(cue => {
    cue.addEventListener('click', () => {
        const about = qs('#about');
        if (about) about.scrollIntoView({ behavior: 'smooth' });
    });
    cue.style.cursor = 'pointer';
});

/* =========================================
   Active section highlight in nav on load
   ========================================= */
updateActiveNav();
