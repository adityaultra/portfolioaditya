import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createIcons, Menu, ArrowUp, X } from 'lucide';

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initialize Lucide Icons
createIcons({
  icons: {
    Menu,
    ArrowUp,
    X
  }
});

// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// Custom Cursor using GSAP for high performance
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

if (cursorDot && cursorOutline) {
  // Set initial alignment via GSAP transform percentages
  gsap.set(cursorDot, { xPercent: -50, yPercent: -50 });
  gsap.set(cursorOutline, { xPercent: -50, yPercent: -50 });

  // Create ultra-fast quickTo setters for GPU-accelerated translate position updates
  const setDotX = gsap.quickTo(cursorDot, "x", { duration: 0.08, ease: "power3.out" });
  const setDotY = gsap.quickTo(cursorDot, "y", { duration: 0.08, ease: "power3.out" });
  const setOutlineX = gsap.quickTo(cursorOutline, "x", { duration: 0.35, ease: "power3.out" });
  const setOutlineY = gsap.quickTo(cursorOutline, "y", { duration: 0.35, ease: "power3.out" });

  window.addEventListener('mousemove', (e) => {
    setDotX(e.clientX);
    setDotY(e.clientY);
    setOutlineX(e.clientX);
    setOutlineY(e.clientY);
  });

  // Cursor hover effects
  const hoverTargets = document.querySelectorAll('a, button, .project-card, .timeline-item');
  hoverTargets.forEach(target => {
    target.addEventListener('mouseenter', () => {
      gsap.to(cursorOutline, {
        width: 60,
        height: 60,
        backgroundColor: 'rgba(245, 245, 245, 0.1)',
        duration: 0.3,
        overwrite: "auto"
      });
    });
    target.addEventListener('mouseleave', () => {
      gsap.to(cursorOutline, {
        width: 40,
        height: 40,
        backgroundColor: 'transparent',
        duration: 0.3,
        overwrite: "auto"
      });
    });
  });
}

// Nav Transparency on Scroll
const nav = document.querySelector('.site-nav');
lenis.on('scroll', (e) => {
  if (e.scroll > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// Hero Image Sequence Animation
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  render();
});

const frameCount = 5;
const images = [];
const imageSeq = { frame: 0 };

// Preload Images
const currentFrame = index => `/assets/hero_image_${index + 1}.jpeg`;

for (let i = 0; i < frameCount; i++) {
  const img = new Image();
  img.src = currentFrame(i);
  images.push(img);
}

// Initial Render (cached-safe loading check)
if (images[0]) {
  if (images[0].complete) {
    render();
  } else {
    images[0].onload = render;
  }
}

function render() {
  const img = images[imageSeq.frame];
  if(!img || !img.complete) return;
  
  const hRatio = canvas.width / img.width;
  const vRatio = canvas.height / img.height;
  const ratio = Math.max(hRatio, vRatio);
  const centerShift_x = (canvas.width - img.width * ratio) / 2;
  const centerShift_y = (canvas.height - img.height * ratio) / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(img, 0, 0, img.width, img.height, centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
}

// ScrollTrigger for Image Sequence
gsap.to(imageSeq, {
  frame: frameCount - 1,
  snap: "frame",
  ease: "none",
  scrollTrigger: {
    trigger: ".hero-section",
    start: "top top",
    end: "bottom bottom",
    scrub: 1, // Smooth interpolation
  },
  onUpdate: render
});

// ScrollTrigger to fade out hero text content as user scrolls down
gsap.to('.hero-content', {
  scrollTrigger: {
    trigger: ".hero-section",
    start: "top top",
    end: "bottom 80%",
    scrub: true,
  },
  opacity: 0,
  y: -60,
  ease: "none"
});

// General Fade Up Animations
gsap.utils.toArray('.fade-up').forEach(element => {
  gsap.to(element, {
    scrollTrigger: {
      trigger: element,
      start: "top 85%",
      toggleActions: "play none none reverse"
    },
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out"
  });
});

// Project Detail Modal Logic
const modal = document.getElementById('project-modal');
const closeModal = document.getElementById('close-modal');
const projectCards = document.querySelectorAll('.project-card');

const modalHeroImg = document.getElementById('modal-hero-img');
const modalTitle = document.getElementById('modal-title');
const modalLocation = document.getElementById('modal-location');
const modalContext = document.getElementById('modal-context');
const modalTools = document.getElementById('modal-tools');
const modalDesc = document.getElementById('modal-desc');

projectCards.forEach(card => {
  card.addEventListener('click', () => {
    // Populate Modal Data
    const imgSrc = card.querySelector('.project-img').src;
    const title = card.querySelector('.project-name').innerText;
    const location = card.getAttribute('data-location') || '';
    const context = card.getAttribute('data-context') || '';
    const tools = card.getAttribute('data-tools') || '';
    const desc = card.getAttribute('data-desc') || '';

    modalHeroImg.src = imgSrc;
    modalTitle.innerText = title;
    if (modalLocation) modalLocation.innerText = location;
    if (modalContext) modalContext.innerText = context;
    if (modalTools) modalTools.innerText = tools;
    if (modalDesc) modalDesc.innerText = desc;

    // Show Modal
    modal.classList.add('active');
    lenis.stop(); // Stop background scrolling
  });
});

closeModal.addEventListener('click', () => {
  modal.classList.remove('active');
  lenis.start(); // Resume background scrolling
});
