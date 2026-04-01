(() => {
  "use strict";

  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  const demoMicBtn = document.getElementById("demoMicBtn");
  const micStatusText = document.getElementById("micStatusText");
  const mockFeed = document.getElementById("mockFeed");
  const translationFeed = document.getElementById("translationFeed");
  const waitlistForm = document.getElementById("waitlistForm");
  const formNote = document.getElementById("formNote");
  const webVersionBtn = document.getElementById("webVersionBtn");
  const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1488733349408276552/FZEiDq83VD3odKwml8xR5IfpOR9A0GIbSHyZI9OC1IoB4sgLF9GVViVkwnYVY12MRpjM";

  const translationMessages = [
    {
      pet: "Skips",
      text: "“I’m hungry. The bowl situation is unacceptable.”",
      meta: "Intent confidence 94%"
    },
    {
      pet: "Skips",
      text: "“What are you doing, and why am I not involved?”",
      meta: "Intent confidence 91%"
    },
    {
      pet: "Skips",
      text: "“The door has been closed for too long.”",
      meta: "Intent confidence 89%"
    },
    {
      pet: "Skips",
      text: "“I would like attention immediately, thanks.”",
      meta: "Intent confidence 93%"
    },
    {
      pet: "Skips",
      text: "“Play time. This is not optional.”",
      meta: "Intent confidence 90%"
    }
  ];

  const feedScenarios = [
    {
      status: "Listening for a vocal pattern…",
      title: "Detected: Repeated meow pattern",
      desc: "Possible meaning: “Hey, check my bowl.”"
    },
    {
      status: "Analyzing audio signature…",
      title: "Detected: Short curious chirp",
      desc: "Possible meaning: “What are you doing?”"
    },
    {
      status: "Matching learned pet profile…",
      title: "Detected: Door-focused vocalization",
      desc: "Possible meaning: “Open this right now, human.”"
    },
    {
      status: "Translation engine active…",
      title: "Detected: Attention-seeking meow burst",
      desc: "Possible meaning: “Stop what you’re doing and look at me.”"
    },
    {
      status: "Cross-checking behavior context…",
      title: "Detected: Play invitation sequence",
      desc: "Possible meaning: “Bring the toy. We’re not done.”"
    }
  ];

  let translationIndex = 0;
  let feedIndex = 0;
  let isDemoRunning = false;

  function setMicStatus(text) {
    if (!micStatusText) return;
    micStatusText.textContent = text;
  }

  function speakTranslation(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const cleanText = String(text)
      .replace(/[“”"]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((voice) => /Samantha|Google US English|Microsoft Zira/i.test(voice.name)) ||
      voices.find((voice) => /en-US|en_US/i.test(voice.lang)) ||
      voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  }

  function rotateTranslationFeed() {
    if (!translationFeed) return;

    translationIndex = (translationIndex + 1) % translationMessages.length;
    const current = translationMessages[translationIndex];

    translationFeed.innerHTML = `
      <p><span class="speaker">${current.pet}:</span> ${current.text}</p>
      <p><span class="speaker">System:</span> ${current.meta}</p>
    `;
  }

  function createFeedEntry(item, timeLabel = "Now") {
    const article = document.createElement("article");
    article.className = "feed-entry active-feed";
    article.innerHTML = `
      <span class="feed-time">${timeLabel}</span>
      <strong>${item.title}</strong>
      <p>${item.desc}</p>
    `;
    return article;
  }

  function refreshActiveFeedCard() {
    if (!mockFeed) return;
    const entries = mockFeed.querySelectorAll(".feed-entry");
    entries.forEach((entry, idx) => {
      if (idx === 0) {
        entry.classList.add("active-feed");
        const time = entry.querySelector(".feed-time");
        if (time) time.textContent = "Now";
      } else {
        entry.classList.remove("active-feed");
      }
    });
  }

  function trimFeedEntries(maxEntries = 4) {
    if (!mockFeed) return;
    const entries = mockFeed.querySelectorAll(".feed-entry");
    entries.forEach((entry, idx) => {
      if (idx >= maxEntries) entry.remove();
    });
  }

  function addScenarioToFeed() {
    if (!mockFeed) return null;

    const scenario = feedScenarios[feedIndex];
    feedIndex = (feedIndex + 1) % feedScenarios.length;

    const newEntry = createFeedEntry(scenario, "Now");
    mockFeed.prepend(newEntry);
    trimFeedEntries(4);
    refreshActiveFeedCard();
    setMicStatus(scenario.status);

    return scenario;
  }

  async function runDemoSimulation() {
    if (!demoMicBtn || isDemoRunning) return;

    isDemoRunning = true;
    demoMicBtn.disabled = true;

    const originalText = demoMicBtn.textContent;
    demoMicBtn.textContent = "Listening…";

    const statusSequence = [
      "Listening for pet audio…",
      "Detecting vocal pattern…",
      "Interpreting likely intent…",
      "Translation ready"
    ];

    for (let i = 0; i < statusSequence.length; i += 1) {
      setMicStatus(statusSequence[i]);
      await new Promise((resolve) => window.setTimeout(resolve, 700));
    }

    const scenario = addScenarioToFeed();

    if (scenario?.desc) {
      speakTranslation(scenario.desc.replace(/^Possible meaning:\s*/i, ""));
    }

    await new Promise((resolve) => window.setTimeout(resolve, 900));
    setMicStatus("Ready to translate");

    demoMicBtn.textContent = originalText;
    demoMicBtn.disabled = false;
    isDemoRunning = false;
  }

  function setupDemoButton() {
    if (!demoMicBtn) return;
    demoMicBtn.addEventListener("click", runDemoSimulation);
  }

  function setupTranslationRotation() {
    if (!translationFeed) return;
    window.setInterval(rotateTranslationFeed, 4200);
  }

  function setupMenu() {
    if (!menuToggle || !siteNav) return;

    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const clickedInsideNav = siteNav.contains(target);
      const clickedToggle = menuToggle.contains(target);

      if (!clickedInsideNav && !clickedToggle) {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupReveal() {
    const revealItems = document.querySelectorAll(".reveal");
    if (!revealItems.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  function setupWaitlistForm() {
    if (!waitlistForm || !formNote) return;

    waitlistForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const formData = new FormData(waitlistForm);
      const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        interest: String(formData.get("interest") || "").trim(),
        createdAt: new Date().toISOString()
      };

      try {
        const existing = JSON.parse(localStorage.getItem("tailtalk_waitlist_entries") || "[]");
        existing.push(payload);
        localStorage.setItem("tailtalk_waitlist_entries", JSON.stringify(existing));
      } catch (error) {
        console.error("Unable to save waitlist entry locally:", error);
      }

      try {
        const discordBody = {
          username: "TailTalk Waitlist",
          embeds: [
            {
              title: "New TailTalk Waitlist Signup",
              color: 5793266,
              fields: [
                {
                  name: "Full Name",
                  value: payload.name || "Not provided",
                  inline: false
                },
                {
                  name: "Email",
                  value: payload.email || "Not provided",
                  inline: false
                },
                {
                  name: "Interested As",
                  value: payload.interest || "Not provided",
                  inline: false
                }
              ],
              footer: {
                text: "TailTalk VoiceBand"
              },
              timestamp: payload.createdAt
            }
          ]
        };

        const response = await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(discordBody)
        });

        if (!response.ok) {
          throw new Error(`Discord webhook failed with status ${response.status}`);
        }

        formNote.textContent = `Thank you for your interest in TailTalk VoiceBand, ${payload.name || "friend"}. A member of our team will review your submission and get back to you within 24 hours.`;
        waitlistForm.reset();
      } catch (error) {
        console.error("Discord webhook send failed:", error);
        formNote.textContent = "Your info was saved locally, but the live submission could not be delivered right now.";
      }
    });
  }

  function setupWebVersionButton() {
    if (!webVersionBtn) return;

    webVersionBtn.addEventListener("click", (event) => {
      const href = webVersionBtn.getAttribute("href");

      if (!href || href === "#" || href.trim() === "") {
        event.preventDefault();

        const originalText = webVersionBtn.textContent;
        webVersionBtn.textContent = "Link Coming Soon";
        webVersionBtn.setAttribute("aria-disabled", "true");

        window.setTimeout(() => {
          webVersionBtn.textContent = originalText;
          webVersionBtn.removeAttribute("aria-disabled");
        }, 1800);
      }
    });
  }

  function setupImageLightbox() {
    const clickableImages = [];

    const heroImage = document.querySelector(".product-render-frame .product-render");
    if (heroImage instanceof HTMLImageElement && heroImage.getAttribute("src")) {
      clickableImages.push(heroImage);
    }

    document.querySelectorAll(".image-slot img").forEach((img) => {
      if (img instanceof HTMLImageElement && img.getAttribute("src")) {
        clickableImages.push(img);
      }
    });

    if (!clickableImages.length) return;

    const lightbox = document.createElement("div");
    lightbox.className = "image-lightbox";
    lightbox.setAttribute("aria-hidden", "true");

    const lightboxImg = document.createElement("img");
    lightboxImg.alt = "Full image preview";

    const hint = document.createElement("div");
    hint.className = "image-lightbox-hint";
    hint.textContent = "Tap anywhere to close";

    lightbox.appendChild(lightboxImg);
    lightbox.appendChild(hint);
    document.body.appendChild(lightbox);

    function openLightbox(sourceImg) {
      lightboxImg.src = sourceImg.src;
      lightboxImg.alt = sourceImg.alt || "Full image preview";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
    }

    function closeLightbox() {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lightbox-open");
    }

    clickableImages.forEach((img) => {
      const frame =
        img.closest(".product-render-frame") ||
        img.closest(".image-slot") ||
        img;

      if (frame instanceof HTMLElement) {
        frame.style.cursor = "zoom-in";
        frame.setAttribute("role", "button");
        frame.setAttribute("tabindex", "0");
        frame.setAttribute("aria-label", "Open image fullscreen");

        frame.addEventListener("click", () => openLightbox(img));
        frame.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openLightbox(img);
          }
        });
      }
    });

    lightbox.addEventListener("click", closeLightbox);
    lightboxImg.addEventListener("click", closeLightbox);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  function preloadSpeechVoices() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  function init() {
    setupMenu();
    setupReveal();
    setupDemoButton();
    setupTranslationRotation();
    setupWaitlistForm();
    setupWebVersionButton();
    setupImageLightbox();
    preloadSpeechVoices();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();