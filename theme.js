(() => {
  const root = document.documentElement;
  const storageKey = "portfolio-theme";
  const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getInitialTheme() {
    const saved = localStorage.getItem(storageKey);
    if (saved === "dark" || saved === "light") return saved;
    return systemPreference.matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme !== "dark");
    root.style.colorScheme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  }

  applyTheme(getInitialTheme());

  document.addEventListener("DOMContentLoaded", () => {
    if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
      const idleCat = document.createElement("div");
      idleCat.className = "idle-cat";
      idleCat.setAttribute("aria-hidden", "true");
      idleCat.innerHTML = `
        <svg viewBox="0 0 32 24" shape-rendering="crispEdges" focusable="false">
          <g class="idle-cat-sprite">
            <g class="idle-cat-tail">
              <rect x="2" y="8" width="2" height="4" />
              <rect x="4" y="6" width="2" height="4" />
              <rect x="6" y="4" width="2" height="4" />
              <rect x="8" y="6" width="2" height="4" />
            </g>
            <g class="idle-cat-body">
              <rect class="idle-cat-fur" x="7" y="9" width="17" height="9" />
              <rect class="idle-cat-fur" x="9" y="17" width="4" height="4" />
              <rect class="idle-cat-fur" x="18" y="17" width="4" height="4" />
            </g>
            <g class="idle-cat-head-group">
              <rect class="idle-cat-fur" x="19" y="5" width="11" height="11" />
              <rect class="idle-cat-fur" x="19" y="2" width="4" height="5" />
              <rect class="idle-cat-fur" x="26" y="2" width="4" height="5" />
              <rect class="idle-cat-ear" x="20" y="4" width="2" height="2" />
              <rect class="idle-cat-ear" x="27" y="4" width="2" height="2" />
              <rect class="idle-cat-eye" x="23" y="9" width="2" height="2" />
              <rect class="idle-cat-eye" x="28" y="9" width="2" height="2" />
              <rect class="idle-cat-nose" x="29" y="12" width="2" height="2" />
              <rect class="idle-cat-whisker" x="23" y="13" width="3" height="1" />
              <rect class="idle-cat-whisker" x="27" y="14" width="3" height="1" />
            </g>
            <g class="idle-cat-reaching-paw">
              <rect class="idle-cat-fur" x="22" y="14" width="4" height="3" />
              <rect class="idle-cat-paw-tip" x="25" y="14" width="3" height="2" />
            </g>
          </g>
        </svg>`;
      const laserDot = document.createElement("span");
      laserDot.className = "idle-cat-laser";
      laserDot.setAttribute("aria-hidden", "true");
      document.body.append(idleCat);
      document.body.append(laserDot);

      let idleTimer;
      let escapeTimer;
      let moodTimer;
      let pointerX = 0;
      let pointerY = 0;
      let hasMousePosition = false;
      const catMoods = ["playful", "curious", "pouncing", "stretching"];
      let moodIndex = -1;

      const hideCat = (event) => {
        window.clearTimeout(idleTimer);
        window.clearInterval(moodTimer);
        if (!idleCat.classList.contains("is-visible") || idleCat.classList.contains("is-running-away")) return;

        const catBounds = idleCat.getBoundingClientRect();
        let escapeX = catBounds.left + catBounds.width / 2 - (event?.clientX ?? pointerX);
        let escapeY = catBounds.top + catBounds.height / 2 - (event?.clientY ?? pointerY);
        const distance = Math.hypot(escapeX, escapeY) || 1;
        escapeX = Math.round((escapeX / distance) * 44);
        escapeY = Math.round((escapeY / distance) * 30);
        idleCat.style.setProperty("--escape-x", `${escapeX}px`);
        idleCat.style.setProperty("--escape-y", `${escapeY}px`);
        idleCat.style.setProperty("--escape-rotate", `${escapeX < 0 ? -12 : 12}deg`);
        idleCat.classList.add("is-running-away");
        laserDot.classList.remove("is-visible");
        window.clearTimeout(escapeTimer);
        escapeTimer = window.setTimeout(() => {
          idleCat.classList.remove("is-visible", "is-running-away");
          idleCat.style.removeProperty("--escape-x");
          idleCat.style.removeProperty("--escape-y");
          idleCat.style.removeProperty("--escape-rotate");
        }, 380);
      };
      const moveLaserDot = () => {
        const left = pointerX - 4;
        const top = pointerY - 4;
        laserDot.style.left = `${left}px`;
        laserDot.style.top = `${top}px`;
        const catBounds = idleCat.getBoundingClientRect();
        const laserX = left + 4 - (catBounds.left + catBounds.width / 2);
        const laserY = top + 4 - (catBounds.top + catBounds.height / 2);
        const facingRight = laserX >= 0;
        idleCat.style.setProperty("--facing-scale", facingRight ? "1" : "-1");
        idleCat.dataset.facing = facingRight ? "right" : "left";
        idleCat.style.setProperty("--leap-x", `${Math.round(Math.max(-12, Math.min(12, laserX * .3)))}px`);
        idleCat.style.setProperty("--leap-y", `${Math.round(Math.max(-9, Math.min(9, laserY * .3)))}px`);
        if (Math.abs(laserX) > Math.abs(laserY)) {
          idleCat.dataset.look = laserX >= 0 ? "right" : "left";
          idleCat.style.setProperty("--look-y", `${laserX >= 0 ? 13 : -13}deg`);
          idleCat.style.setProperty("--look-x", `${laserY < 0 ? -4 : 4}deg`);
        } else {
          idleCat.dataset.look = laserY >= 0 ? "down" : "up";
          idleCat.style.setProperty("--look-y", `${laserX < 0 ? -6 : 6}deg`);
          idleCat.style.setProperty("--look-x", `${laserY >= 0 ? 12 : -12}deg`);
        }
      };
      const showLaserPlay = () => {
        moveLaserDot();
        laserDot.classList.add("is-visible");
      };
      const advanceMood = () => {
        moodIndex = (moodIndex + 1) % catMoods.length;
        idleCat.dataset.mood = catMoods[moodIndex];
      };
      const scheduleCat = () => {
        window.clearTimeout(idleTimer);
        if (!hasMousePosition || document.hidden) return;
        idleTimer = window.setTimeout(() => {
          const insetX = idleCat.offsetWidth;
          const insetY = idleCat.offsetHeight;
          const catIsLeftOfCursor = pointerX >= insetX + 24;
          const desiredLeft = catIsLeftOfCursor ? pointerX - insetX - 16 : pointerX + 16;
          const left = Math.min(Math.max(desiredLeft, 8), window.innerWidth - insetX - 8);
          const top = Math.min(Math.max(pointerY - insetY + 8, 8), window.innerHeight - insetY - 8);
          idleCat.dataset.facing = catIsLeftOfCursor ? "right" : "left";
          idleCat.style.setProperty("--facing-scale", catIsLeftOfCursor ? "1" : "-1");
          idleCat.style.setProperty("--arrival-x", `${catIsLeftOfCursor ? -26 : 26}px`);
          idleCat.style.left = `${left}px`;
          idleCat.style.top = `${top}px`;
          moodIndex = -1;
          advanceMood();
          idleCat.classList.add("is-visible");
          idleCat.classList.remove("is-running-away");
          window.clearInterval(moodTimer);
          moodTimer = window.setInterval(advanceMood, 3600);
          showLaserPlay();
        }, 3000);
      };

      document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        hasMousePosition = true;
        hideCat(event);
        scheduleCat();
      }, { passive: true });

      document.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse") return;
        hideCat(event);
        scheduleCat();
      }, { passive: true });
      document.addEventListener("wheel", () => {
        hideCat();
        scheduleCat();
      }, { passive: true });
      document.addEventListener("keydown", () => {
        hideCat();
        hasMousePosition = false;
      });
      document.addEventListener("visibilitychange", () => {
        hideCat();
        if (document.hidden) hasMousePosition = false;
      });
      window.addEventListener("blur", hideCat);
    }

    if (!reducedMotion && "IntersectionObserver" in window) {
      const revealTargets = document.querySelectorAll(
        ".hero-layout, .section-heading, .about-grid, .skill-group, .project-card, .timeline-item, .certification-card, .contact-layout, .project-detail-hero > .container, .project-detail-block > .container, .resume-head, .resume > section"
      );
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          target.classList.toggle("is-revealed", isIntersecting);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

      if (revealTargets.length) {
        document.documentElement.classList.add("has-scroll-reveal");
        revealTargets.forEach((target) => {
          target.classList.add("scroll-reveal");
          revealObserver.observe(target);
        });
      }
    }

    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const next = root.classList.contains("dark") ? "light" : "dark";
        localStorage.setItem(storageKey, next);
        applyTheme(next);
      });
    });

    document.querySelectorAll(".profile-flip").forEach((portrait) => {
      portrait.addEventListener("click", () => {
        const isFlipped = portrait.classList.toggle("is-flipped");
        portrait.setAttribute("aria-pressed", String(isFlipped));
        portrait.setAttribute("aria-label", isFlipped
          ? "Show the front of Sebastian Lucas Tagalog's portrait"
          : "Show the back of Sebastian Lucas Tagalog's portrait");
        portrait.querySelector(".profile-back")?.setAttribute("aria-hidden", String(!isFlipped));
        portrait.querySelector(".profile-front")?.setAttribute("aria-hidden", String(isFlipped));
      });
    });

    const inspectorTrigger = document.querySelector(".inspector-trigger");
    const inspector = document.getElementById("system-inspector");
    if (inspectorTrigger && inspector) {
      const setInspectorState = (isOpen) => {
        inspector.hidden = !isOpen;
        inspectorTrigger.setAttribute("aria-expanded", String(isOpen));
        inspectorTrigger.classList.toggle("is-open", isOpen);
        inspectorTrigger.innerHTML = isOpen
          ? "Close system inspector <span aria-hidden=\"true\">×</span>"
          : "Open system inspector <span aria-hidden=\"true\">+</span>";
      };

      setInspectorState(false);
      inspectorTrigger.addEventListener("click", () => {
        setInspectorState(inspector.hidden);
      });
    }

    const domainDetails = {
      software: {
        label: "SOFTWARE", title: "Interface + logic",
        description: "Connects interaction design with practical application workflows in the clinical booking prototype.",
        skills: "Responsive UI · JavaScript · Interface design",
        project: "Clinical Booking System", href: "index.html#project-card-clinical-booking"
      },
      iot: {
        label: "IoT", title: "Connected input",
        description: "Neurovia carries tagged-object input through RFID readers and an ESP32 into a therapist-facing dashboard.",
        skills: "RFID · ESP32 · Connected systems",
        project: "Neurovia", href: "project-neurovia.html"
      },
      embedded: {
        label: "EMBEDDED", title: "Device control",
        description: "The Neurovia prototype uses an ESP32 microcontroller to connect physical inputs with software feedback.",
        skills: "ESP32-S3 · Microcontrollers · Integration",
        project: "Neurovia", href: "project-neurovia.html"
      },
      automation: {
        label: "AUTOMATION", title: "Workflow",
        description: "Hands-on prototypes explore sensing, control logic, connectivity, testing, and repeatable system behavior.",
        skills: "Sensors · Control logic · System integration",
        project: "Engineering Automation Projects", href: "project-automation.html"
      },
      hardware: {
        label: "HARDWARE", title: "Tangible layer",
        description: "Neurovia pairs RFID-tagged tangible shapes with readers and embedded control for physical interaction.",
        skills: "RFID readers · Tagged objects · Device integration",
        project: "Neurovia", href: "project-neurovia.html"
      },
      data: {
        label: "DATA", title: "System feedback",
        description: "Neurovia records interaction and session performance for review through a therapist-facing analytics dashboard.",
        skills: "Interaction tracking · Session data · Analytics dashboard",
        project: "Neurovia", href: "project-neurovia.html"
      }
    };
    const systemVisual = document.querySelector("[data-system-visual]");
    if (systemVisual) {
      const readout = systemVisual.querySelector("[data-domain-readout]");
      const state = systemVisual.querySelector("[data-system-state]");
      const inspectionLabel = systemVisual.querySelector("[data-node-label]");
      const inspectionTitle = systemVisual.querySelector("[data-node-title]");
      const inspectionDescription = systemVisual.querySelector("[data-node-description]");
      const inspectionSkills = systemVisual.querySelector("[data-node-skills]");
      const inspectionLink = systemVisual.querySelector("[data-node-link]");
      const mapReset = systemVisual.querySelector("[data-map-reset]");
      const systemSvg = systemVisual.querySelector(".system-svg");
      const defaultViewBox = { x: 0, y: 0, width: 640, height: 500 };
      let selectedDomain = "core";
      let focusedDomain = "";
      let viewBoxFrame;
      const readViewBox = () => systemSvg.viewBox.baseVal;
      const animateViewBox = (target) => {
        window.cancelAnimationFrame(viewBoxFrame);
        const current = readViewBox();
        const start = { x: current.x, y: current.y, width: current.width, height: current.height };
        if (reducedMotion) {
          systemSvg.setAttribute("viewBox", `${target.x} ${target.y} ${target.width} ${target.height}`);
          return;
        }
        const startedAt = performance.now();
        const duration = 1050;
        const ease = (progress) => progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        const step = (now) => {
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = ease(progress);
          const viewBox = Object.keys(target).map((key) => start[key] + (target[key] - start[key]) * eased);
          systemSvg.setAttribute("viewBox", viewBox.join(" "));
          if (progress < 1) viewBoxFrame = window.requestAnimationFrame(step);
        };
        viewBoxFrame = window.requestAnimationFrame(step);
      };
      const focusNode = (node) => {
        const circle = node.querySelector("circle");
        const x = Number(circle.getAttribute("cx"));
        const y = Number(circle.getAttribute("cy"));
        const radius = Number(circle.getAttribute("r"));
        const ratio = systemSvg.clientWidth / systemSvg.clientHeight || 1.28;
        const height = Math.max(radius * 4.4, 220);
        const width = height * ratio;
        animateViewBox({ x: x - width / 2, y: y - height / 2, width, height });
        systemVisual.classList.add("is-domain-focused");
      };
      const restoreMap = () => {
        focusedDomain = "";
        systemVisual.querySelectorAll(".system-node").forEach((node) => {
          node.classList.remove("is-hovered", "is-focused");
        });
        animateViewBox(defaultViewBox);
        systemVisual.classList.remove("is-domain-focused");
      };
      const activateDomain = (domain) => {
        const details = domainDetails[domain];
        systemVisual.querySelectorAll("[data-domain]").forEach((element) => {
          element.classList.toggle("is-selected", element.dataset.domain === domain);
          if (element.dataset.domain !== "core") element.setAttribute("aria-pressed", String(element.dataset.domain === selectedDomain));
        });
        systemVisual.querySelectorAll(".system-path").forEach((path) => {
          path.classList.toggle("is-active", path.dataset.domain === domain);
        });
        readout.textContent = details ? `${details.label} / ${details.title}` : "CORE / SYSTEM THINKING";
        state.textContent = details ? `System state: ${domain}` : "System state: ready";
        inspectionLabel.textContent = details?.label || "CORE";
        inspectionTitle.textContent = details?.title || "System thinking";
        inspectionDescription.textContent = details?.description || "Select a domain to connect relevant skills with project evidence.";
        inspectionSkills.textContent = details?.skills || "Choose any connected domain";
        inspectionLink.href = details?.href || "#projects";
        inspectionLink.querySelector("[data-node-link-label]").textContent = details ? `View ${details.project}` : "Browse featured projects";
      };
      const resetMap = () => {
        selectedDomain = "core";
        activateDomain(selectedDomain);
        restoreMap();
        mapReset.disabled = true;
      };
      mapReset.addEventListener("click", resetMap);
      systemVisual.querySelectorAll(".system-node[data-domain]").forEach((node) => {
        if (!domainDetails[node.dataset.domain]) return;
        const preview = () => {
          node.classList.add("is-hovered");
          activateDomain(node.dataset.domain);
        };
        const restoreSelection = () => {
          node.classList.remove("is-hovered");
          activateDomain(selectedDomain);
        };
        node.addEventListener("pointerenter", preview);
        node.addEventListener("pointerleave", restoreSelection);
        node.addEventListener("focus", () => {
          node.classList.add("is-focused");
          activateDomain(node.dataset.domain);
        });
        node.addEventListener("blur", () => {
          node.classList.remove("is-focused");
          activateDomain(selectedDomain);
        });
        node.addEventListener("click", () => {
          if (focusedDomain === node.dataset.domain) {
            resetMap();
            return;
          }
          selectedDomain = node.dataset.domain;
          focusedDomain = selectedDomain;
          activateDomain(selectedDomain);
          focusNode(node);
          mapReset.disabled = false;
        });
        node.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (focusedDomain === node.dataset.domain) {
              resetMap();
              return;
            }
            selectedDomain = node.dataset.domain;
            focusedDomain = selectedDomain;
            activateDomain(selectedDomain);
            focusNode(node);
            mapReset.disabled = false;
          }
        });
      });

      const signalPaths = [...systemVisual.querySelectorAll(".system-path")];
      const signalDots = [...systemVisual.querySelectorAll(".signal-pulse")];
      const signalDomains = signalPaths.map((path) => path.dataset.domain);
      let lastSignalDomain = "";
      const moveSignal = (dot, previousDomain = "") => {
        if (reducedMotion || !signalPaths.length) return;
        const availablePaths = signalPaths.filter((path) => path.dataset.domain !== previousDomain && path.dataset.domain !== lastSignalDomain);
        const path = availablePaths[Math.floor(Math.random() * (availablePaths.length || signalPaths.length))] || signalPaths[0];
        const domain = path.dataset.domain;
        const length = path.getTotalLength();
        const duration = 2600 + Math.random() * 1700;
        const startTime = performance.now();
        lastSignalDomain = domain;
        const animateSignal = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const point = path.getPointAtLength(length * progress);
          dot.setAttribute("cx", point.x);
          dot.setAttribute("cy", point.y);
          path.classList.toggle("is-signaled", progress > .08 && progress < .94);
          systemVisual.querySelector(`.system-node[data-domain="${domain}"]`)?.classList.toggle("is-signaled", progress > .68 && progress < 1);
          if (progress < 1) {
            requestAnimationFrame(animateSignal);
          } else {
            path.classList.remove("is-signaled");
            systemVisual.querySelector(`.system-node[data-domain="${domain}"]`)?.classList.remove("is-signaled");
            window.setTimeout(() => moveSignal(dot, domain), 500 + Math.random() * 900);
          }
        };
        requestAnimationFrame(animateSignal);
      };
      signalDots.forEach((dot, index) => window.setTimeout(() => moveSignal(dot, signalDomains[index - 1] || ""), index * 1100));
    }

    const progress = document.querySelector(".system-progress span");
    if (progress) {
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.height = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
    }

    const architectureDescriptions = {
      RFID: "Identifies the tangible object and passes the detected tag information to the control system.",
      ESP32: "Handles hardware-side communication and device interaction.",
      "Raspberry Pi": "Acts as the main computing console and coordinates the application workflow.",
      Dashboard: "Provides a higher-level interface for viewing and managing system information."
    };
    document.querySelectorAll("[data-architecture]").forEach((node) => {
      node.addEventListener("click", () => {
        const panel = node.closest(".architecture-panel");
        panel.querySelectorAll("[data-architecture]").forEach((item) => item.classList.toggle("is-selected", item === node));
        panel.querySelector("[data-architecture-description]").textContent = architectureDescriptions[node.dataset.architecture];
      });
    });

    document.querySelectorAll("[data-project]").forEach((card) => {
      const trigger = card.querySelector(".project-summary");
      const details = card.querySelector(".project-details");
      const previewSurface = card.querySelector(".project-preview");
      const previewFrame = card.querySelector(".project-live-preview iframe[data-preview-src]");
      const loadPreview = () => {
        if (!previewFrame || previewFrame.hasAttribute("src")) return;
        previewFrame.src = previewFrame.dataset.previewSrc;
        previewFrame.removeAttribute("data-preview-src");
      };
      const resetPointerState = () => {
        card.style.removeProperty("--pointer-x");
        card.style.removeProperty("--pointer-y");
      };
      if (previewFrame) {
        previewSurface.addEventListener("pointerenter", loadPreview, { once: true });
        trigger.addEventListener("focus", loadPreview, { once: true });
      }
      if (!reducedMotion) {
        card.addEventListener("pointermove", (event) => {
          if (event.pointerType !== "mouse") return;
          const bounds = card.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width;
          const y = (event.clientY - bounds.top) / bounds.height;
          card.style.setProperty("--pointer-x", `${x * 100}%`);
          card.style.setProperty("--pointer-y", `${y * 100}%`);
        });
        card.addEventListener("pointerleave", resetPointerState);
      }
      trigger.addEventListener("click", () => {
        const opening = trigger.getAttribute("aria-expanded") !== "true";
        trigger.setAttribute("aria-expanded", String(opening));
        if (opening) {
          card.classList.add("is-expanded");
          details.hidden = false;
          if (!reducedMotion) {
            details.animate(
              [{ opacity: 0, height: "0px" }, { opacity: 1, height: `${details.scrollHeight}px` }],
              { duration: 250, easing: "ease-out" }
            );
          }
        } else {
          if (!reducedMotion) {
            const animation = details.animate(
              [{ opacity: 1, height: `${details.scrollHeight}px` }, { opacity: 0, height: "0px" }],
              { duration: 250, easing: "ease-out" }
            );
            animation.addEventListener("finish", () => {
              details.hidden = true;
              card.classList.remove("is-expanded");
            });
          } else {
            details.hidden = true;
            card.classList.remove("is-expanded");
          }
        }
      });
    });

    document.querySelectorAll(".project-grid").forEach((carousel) => {
      const cards = Array.from(carousel.querySelectorAll("[data-project]"));
      const status = carousel.querySelector(".project-carousel-status");
      if (cards.length < 2 || !status) return;

      const requestedIndex = cards.findIndex((card) => card.id === location.hash.slice(1));
      let activeIndex = requestedIndex >= 0 ? requestedIndex : 0;
      let isTransitioning = false;
      const setActiveCard = (card, active) => {
        card.classList.toggle("is-active", active);
        card.inert = !active;
        card.setAttribute("aria-hidden", String(!active));
      };
      const announceCard = (index) => {
        const title = cards[index].querySelector(".project-title-row h4, .project-title").textContent.trim();
        status.textContent = `Project ${index + 1} of ${cards.length}: ${title}`;
      };

      carousel.classList.add("is-carousel");
      cards.forEach((card, index) => setActiveCard(card, index === activeIndex));
      announceCard(activeIndex);

      carousel.addEventListener("click", (event) => {
        const link = event.target.closest(".project-sequence-link");
        if (!link || !carousel.contains(link)) return;

        const target = document.getElementById(link.hash.slice(1));
        const nextIndex = cards.indexOf(target);
        if (nextIndex < 0 || nextIndex === activeIndex || isTransitioning) {
          event.preventDefault();
          return;
        }

        event.preventDefault();
        const outgoing = cards[activeIndex];
        const incoming = cards[nextIndex];
        const direction = nextIndex > activeIndex ? 1 : -1;
        isTransitioning = true;

        const outgoingTrigger = outgoing.querySelector(".project-summary");
        outgoingTrigger.setAttribute("aria-expanded", "false");
        outgoing.classList.remove("is-expanded");
        outgoing.querySelector(".project-details").hidden = true;
        incoming.inert = false;
        incoming.setAttribute("aria-hidden", "false");
        incoming.classList.add("is-entering");
        incoming.style.setProperty("--project-enter-offset", `${direction * 18}px`);
        outgoing.classList.add("is-exiting");
        outgoing.style.setProperty("--project-exit-offset", `${direction * -18}px`);

        const finishTransition = () => {
          if (!isTransitioning) return;
          const reverseLink = incoming.querySelector(`.project-sequence-link[href="#${outgoing.id}"]`);
          outgoing.classList.remove("is-active", "is-exiting");
          outgoing.inert = true;
          outgoing.setAttribute("aria-hidden", "true");
          outgoing.style.removeProperty("--project-exit-offset");
          incoming.classList.remove("is-entering", "is-entered");
          incoming.classList.add("is-active");
          incoming.style.removeProperty("--project-enter-offset");
          activeIndex = nextIndex;
          reverseLink?.focus({ preventScroll: true });
          isTransitioning = false;
          history.replaceState(null, "", `#${incoming.id}`);
          announceCard(activeIndex);
        };

        if (reducedMotion) {
          finishTransition();
          return;
        }

        requestAnimationFrame(() => incoming.classList.add("is-entered"));
        const onTransitionEnd = (transitionEvent) => {
          if (transitionEvent.target === incoming && transitionEvent.propertyName === "transform") {
            incoming.removeEventListener("transitionend", onTransitionEnd);
            window.clearTimeout(fallbackTimer);
            finishTransition();
          }
        };
        incoming.addEventListener("transitionend", onTransitionEnd);
        const fallbackTimer = window.setTimeout(() => {
          incoming.removeEventListener("transitionend", onTransitionEnd);
          finishTransition();
        }, 850);
      });
    });

    document.querySelectorAll("[data-credential]").forEach((card) => {
      const resetPointerState = () => {
        card.style.removeProperty("--pointer-x");
        card.style.removeProperty("--pointer-y");
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
      };
      if (!reducedMotion) {
        card.addEventListener("pointermove", (event) => {
          if (event.pointerType !== "mouse") return;
          const bounds = card.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width;
          const y = (event.clientY - bounds.top) / bounds.height;
          card.style.setProperty("--pointer-x", `${x * 100}%`);
          card.style.setProperty("--pointer-y", `${y * 100}%`);
          card.style.setProperty("--tilt-x", `${(x - 0.5) * 1.8}deg`);
          card.style.setProperty("--tilt-y", `${(0.5 - y) * 1.3}deg`);
        });
        card.addEventListener("pointerleave", resetPointerState);
      }
    });

    // Copy-to-clipboard confirmation.
    const email = "tagalogsebastian1@gmail.com";
    document.querySelectorAll("[data-copy-email]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(email);
          const old = button.getAttribute("aria-label");
          button.setAttribute("aria-label", "Email copied");
          button.textContent = "✓";
          setTimeout(() => {
            button.textContent = "⧉";
            button.setAttribute("aria-label", old);
          }, 1200);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      });
    });

    // Command palette: Ctrl+K / Cmd+K.
    const palette = document.getElementById("command-palette");
    const input = document.getElementById("palette-input");
    if (palette && typeof palette.showModal === "function") {
      const openPalette = () => {
        palette.showModal();
        input.value = "";
        requestAnimationFrame(() => input.focus());
      };
      document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          if (!palette.open) openPalette();
        }
      });
      document.querySelectorAll("[data-command-target]").forEach((button) => {
        button.addEventListener("click", () => {
          palette.close();
          document.querySelector(button.dataset.commandTarget)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        });
      });
      document.querySelector("[data-command-copy]")?.addEventListener("click", async () => {
        await navigator.clipboard?.writeText(email);
        palette.close();
      });
      input.addEventListener("input", () => {
        const q = input.value.toLowerCase().trim();
        document.querySelectorAll(".palette-options button").forEach((button) => {
          button.hidden = q && !button.textContent.toLowerCase().includes(q);
        });
      });
    }

    // If real project videos are added later, pause them off-screen.
    const videos = document.querySelectorAll("video[data-project-video]");
    if ("IntersectionObserver" in window && videos.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) target.play().catch(() => {});
          else target.pause();
        });
      }, { threshold: 0.15 });
      videos.forEach((video) => observer.observe(video));
    }
  });

  systemPreference.addEventListener?.("change", (event) => {
    if (!localStorage.getItem(storageKey)) applyTheme(event.matches ? "dark" : "light");
  });
})();