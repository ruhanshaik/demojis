document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav-links");
  const explore = document.querySelector(".nav-dropdown");
  const exploreToggle = explore?.querySelector(".nav-dropdown__toggle");
  const closeExplore = () => {
    if (!explore || !exploreToggle) return;
    explore.classList.remove("is-open");
    exploreToggle.setAttribute("aria-expanded", "false");
  };

  if (toggle && nav) {
    const setNavOpen = (isOpen) => {
      nav.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", isOpen);
      if (!isOpen) closeExplore();
    };

    toggle.addEventListener("click", () => {
      setNavOpen(!nav.classList.contains("open"));
    });

    nav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      closeExplore();
      if (nav.classList.contains("open")) {
        setNavOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !nav.classList.contains("open")) return;
      if (explore?.classList.contains("is-open")) {
        closeExplore();
        exploreToggle.focus();
        return;
      }
      setNavOpen(false);
      toggle.focus();
    });
  }

  if (explore && exploreToggle) {
    exploreToggle.addEventListener("click", () => {
      const isOpen = exploreToggle.getAttribute("aria-expanded") !== "true";
      explore.classList.toggle("is-open", isOpen);
      exploreToggle.setAttribute("aria-expanded", isOpen);
    });

    document.addEventListener("click", (event) => {
      if (!explore.contains(event.target)) closeExplore();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (explore.classList.contains("is-open")) {
        closeExplore();
        exploreToggle.focus();
        return;
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const filterButtons = document.querySelectorAll(".filter-pill");
  const galleryItems = document.querySelectorAll(".gallery-item");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      const filter = button.dataset.filter;
      galleryItems.forEach((item) => {
        item.classList.toggle("hidden", filter !== "all" && item.dataset.category !== filter);
      });
    });
  });

  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = document.querySelector(".lightbox img");
  if (lightbox && lightboxImage) {
    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const image = item.querySelector("img");
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightbox.classList.add("open");
      });
    });
    document.querySelector(".lightbox button").addEventListener("click", () => lightbox.classList.remove("open"));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.classList.remove("open");
    });
  }

  const revealItems = document.querySelectorAll(".features-page .reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const mobileRevealItems = document.querySelectorAll(
    ".page-hero, .section-heading, .quick-card, .split-feature, .story-card, .event-card, .info-card, .two-col, .facility-feature, .facility-card, .contact-card, .enrollment-banner"
  );
  if (window.matchMedia("(max-width: 820px)").matches && "IntersectionObserver" in window) {
    const mobileRevealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("mobile-reveal-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });
    mobileRevealItems.forEach((item) => {
      item.classList.add("mobile-reveal");
      mobileRevealObserver.observe(item);
    });
  }

  const form = document.querySelector(".inquiry-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const status = form.querySelector(".form-status");
      status.classList.add("show");
      form.reset();
    });
  }
});
