const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const themeToggle = document.querySelector(".theme-toggle");
const profilePhoto = document.querySelector(".profile-photo");
const heroArt = document.querySelector(".hero-art");
const darkProfileSrc = profilePhoto.getAttribute("src");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cursorOrbit = document.querySelector(".cursor-orbit");

const applyHeroArtMotion = (frame, relativeX, relativeY) => {
  frame.classList.add("is-motion-active");
  frame.style.setProperty("--tilt-x", `${-relativeY * 2.8}deg`);
  frame.style.setProperty("--tilt-y", `${relativeX * 3.4}deg`);
  frame.style.setProperty("--photo-shift-x", `${-relativeX * 2}px`);
  frame.style.setProperty("--photo-shift-y", `${-relativeY * 2}px`);
  frame.style.setProperty("--content-shift-x", `${relativeX * 2}px`);
  frame.style.setProperty("--content-shift-y", `${relativeY * 2}px`);
};

const resetHeroArtMotion = (frame) => {
  frame.classList.remove("is-motion-active");
  frame.style.removeProperty("--tilt-x");
  frame.style.removeProperty("--tilt-y");
  frame.style.removeProperty("--photo-shift-x");
  frame.style.removeProperty("--photo-shift-y");
  frame.style.removeProperty("--content-shift-x");
  frame.style.removeProperty("--content-shift-y");
};

if (cursorOrbit && !prefersReducedMotion) {
  document.body.classList.add("has-custom-pointer");
  let activeMagnet = null;
  let activeProfileFrame = null;

  const setCursorPosition = (event) => {
    cursorOrbit.style.setProperty("--cursor-x", `${event.clientX}px`);
    cursorOrbit.style.setProperty("--cursor-y", `${event.clientY}px`);
  };

  const resetMagnet = (element) => {
    element.classList.remove("is-magnetic");
    element.style.removeProperty("--magnet-x");
    element.style.removeProperty("--magnet-y");
  };

  const resetProfileFrame = resetHeroArtMotion;

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") {
      setCursorPosition(event);
      cursorOrbit.classList.remove("is-over-interactive", "is-clicking");
      cursorOrbit.classList.add("is-visible", "is-touching");
      return;
    }

    setCursorPosition(event);
    cursorOrbit.classList.add("is-visible");

    const target = event.target instanceof Element ? event.target : null;
    const profileFrame = target ? target.closest(".hero-art") : null;
    if (activeProfileFrame && activeProfileFrame !== profileFrame) {
      resetProfileFrame(activeProfileFrame);
    }
    activeProfileFrame = profileFrame;

    if (profileFrame) {
      const bounds = profileFrame.getBoundingClientRect();
      const relativeX = Math.max(
        -1,
        Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2))
      );
      const relativeY = Math.max(
        -1,
        Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2))
      );
      applyHeroArtMotion(profileFrame, relativeX, relativeY);
    }

    const interactive = target
      ? target.closest("a, button, input, textarea, select, [role='button']")
      : null;
    cursorOrbit.classList.toggle("is-over-interactive", Boolean(interactive));

    const magnet = target ? target.closest(".button-dark, .button-whatsapp, .project-arrow") : null;
    if (activeMagnet && activeMagnet !== magnet) {
      resetMagnet(activeMagnet);
    }
    activeMagnet = magnet;

    if (magnet) {
      const bounds = magnet.getBoundingClientRect();
      const offsetX = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
      const offsetY = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
      magnet.classList.add("is-magnetic");
      magnet.style.setProperty("--magnet-x", `${Math.max(-5, Math.min(5, offsetX))}px`);
      magnet.style.setProperty("--magnet-y", `${Math.max(-5, Math.min(5, offsetY))}px`);
    }
  }, { passive: true });

  document.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch") {
      return;
    }

    if (!event.relatedTarget) {
      cursorOrbit.classList.remove("is-visible", "is-over-interactive");
    }

    const target = event.target instanceof Element ? event.target : null;
    const relatedTarget = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (
      activeMagnet &&
      target &&
      activeMagnet.contains(target) &&
      (!relatedTarget || !activeMagnet.contains(relatedTarget))
    ) {
      resetMagnet(activeMagnet);
      activeMagnet = null;
    }

    if (
      activeProfileFrame &&
      target &&
      activeProfileFrame.contains(target) &&
      (!relatedTarget || !activeProfileFrame.contains(relatedTarget))
    ) {
      resetProfileFrame(activeProfileFrame);
      activeProfileFrame = null;
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") {
      setCursorPosition(event);
      cursorOrbit.classList.remove("is-over-interactive", "is-clicking");
      cursorOrbit.classList.add("is-visible", "is-touching");
      return;
    }

    cursorOrbit.classList.add("is-clicking");
  });
  const releaseCursor = (event) => {
    if (event.pointerType === "touch") {
      cursorOrbit.classList.remove("is-visible", "is-touching");
      return;
    }

    cursorOrbit.classList.remove("is-clicking");
  };
  document.addEventListener("pointerup", releaseCursor);
  document.addEventListener("pointercancel", releaseCursor);
  window.addEventListener("blur", () => {
    cursorOrbit.classList.remove("is-visible", "is-over-interactive", "is-clicking", "is-touching");
    if (activeMagnet) {
      resetMagnet(activeMagnet);
      activeMagnet = null;
    }
    if (activeProfileFrame) {
      resetProfileFrame(activeProfileFrame);
      activeProfileFrame = null;
    }
  });
}

const motionToggle = document.querySelector("[data-motion-toggle]");
if (motionToggle && heroArt && !prefersReducedMotion) {
  const motionLabel = motionToggle.querySelector("[data-motion-label]");
  const motionStatus = document.querySelector("[data-motion-status]");
  let motionEnabled = false;
  let motionRequestPending = false;
  let noSensorTimeout = 0;
  let orientationBaseline = null;
  let sensorDataReceived = false;
  let motionAnimation = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const updateMotionControl = (enabled, label, status) => {
    motionToggle.setAttribute("aria-pressed", String(enabled));
    motionToggle.setAttribute(
      "aria-label",
      enabled ? "Disable phone tilt motion" : "Enable phone tilt motion"
    );
    motionLabel.textContent = label;
    motionStatus.textContent = status;
  };

  const stopPhoneMotion = (status) => {
    window.removeEventListener("deviceorientation", handleDeviceOrientation);
    window.clearTimeout(noSensorTimeout);
    motionEnabled = false;
    orientationBaseline = null;
    sensorDataReceived = false;
    targetX = 0;
    targetY = 0;
    currentX = 0;
    currentY = 0;
    if (motionAnimation) {
      window.cancelAnimationFrame(motionAnimation);
      motionAnimation = 0;
    }
    resetHeroArtMotion(heroArt);
    updateMotionControl(false, "ENABLE TILT", status);
  };

  const animatePhoneMotion = () => {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    applyHeroArtMotion(heroArt, currentX, currentY);

    if (Math.abs(targetX - currentX) > 0.005 || Math.abs(targetY - currentY) > 0.005) {
      motionAnimation = window.requestAnimationFrame(animatePhoneMotion);
      return;
    }

    currentX = targetX;
    currentY = targetY;
    applyHeroArtMotion(heroArt, currentX, currentY);
    motionAnimation = 0;
  };

  function handleDeviceOrientation(event) {
    if (typeof event.beta !== "number" || typeof event.gamma !== "number") {
      return;
    }

    if (!sensorDataReceived) {
      sensorDataReceived = true;
      window.clearTimeout(noSensorTimeout);
      orientationBaseline = { beta: event.beta, gamma: event.gamma };
      motionLabel.textContent = "TILT ACTIVE";
      motionStatus.textContent = "Tilt your phone to move the portrait.";
      return;
    }

    const relativeX = Math.max(-1, Math.min(1, (event.gamma - orientationBaseline.gamma) / 24));
    const relativeY = Math.max(-1, Math.min(1, (event.beta - orientationBaseline.beta) / 24));
    targetX = relativeX;
    targetY = relativeY;
    if (!motionAnimation) {
      motionAnimation = window.requestAnimationFrame(animatePhoneMotion);
    }
  }

  motionToggle.addEventListener("click", async () => {
    if (motionEnabled) {
      stopPhoneMotion("Phone tilt motion is off.");
      return;
    }
    if (motionRequestPending) {
      return;
    }
    if (!window.isSecureContext) {
      updateMotionControl(false, "ENABLE TILT", "Phone motion requires a secure HTTPS connection.");
      return;
    }

    const orientationApi = window.DeviceOrientationEvent;
    if (!orientationApi) {
      updateMotionControl(false, "ENABLE TILT", "Phone motion sensors are unavailable in this browser.");
      return;
    }

    motionRequestPending = true;
    motionToggle.disabled = true;
    let permission = "granted";
    try {
      if (typeof orientationApi.requestPermission === "function") {
        permission = await orientationApi.requestPermission();
      }
    } catch (error) {
      console.error("Phone motion permission request failed.", error);
      updateMotionControl(false, "ENABLE TILT", "Could not request motion access. Check browser settings.");
      return;
    } finally {
      motionRequestPending = false;
      motionToggle.disabled = false;
    }

    if (permission !== "granted") {
      updateMotionControl(false, "ENABLE TILT", "Motion access was denied. Allow it in your browser settings.");
      return;
    }

    motionEnabled = true;
    orientationBaseline = null;
    sensorDataReceived = false;
    targetX = 0;
    targetY = 0;
    updateMotionControl(true, "TILT ON", "Tilt your phone to move the portrait.");
    window.addEventListener("deviceorientation", handleDeviceOrientation);
    noSensorTimeout = window.setTimeout(() => {
      if (motionEnabled && !sensorDataReceived) {
        stopPhoneMotion("No motion data received. Check browser or device sensor access.");
      }
    }, 3000);
  });
}

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = isLight ? "light" : "dark";
  profilePhoto.src = isLight ? profilePhoto.dataset.lightSrc : darkProfileSrc;
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  themeToggle.firstElementChild.textContent = isLight ? "☾" : "◐";
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  }
});

const cvDialog = document.querySelector("#cv-dialog");
const cvPreviewImage = document.querySelector("#cv-preview-image");
const cvActionsDialog = document.querySelector("#cv-actions-dialog");
let cvPressTimer;
let cvPressStart;
let suppressedCvClickTarget;
let suppressedCvClickTimer;

const openCvPreview = () => {
  cvPreviewImage.src = cvPreviewImage.dataset.previewSrc;
  cvDialog.showModal();
};

const openCvActions = (trigger) => {
  if (cvActionsDialog.open || typeof cvActionsDialog.showModal !== "function") {
    return;
  }

  const bounds = trigger.getBoundingClientRect();
  const menuWidth = Math.min(320, window.innerWidth - 32);
  const estimatedHeight = 210;
  const left = Math.max(16, Math.min(bounds.left, window.innerWidth - menuWidth - 16));
  const below = bounds.bottom + 8;
  const top = below + estimatedHeight <= window.innerHeight - 16
    ? below
    : Math.max(16, bounds.top - estimatedHeight - 8);

  cvActionsDialog.style.left = `${left}px`;
  cvActionsDialog.style.top = `${top}px`;
  cvActionsDialog.showModal();

  requestAnimationFrame(() => {
    const menuBounds = cvActionsDialog.getBoundingClientRect();
    cvActionsDialog.style.left = `${Math.max(16, Math.min(left, window.innerWidth - menuBounds.width - 16))}px`;
    cvActionsDialog.style.top = `${Math.max(16, Math.min(top, window.innerHeight - menuBounds.height - 16))}px`;
  });
};

const suppressCvClick = (trigger) => {
  suppressedCvClickTarget = trigger;
  window.clearTimeout(suppressedCvClickTimer);
  suppressedCvClickTimer = window.setTimeout(() => {
    suppressedCvClickTarget = null;
  }, 1000);
};

document.addEventListener("pointerdown", (event) => {
  const trigger = event.target instanceof Element
    ? event.target.closest("[data-cv-preview]")
    : null;
  if (!trigger || event.pointerType === "mouse" || event.button !== 0) {
    return;
  }

  cvPressStart = { x: event.clientX, y: event.clientY };
  cvPressTimer = window.setTimeout(() => {
    suppressCvClick(trigger);
    openCvActions(trigger);
  }, 520);
});

document.addEventListener("pointermove", (event) => {
  if (
    cvPressTimer &&
    cvPressStart &&
    Math.hypot(event.clientX - cvPressStart.x, event.clientY - cvPressStart.y) > 12
  ) {
    window.clearTimeout(cvPressTimer);
    cvPressTimer = null;
    cvPressStart = null;
  }
});

const clearCvPress = () => {
  window.clearTimeout(cvPressTimer);
  cvPressTimer = null;
  cvPressStart = null;
};

document.addEventListener("pointerup", clearCvPress);
document.addEventListener("pointercancel", clearCvPress);

document.addEventListener("contextmenu", (event) => {
  const trigger = event.target instanceof Element
    ? event.target.closest("[data-cv-preview]")
    : null;
  if (!trigger) {
    return;
  }

  event.preventDefault();
  openCvActions(trigger);
});

document.addEventListener("click", (event) => {
  const trigger = event.target instanceof Element
    ? event.target.closest("[data-cv-preview]")
    : null;
  if (!trigger || typeof cvDialog.showModal !== "function") {
    return;
  }

  if (suppressedCvClickTarget === trigger) {
    event.preventDefault();
    suppressedCvClickTarget = null;
    window.clearTimeout(suppressedCvClickTimer);
    return;
  }

  event.preventDefault();
  openCvPreview();
});

document.querySelector("[data-close-cv]").addEventListener("click", () => {
  cvDialog.close();
});

document.querySelector("[data-open-cv]").addEventListener("click", () => {
  cvActionsDialog.close();
  openCvPreview();
});

document.querySelector("[data-close-cv-actions]").addEventListener("click", () => {
  cvActionsDialog.close();
});

document.querySelector("[data-download-cv]").addEventListener("click", () => {
  cvActionsDialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cvDialog.open) {
    cvDialog.close();
  }
});

cvDialog.addEventListener("click", (event) => {
  if (event.target === cvDialog) {
    cvDialog.close();
  }
});

cvDialog.addEventListener("close", () => {
  cvPreviewImage.removeAttribute("src");
});

cvActionsDialog.addEventListener("click", (event) => {
  if (event.target === cvActionsDialog) {
    cvActionsDialog.close();
  }
});

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const contactStatus = contactForm.querySelector(".form-status");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitLabel = submitButton.querySelector("[data-submit-label]");
  const submitArrow = submitButton.querySelector("[data-submit-arrow]");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    submitLabel.textContent = "SENDING...";
    submitArrow.textContent = "…";
    contactStatus.textContent = "";
    contactStatus.className = "form-status";

    const formData = new FormData(contactForm);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      consent: formData.has("consent"),
      website: String(formData.get("website") ?? ""),
    };

    try {
      const response = await fetch("api/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The server returned an unreadable response. Please use WhatsApp instead.");
      }

      if (!response.ok) {
        throw new Error(result.error || "Your message could not be sent. Please try WhatsApp instead.");
      }

      contactForm.reset();
      contactStatus.textContent = "Message received — thanks! I’ll get back to you soon.";
      contactStatus.className = "form-status success";
    } catch (error) {
      contactStatus.textContent = error instanceof Error
        ? error.message
        : "Something went wrong. Please try WhatsApp instead.";
      contactStatus.className = "form-status error";
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = "SEND MESSAGE";
      submitArrow.textContent = "↗";
    }
  });
}

document.querySelector("#year").textContent = String(new Date().getFullYear());

const localClock = document.querySelector("#local-clock");
if (localClock) {
  const colomboTimeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const updateLocalClock = () => {
    const now = new Date();
    const parts = Object.create(null);
    colomboTimeFormatter.formatToParts(now).forEach(({ type, value }) => {
      parts[type] = value;
    });

    const dateText = `${parts.day} ${parts.month.toUpperCase()} ${parts.year}`;
    const timeText = `${parts.hour}:${parts.minute}:${parts.second}`;
    localClock.textContent = `${dateText} · ${timeText} SLST`;
    localClock.dateTime = now.toISOString();
  };

  updateLocalClock();
  window.setInterval(updateLocalClock, 1000);
}

const scrollProgress = document.querySelector(".scroll-progress");
const updateScrollProgress = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgress.style.transform = `scaleX(${Math.min(progress, 1)})`;
};

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const siteHeader = document.querySelector(".site-header");
let lastScrollY = window.scrollY;
if (window.innerWidth <= 680 && lastScrollY > 120) {
  siteHeader.classList.add("is-hidden");
}

const updateMobileHeader = () => {
  const currentScrollY = window.scrollY;
  if (window.innerWidth > 680 || currentScrollY < 48) {
    siteHeader.classList.remove("is-hidden");
    lastScrollY = currentScrollY;
    return;
  }

  const scrollDelta = currentScrollY - lastScrollY;
  if (scrollDelta > 4 && menuToggle.getAttribute("aria-expanded") !== "true") {
    siteHeader.classList.add("is-hidden");
  } else if (scrollDelta < -4) {
    siteHeader.classList.remove("is-hidden");
  }
  lastScrollY = currentScrollY;
};

window.addEventListener("scroll", updateMobileHeader, { passive: true });
window.addEventListener("resize", () => {
  lastScrollY = window.scrollY;
  if (window.innerWidth <= 680 && lastScrollY > 120) {
    siteHeader.classList.add("is-hidden");
  } else {
    siteHeader.classList.remove("is-hidden");
  }
});
siteHeader.addEventListener("focusin", () => siteHeader.classList.remove("is-hidden"));

const revealElements = document.querySelectorAll(
  ".intro-content, .stat-strip, .project-card, .skill-group, .timeline-item, .contact-section h2"
);

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  revealElements.forEach((element, index) => {
    element.setAttribute("data-reveal", "");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
}
