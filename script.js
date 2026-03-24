const root = document.documentElement;
const preloader = document.getElementById("preloader");
const header = document.querySelector(".header");
const burger = document.getElementById("burger");
const menu = document.getElementById("mobile-menu");
const menuBackdrop = document.getElementById("menu-backdrop");
const revealElements = [...document.querySelectorAll(".reveal")];
const stepCards = [...document.querySelectorAll(".js-step")];
const buttons = [...document.querySelectorAll(".button")];
const stepsCurrentIndex = document.getElementById("steps-current-index");
const stepsCurrentTitle = document.getElementById("steps-current-title");
const stepsCurrentDescription = document.getElementById("steps-current-description");

const mediaDesktop = window.matchMedia("(min-width: 1024px)");
const mediaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let scrollTicking = false;

const debounce = (callback, delay = 120) => {
  let timerId = 0;

  return (...args) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => callback(...args), delay);
  };
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Hide the loader once the first paint is ready.
const hidePreloader = () => {
  if (!preloader) return;

  window.setTimeout(() => {
    preloader.classList.add("is-hidden");
  }, 320);
};

if (document.readyState === "complete") {
  hidePreloader();
} else {
  window.addEventListener("load", hidePreloader, { once: true });
}

const toggleBackdrop = (visible) => {
  if (!menuBackdrop) return;

  if (visible) {
    menuBackdrop.hidden = false;
    window.requestAnimationFrame(() => {
      menuBackdrop.classList.add("is-visible");
    });
    return;
  }

  menuBackdrop.classList.remove("is-visible");
  window.setTimeout(() => {
    if (!menuBackdrop.classList.contains("is-visible")) {
      menuBackdrop.hidden = true;
    }
  }, 240);
};

const closeMenu = (immediate = false) => {
  if (!menu || !burger) return;

  menu.classList.remove("is-open");
  burger.classList.remove("is-active");
  burger.setAttribute("aria-expanded", "false");
  document.body.classList.remove("is-menu-open");

  if (immediate) {
    if (menuBackdrop) {
      menuBackdrop.classList.remove("is-visible");
      menuBackdrop.hidden = true;
    }
    return;
  }

  toggleBackdrop(false);
};

const openMenu = () => {
  if (!menu || !burger) return;

  menu.classList.add("is-open");
  burger.classList.add("is-active");
  burger.setAttribute("aria-expanded", "true");
  document.body.classList.add("is-menu-open");
  toggleBackdrop(true);
};

if (burger && menu) {
  burger.addEventListener("click", () => {
    const isOpen = menu.classList.contains("is-open");
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });
}

if (menuBackdrop) {
  menuBackdrop.addEventListener("click", () => closeMenu());
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

buttons.forEach((button) => {
  button.addEventListener("pointerdown", () => button.classList.add("is-pressed"));

  ["pointerup", "pointerleave", "pointercancel"].forEach((eventName) => {
    button.addEventListener(eventName, () => button.classList.remove("is-pressed"));
  });
});

document.querySelectorAll(".stagger-group").forEach((group) => {
  [...group.querySelectorAll(".reveal")].forEach((element, index) => {
    if (!element.style.getPropertyValue("--reveal-delay")) {
      element.style.setProperty("--reveal-delay", `${index * 80}ms`);
    }
  });
});

if (mediaReducedMotion.matches) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const updateStepsOverview = (card) => {
  if (!card || !stepsCurrentIndex || !stepsCurrentTitle || !stepsCurrentDescription) {
    return;
  }

  const nextIndex = card.dataset.index || "01";
  const nextTitle = card.dataset.title || card.querySelector("h3")?.textContent || "";
  const nextDescription = card.dataset.description || card.querySelector("p")?.textContent || "";
  const cardIndex = Math.max(1, stepCards.indexOf(card) + 1);
  const progress = clamp((cardIndex / stepCards.length) * 100, 18, 100);

  stepsCurrentIndex.textContent = nextIndex;
  stepsCurrentTitle.textContent = nextTitle;
  stepsCurrentDescription.textContent = nextDescription;
  root.style.setProperty("--steps-progress", `${progress}%`);

  stepCards.forEach((stepCard, index) => {
    stepCard.classList.toggle("is-active", stepCard === card);
    stepCard.classList.toggle("is-past", index < cardIndex - 1);
  });
};

if (stepCards.length) {
  updateStepsOverview(stepCards[0]);

  if ("IntersectionObserver" in window) {
    const stepObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          updateStepsOverview(entry.target);
        });
      },
      {
        threshold: 0,
        rootMargin: "-42% 0px -42% 0px",
      }
    );

    stepCards.forEach((card) => stepObserver.observe(card));
  }
}

// One lightweight scroll loop for progress and sticky header state only.
const updateScrollUI = () => {
  scrollTicking = false;

  const scrollTop = window.scrollY || window.pageYOffset;
  const scrollLimit = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollLimit > 0 ? scrollTop / scrollLimit : 0;

  root.style.setProperty("--scroll-progress", String(progress));

  if (header) {
    header.classList.toggle("is-scrolled", scrollTop > 12);
  }
};

const requestScrollUpdate = () => {
  if (scrollTicking) return;

  scrollTicking = true;
  window.requestAnimationFrame(updateScrollUI);
};

window.addEventListener("scroll", requestScrollUpdate, { passive: true });

window.addEventListener(
  "resize",
  debounce(() => {
    if (mediaDesktop.matches) {
      closeMenu(true);
    }

    requestScrollUpdate();
  }),
  { passive: true }
);

requestScrollUpdate();
