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
