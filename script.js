const header = document.querySelector("[data-header]");
const progress = document.querySelector(".scroll-progress");
const menuToggle = document.querySelector("[data-menu-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const navLinks = [...document.querySelectorAll("[data-nav-link]")];
const sections = [...document.querySelectorAll("[data-section]")];
const revealItems = [...document.querySelectorAll(".reveal")];
const counters = [...document.querySelectorAll("[data-counter]")];
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function updateScrollUI() {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const amount = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
  progress.style.width = `${amount}%`;
  header.classList.toggle("scrolled", scrollTop > 18);
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  mobileMenu.classList.toggle("open", !open);
  document.body.classList.toggle("menu-open", !open);
});

mobileMenu.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("open");
    document.body.classList.remove("menu-open");
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const activeObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  },
  { rootMargin: "-30% 0px -55% 0px", threshold: [0.2, 0.5, 0.8] }
);

sections.forEach((section) => {
  if (section.id) activeObserver.observe(section);
});

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.counter);
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progressAmount = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progressAmount, 3);
        element.textContent = Math.round(target * eased);

        if (progressAmount < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      counterObserver.unobserve(element);
    });
  },
  { threshold: 0.55 }
);

counters.forEach((counter) => counterObserver.observe(counter));

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    document.querySelectorAll(".project-card").forEach((card) => {
      const matches = filter === "all" || card.dataset.category.includes(filter);
      card.classList.toggle("hidden", !matches);
    });
  });
});

const testimonials = [...document.querySelectorAll("[data-testimonial]")];
const carouselPrev = document.querySelector("[data-carousel-prev]");
const carouselNext = document.querySelector("[data-carousel-next]");
let testimonialIndex = 0;

function showTestimonial(nextIndex) {
  testimonials[testimonialIndex].classList.remove("active");
  testimonialIndex = (nextIndex + testimonials.length) % testimonials.length;
  testimonials[testimonialIndex].classList.add("active");
}

if (testimonials.length && carouselPrev && carouselNext) {
  carouselPrev.addEventListener("click", () => showTestimonial(testimonialIndex - 1));
  carouselNext.addEventListener("click", () => showTestimonial(testimonialIndex + 1));
  setInterval(() => showTestimonial(testimonialIndex + 1), 6500);
}

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.body.classList.add("has-cursor");
  let dotX = 0;
  let dotY = 0;
  let ringX = 0;
  let ringY = 0;

  window.addEventListener("mousemove", (event) => {
    dotX = event.clientX;
    dotY = event.clientY;
    cursorDot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
  });

  function animateCursor() {
    ringX += (dotX - ringX) * 0.18;
    ringY += (dotY - ringY) * 0.18;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }

  animateCursor();

  document.querySelectorAll("a, button, .project-card, .service-card").forEach((item) => {
    item.addEventListener("mouseenter", () => document.body.classList.add("cursor-active"));
    item.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));
  });

  document.querySelectorAll(".magnetic").forEach((item) => {
    item.addEventListener("mousemove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
      item.style.transform = `translate(${x}px, ${y}px)`;
    });

    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
    });
  });
}

window.addEventListener(
  "scroll",
  () => {
    const scrollTop = window.scrollY;
    document.querySelectorAll("[data-parallax]").forEach((item) => {
      const rect = item.getBoundingClientRect();
      const speed = 0.035;
      const offset = (rect.top - window.innerHeight / 2) * speed;
      item.style.transform = `translateY(${clamp(offset, -22, 22)}px)`;
    });
  },
  { passive: true }
);
