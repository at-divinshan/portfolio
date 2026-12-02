const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector(".theme-toggle");
const backToTop = document.querySelector(".back-to-top");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let themeTransitionTimer;

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

function updateThemeControl(theme) {
  const switchTo = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${switchTo} mode`);
  themeToggle.setAttribute("title", `Switch to ${switchTo} mode`);
  themeToggle.setAttribute("aria-pressed", String(theme === "light"));
  document.querySelector('meta[name="theme-color"]').content = theme === "light" ? "#f7f8fc" : "#090b14";
}

updateThemeControl(document.documentElement.dataset.theme);

themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.classList.add("theme-transition");
  document.documentElement.dataset.theme = theme;
  updateThemeControl(theme);

  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch (error) {
    console.warn("Could not save the selected portfolio theme.", error);
  }

  window.clearTimeout(themeTransitionTimer);
  themeTransitionTimer = window.setTimeout(() => {
    document.documentElement.classList.remove("theme-transition");
  }, 400);
});

function updateScrollState() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("visible", window.scrollY > 460);
}

updateScrollState();
window.addEventListener("scroll", updateScrollState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
});

const revealElements = document.querySelectorAll("[data-reveal]");
revealElements.forEach((element) => {
  const delay = Number(element.dataset.delay);
  if (Number.isFinite(delay) && delay > 0) element.style.setProperty("--reveal-delay", `${delay}ms`);
});

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));

  const sections = document.querySelectorAll("main section[id]");
  const linksBySection = new Map(
    [...document.querySelectorAll(".nav-link")].map((link) => [link.hash.slice(1), link])
  );
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      linksBySection.forEach((link, id) => {
        const active = id === entry.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".project-card").forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.hidden = filter !== "all" && !categories.includes(filter);
    });
  });
});

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const subject = encodeURIComponent(data.get("subject").trim());
  const body = encodeURIComponent(
    `Hi Divinshan,\n\n${data.get("message").trim()}\n\nFrom: ${data.get("name").trim()}\nEmail: ${data.get("email").trim()}`
  );
  window.location.href = `mailto:divinshan0125@gmail.com?subject=${subject}&body=${body}`;
  document.querySelector("#form-note").textContent = "Your email app should open with this message ready to send.";
});
