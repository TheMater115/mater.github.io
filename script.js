document.documentElement.classList.add("js");

/* ================= IDIOMA / LANGUAGE ================= */

const languageButtons = document.querySelectorAll(".language-switch button");
const translatedText = document.body.querySelectorAll('[lang="es"], [lang="en"]');

function setLanguage(language) {
    document.documentElement.lang = language;

    translatedText.forEach((element) => {
        element.hidden = element.lang !== language;
    });

    languageButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });

    try { localStorage.setItem("language", language); } catch (e) { /* sin almacenamiento */ }
}

languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const language = button.dataset.language;
        if (language === "es" || language === "en") {
            setLanguage(language);
        }
    });
});

function initialLanguage() {
    try {
        const saved = localStorage.getItem("language");
        if (saved === "es" || saved === "en") return saved;
    } catch (e) { /* sin almacenamiento */ }
    return navigator.language && navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

setLanguage(initialLanguage());

/* ================= APARICIÓN AL HACER SCROLL ================= */

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* ================= ENLACE ACTIVO EN EL MENÚ ================= */

const navLinks = document.querySelectorAll(".nav-links a");
const sections = [...navLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
sections.push(document.querySelector("#inicio")); // en la portada no se marca ningún enlace

if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
            });
        });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach((section) => navObserver.observe(section));
}

/* ================= CARRUSEL DE PROYECTOS ================= */
/* Se activa solo si el proyecto tiene 2 o más imágenes.
   Las imágenes que no existan (aún no subidas) se quitan solas. */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLIDE_TIME = 4500;

document.querySelectorAll(".carousel").forEach(setupCarousel);

function setupCarousel(carousel) {
    const track = carousel.querySelector(".carousel-track");
    let index = 0;
    let timer = null;
    let built = false;
    let controls = null;

    const slides = () => [...track.querySelectorAll("img")];

    slides().forEach((img) => {
        img.loading = "eager";
        img.draggable = false;
        if (img.complete && img.naturalWidth === 0) {
            img.remove();
        } else {
            img.addEventListener("error", () => { img.remove(); refresh(); });
        }
    });

    function refresh() {
        const count = slides().length;
        if (index >= count) index = 0;
        if (count > 1 && !built) build();
        if (count <= 1 && built) teardown();
        if (built) render();
    }

    function build() {
        built = true;
        carousel.classList.add("is-carousel");
        carousel.tabIndex = 0;

        controls = document.createElement("div");
        controls.className = "carousel-ui";
        controls.innerHTML = `
            <button type="button" class="carousel-btn carousel-btn--prev" aria-label="Anterior / Previous">‹</button>
            <button type="button" class="carousel-btn carousel-btn--next" aria-label="Siguiente / Next">›</button>
            <div class="carousel-dots"></div>
            <span class="carousel-count"></span>
            <div class="carousel-progress"><span></span></div>`;
        carousel.appendChild(controls);

        controls.querySelector(".carousel-btn--prev").addEventListener("click", () => go(index - 1));
        controls.querySelector(".carousel-btn--next").addEventListener("click", () => go(index + 1));
        start();
    }

    function teardown() {
        built = false;
        stop();
        carousel.classList.remove("is-carousel");
        carousel.removeAttribute("tabindex");
        controls.remove();
        track.style.transform = "";
    }

    function render() {
        const list = slides();
        track.style.transform = `translateX(-${index * 100}%)`;
        list.forEach((img, i) => img.setAttribute("aria-hidden", String(i !== index)));

        const dots = controls.querySelector(".carousel-dots");
        if (dots.children.length !== list.length) {
            dots.innerHTML = "";
            list.forEach((_, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "carousel-dot";
                dot.setAttribute("aria-label", `Imagen ${i + 1}`);
                dot.addEventListener("click", () => go(i));
                dots.appendChild(dot);
            });
        }
        [...dots.children].forEach((dot, i) => dot.classList.toggle("is-active", i === index));
        controls.querySelector(".carousel-count").textContent = `${index + 1} / ${list.length}`;

        // reinicia la barra de progreso
        const bar = controls.querySelector(".carousel-progress span");
        bar.classList.remove("is-running");
        void bar.offsetWidth;
        if (timer) bar.classList.add("is-running");
    }

    function go(next) {
        const count = slides().length;
        index = (next + count) % count;
        if (timer) restart();
        render();
    }

    function start() {
        if (reduceMotion || timer || !built) return;
        timer = setInterval(() => go(index + 1), SLIDE_TIME);
        carousel.style.setProperty("--slide-time", SLIDE_TIME + "ms");
        render();
    }
    function stop() {
        clearInterval(timer);
        timer = null;
        if (controls) controls.querySelector(".carousel-progress span").classList.remove("is-running");
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(index + 1), SLIDE_TIME); }

    // Pausa al pasar el mouse o al enfocar con teclado
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", start);

    // Flechas del teclado cuando el carrusel tiene el foco
    carousel.addEventListener("keydown", (event) => {
        if (!built) return;
        if (event.key === "ArrowLeft") { event.stopPropagation(); go(index - 1); }
        if (event.key === "ArrowRight") { event.stopPropagation(); go(index + 1); }
    });

    // Deslizar con el dedo en celular
    let touchX = null;
    carousel.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; stop(); }, { passive: true });
    carousel.addEventListener("touchend", (e) => {
        if (touchX === null || !built) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX = null;
        start();
    });

    // Solo avanza cuando está a la vista
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            entry.isIntersecting ? start() : stop();
        }, { threshold: 0.4 }).observe(carousel);
    }

    refresh();
}

/* ================= SECRETO: CÓDIGO KONAMI ================= */

const secretCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let secretProgress = 0;
const toast = document.querySelector(".toast");

document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    if (key === secretCode[secretProgress]) {
        secretProgress++;
        if (secretProgress === secretCode.length) {
            secretProgress = 0;
            unlockSecret();
        }
    } else {
        secretProgress = key === secretCode[0] ? 1 : 0;
    }
});

/* En celular no hay teclado: tocar el logo 5 veces seguidas también lo desbloquea */
let logoTaps = 0;
let logoTimer;
document.querySelector(".site-logo").addEventListener("click", () => {
    logoTaps++;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoTaps = 0; }, 1500);
    if (logoTaps >= 5) {
        logoTaps = 0;
        unlockSecret();
    }
});

function unlockSecret() {
    document.body.classList.add("secret-mode");
    toast.hidden = false;
    clearTimeout(unlockSecret.timer);
    unlockSecret.timer = setTimeout(() => { toast.hidden = true; }, 6000);
}
