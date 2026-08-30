const textElement = document.querySelector("#text");
const cursorElement = document.querySelector(".cursor");
const headerTextElement = document.querySelector("#header-text");
const headerLogoElement = document.querySelector("#header-logo");

document.body.style.backgroundColor = config.backgroundColor;
document.body.style.color = config.textColor;

cursorElement.style.backgroundColor = config.textColor;

headerTextElement.textContent = config.headerText;
headerLogoElement.src = config.logoPath;

let phraseIndex = 0;
let letterIndex = 0;
let deleting = false;

function type() {
  const currentPhrase = config.phrases[phraseIndex];

  if (!deleting) {
    letterIndex++;

    textElement.textContent =
      currentPhrase.substring(0, letterIndex);

    if (letterIndex === currentPhrase.length) {
      deleting = true;

      setTimeout(type, config.pauseAfterTyping);
      return;
    }

    setTimeout(type, config.typingSpeed);
  } else {
    letterIndex--;

    textElement.textContent =
      currentPhrase.substring(0, letterIndex);

    if (letterIndex === 0) {
      deleting = false;

      phraseIndex++;

      if (phraseIndex === config.phrases.length) {
        phraseIndex = 0;
      }

      setTimeout(type, config.pauseAfterDeleting);
      return;
    }

    setTimeout(type, config.deletingSpeed);
  }
}

type();