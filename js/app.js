// js/app.js

document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initScrollAnimations();
  initCounters();
  loadDynamicContent();
  initTestimonialSlider();
  initContactForm();
  setYear();
});

/* Navigation toggle */
function initNavToggle() {
  const nav = document.getElementById("mainNav");
  const toggle = document.getElementById("navToggle");

  toggle.addEventListener("click", () => {
    nav.classList.toggle("nav--open");
    toggle.classList.toggle("nav-toggle--open");
  });

  // Close nav when clicking a link (mobile)
  nav.querySelectorAll(".nav__link").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("nav--open");
      toggle.classList.remove("nav-toggle--open");
    });
  });
}

/* Scroll-based animations */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".fade-in-up").forEach(el => observer.observe(el));
}

/* Animated counters in hero */
function initCounters() {
  const counters = document.querySelectorAll(".hero-stat__number");
  const speed = 130; // lower is faster

  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute("data-count"), 10);
    let current = 0;
    const increment = Math.max(1, Math.floor(target / speed));

    const update = () => {
      current += increment;
      if (current >= target) {
        current = target;
      } else {
        requestAnimationFrame(update);
      }
      counter.textContent = current;
    };

    requestAnimationFrame(update);
  });
}

/* Load dynamic content from backend */
async function loadDynamicContent() {
  try {
    // Programs
    const programsRes = await fetch("/api/programs");
    const programs = await programsRes.json();
    renderPrograms(programs);
    setHighlightProgram(programs);

    // Trainers
    const trainersRes = await fetch("/api/trainers");
    const trainers = await trainersRes.json();
    renderTrainers(trainers);

    // Testimonials
    const testimonialsRes = await fetch("/api/testimonials");
    const testimonials = await testimonialsRes.json();
    setupTestimonials(testimonials);
  } catch (err) {
    console.error("Error loading content:", err);
  }
}

function renderPrograms(programs) {
  const grid = document.getElementById("programsGrid");
  grid.innerHTML = "";

  programs.forEach(program => {
    const card = document.createElement("article");
    card.className = "card card--program fade-in-up";

    card.innerHTML = `
      <h3>${program.name}</h3>
      <p class="card__meta">${program.level} • ${program.duration}</p>
      <p>${program.description}</p>
    `;

    grid.appendChild(card);
  });
}

function renderTrainers(trainers) {
  const grid = document.getElementById("trainersGrid");
  grid.innerHTML = "";

  trainers.forEach(trainer => {
    const card = document.createElement("article");
    card.className = "card card--trainer fade-in-up";

    card.innerHTML = `
      <h3>${trainer.name}</h3>
      <p class="card__meta">${trainer.specialty}</p>
      <p><strong>Experience:</strong> ${trainer.experience}</p>
      <p>${trainer.bio}</p>
    `;

    grid.appendChild(card);
  });
}

/* Highlight program in hero card */
function setHighlightProgram(programs) {
  if (!programs || !programs.length) return;
  // Simple choice: random program
  const randomIndex = Math.floor(Math.random() * programs.length);
  const highlight = programs[randomIndex];

  const titleEl = document.getElementById("highlightProgram");
  const metaEl = document.getElementById("highlightMeta");

  titleEl.textContent = highlight.name;
  metaEl.textContent = `${highlight.level} • ${highlight.duration}`;
}

/* Testimonials slider */
let testimonialState = {
  current: 0,
  items: [],
  autoTimer: null
};

function setupTestimonials(testimonials) {
  testimonialState.items = testimonials || [];
  renderTestimonialSlides();
  initTestimonialSliderControls();
  startAutoSlide();
}

function renderTestimonialSlides() {
  const track = document.getElementById("testimonialTrack");
  const dotsContainer = document.getElementById("testimonialDots");

  track.innerHTML = "";
  dotsContainer.innerHTML = "";

  testimonialState.items.forEach((item, index) => {
    const slide = document.createElement("div");
    slide.className = "testimonial-slide";

    slide.innerHTML = `
      <p class="testimonial-slide__quote">“${item.message}”</p>
      <div class="testimonial-slide__meta">
        <span class="testimonial-slide__name">${item.name}</span> •
        <span class="testimonial-slide__role">${item.role}</span>
        <div class="testimonial-slide__rating">
          ${"★".repeat(item.rating)}${"☆".repeat(5 - item.rating)}
        </div>
      </div>
    `;

    track.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "slider-dot" + (index === 0 ? " slider-dot--active" : "");
    dot.setAttribute("aria-label", `Go to testimonial ${index + 1}`);
    dot.addEventListener("click", () => {
      goToTestimonial(index);
      restartAutoSlide();
    });
    dotsContainer.appendChild(dot);
  });

  updateTestimonialPosition();
}

function initTestimonialSlider() {
  // Placeholder – real setup occurs after data loaded
}

function initTestimonialSliderControls() {
  const prev = document.getElementById("prevTestimonial");
  const next = document.getElementById("nextTestimonial");

  prev.addEventListener("click", () => {
    changeTestimonial(-1);
    restartAutoSlide();
  });

  next.addEventListener("click", () => {
    changeTestimonial(1);
    restartAutoSlide();
  });
}

function changeTestimonial(direction) {
  const count = testimonialState.items.length;
  if (!count) return;

  testimonialState.current =
    (testimonialState.current + direction + count) % count;

  updateTestimonialPosition();
  updateDots();
}

function goToTestimonial(index) {
  testimonialState.current = index;
  updateTestimonialPosition();
  updateDots();
}

function updateTestimonialPosition() {
  const track = document.getElementById("testimonialTrack");
  const offset = -testimonialState.current * 100;
  track.style.transform = `translateX(${offset}%)`;
}

function updateDots() {
  const dots = document.querySelectorAll(".slider-dot");
  dots.forEach((dot, index) => {
    dot.classList.toggle("slider-dot--active", index === testimonialState.current);
  });
}

function startAutoSlide() {
  if (testimonialState.autoTimer) clearInterval(testimonialState.autoTimer);
  testimonialState.autoTimer = setInterval(() => {
    changeTestimonial(1);
  }, 7000);
}

function restartAutoSlide() {
  startAutoSlide();
}

/* Contact form validation & submission */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    statusEl.textContent = "";
    const isValid = validateForm(form);

    if (!isValid) return;

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      statusEl.textContent = "Sending...";
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        statusEl.textContent = "Thanks! We’ll get back to you shortly.";
        statusEl.style.color = "#02e1ba";
        form.reset();
      } else {
        throw new Error(data.message || "Something went wrong.");
      }
    } catch (err) {
      statusEl.textContent =
        "Sorry, something went wrong. Please try again later.";
      statusEl.style.color = "#ff7b7b";
    }
  });
}

function validateForm(form) {
  let valid = true;

  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const phoneInput = form.querySelector("#phone");
  const messageInput = form.querySelector("#message");

  clearError("name");
  clearError("email");
  clearError("phone");
  clearError("message");

  if (!nameInput.value.trim()) {
    setError("name", "Please enter your name.");
    valid = false;
  }

  const emailVal = emailInput.value.trim();
  if (!emailVal) {
    setError("email", "Please enter your email.");
    valid = false;
  } else if (!/^\S+@\S+\.\S+$/.test(emailVal)) {
    setError("email", "Please enter a valid email address.");
    valid = false;
  }

  const phoneVal = phoneInput.value.trim();
  if (!phoneVal) {
    setError("phone", "Please enter your phone number.");
    valid = false;
  } else if (!/^[0-9+\-\s]{7,15}$/.test(phoneVal)) {
    setError("phone", "Please enter a valid phone number.");
    valid = false;
  }

  if (!messageInput.value.trim()) {
    setError("message", "Please tell us a bit about your goal.");
    valid = false;
  }

  return valid;
}

function setError(field, message) {
  const errorEl = document.querySelector(`[data-error-for="${field}"]`);
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearError(field) {
  const errorEl = document.querySelector(`[data-error-for="${field}"]`);
  if (errorEl) {
    errorEl.textContent = "";
  }
}

/* Footer year */
function setYear() {
  const yearEl = document.getElementById("year");
  yearEl.textContent = new Date().getFullYear();
}
