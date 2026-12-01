const languageButtons = document.querySelectorAll(".language-button");
const translatableElements = document.querySelectorAll("[data-es][data-en]");

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const language = button.dataset.language;

    document.documentElement.lang = language;
    translatableElements.forEach((element) => {
      element.textContent = element.dataset[language];
    });

    languageButtons.forEach((languageButton) => {
      const isActive = languageButton === button;
      languageButton.classList.toggle("is-active", isActive);
      languageButton.setAttribute("aria-pressed", String(isActive));
    });
  });
});
