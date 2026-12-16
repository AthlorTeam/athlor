
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // ATHLOR - SUPABASE CONNECTION
  // ==========================================

  const supabaseUrl = window.ATHLOR_SUPABASE_URL;
  const supabaseKey = window.ATHLOR_SUPABASE_PUBLISHABLE_KEY;

  if (
    window.supabase &&
    window.supabase.createClient &&
    supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes("PEGA_AQUI") &&
    !supabaseKey.includes("PEGA_AQUI")
  ) {
    window.athlorSupabase = window.supabase.createClient(
      supabaseUrl,
      supabaseKey
    );

    console.log("ATHLOR | Conexión con Supabase inicializada.");
  } else {
    console.warn(
      "ATHLOR | Supabase todavía no está configurado. Revisa supabase-config.js."
    );
  }

  // ==========================================
  // MOBILE MENU
  // ==========================================

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Cerrar menú" : "Abrir menú"
      );
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");
      });
    });

    document.addEventListener("click", event => {
      if (
        !navigation.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ==========================================
  // TEAM PHOTOS
  // ==========================================

  document.querySelectorAll(".team-photo img").forEach(img => {
    const showPhoto = () => {
      img.parentElement.classList.remove("photo-pending");

      const placeholder = img.parentElement.querySelector(
        ".photo-placeholder"
      );

      if (placeholder) {
        placeholder.style.display = "none";
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      showPhoto();
    } else {
      img.addEventListener("load", showPhoto);
    }
  });


 
  // ==========================================
  // ATHLOR - REGISTRATION FORM
  // ==========================================

  const registrationButton = document.getElementById("registrationButton");
  const registrationForm = document.getElementById("registrationForm");
  const registrationMessage = document.getElementById("registrationMessage");

  if (registrationButton && registrationForm) {

    registrationButton.addEventListener("click", () => {
      registrationForm.classList.add("is-visible");
      registrationButton.setAttribute("aria-expanded", "true");

      registrationForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });

    const showRegistrationMessage = (message, type) => {
      if (!registrationMessage) return;

      registrationMessage.textContent = message;
      registrationMessage.className = `form-message is-visible ${type}`;
    };

    registrationForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!window.athlorSupabase) {
        showRegistrationMessage(
          "No fue posible conectar con el servidor. Intenta nuevamente más tarde.",
          "error"
        );
        return;
      }

      const submitButton = registrationForm.querySelector(
        'button[type="submit"]'
      );

      const formData = new FormData(registrationForm);

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "ENVIANDO...";
      }

      if (registrationMessage) {
        registrationMessage.className = "form-message";
        registrationMessage.textContent = "";
      }

      try {
        const requiredFiles = [
          "photo_front",
          "photo_side",
          "photo_back",
          "payment_proof"
        ];

        for (const field of requiredFiles) {
          const file = formData.get(field);

          if (!(file instanceof File) || file.size === 0) {
            throw new Error("Falta uno de los archivos obligatorios.");
          }
        }

        const maxFileSize = 10 * 1024 * 1024;

        for (const field of requiredFiles) {
          const file = formData.get(field);

          if (file.size > maxFileSize) {
            throw new Error("Cada archivo debe pesar máximo 10 MB.");
          }
        }

        const { data, error } =
          await window.athlorSupabase.functions.invoke(
            "athlor-public-registration",
            {
              body: formData
            }
          );

        if (error || !data || !data.success) {
          throw new Error(
            data?.error || "No fue posible completar la inscripción."
          );
        }

        showRegistrationMessage(
          "¡Solicitud recibida! Tus datos y archivos fueron enviados correctamente. El equipo ATHLOR revisará tu información y comprobante de pago.",
          "success"
        );

        registrationForm.reset();

        if (window.turnstile) {
          window.turnstile.reset();
        }

      } catch (error) {
        console.error("ATHLOR | Registration error:", error);

        showRegistrationMessage(
          error.message || "No pudimos enviar tu solicitud. Inténtalo nuevamente.",
          "error"
        );

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = 'ENVIAR INSCRIPCIÓN <span>↗</span>';
        }
      }
    });
  }

  // ==========================================
  // ATHLOR - SCROLL REVEAL
  // ==========================================

  const revealElements = document.querySelectorAll(
    ".section-header, .pillar-card, .program-card, " +
    ".team-card, .prize-card, .date-item, " +
    ".tracking-list article, .app-logo-card, " +
    ".transformation-placeholder, .registration-card, " +
    ".faq-list details"
  );

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });
  } else {
    revealElements.forEach((element, index) => {
      element.classList.add("reveal");

      // Pequeño retraso entre tarjetas consecutivas.
      if (
        element.matches(
          ".pillar-card, .program-card, .team-card, .prize-card"
        )
      ) {
        element.classList.add(
          `reveal-delay-${(index % 3) + 1}`
        );
      }
    });

    const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      } else {
        entry.target.classList.remove("is-visible");
      }
    });
  },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  }
  // ==========================================
  // FAQ: ONLY ONE OPEN AT A TIME
  // ==========================================

  const faqItems = document.querySelectorAll(".faq-list details");

  faqItems.forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.open = false;
          }
        });
      }
    });
  });

  // ==========================================
  // SMOOTH INTERNAL NAVIGATION
  // ==========================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  console.log("ATHLOR | Reto 90 Días - Web inicial cargada.");

});

/* TEAM INTERACTIVE CARDS */

const teamCards = document.querySelectorAll(".team-card");

teamCards.forEach((card) => {
  const closeButton = card.querySelector(".team-close");

  card.addEventListener("toggle", () => {
    if (!card.open) return;

    teamCards.forEach((otherCard) => {
      if (otherCard !== card && otherCard.open) {
        otherCard.open = false;
      }
    });
  });

  closeButton?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    card.open = false;
  });
});


/* ATHLOR X90 - PAYMENT METHOD INTERACTION */

const paymentMethodSelect = document.getElementById(
  "registrationPaymentMethod"
);

const transferDetails = document.getElementById(
  "paymentTransferDetails"
);

const mercadoPagoDetails = document.getElementById(
  "paymentMercadoPagoDetails"
);

function updatePaymentDetails() {
  if (!paymentMethodSelect) return;

  const selectedMethod = paymentMethodSelect.value;

  if (transferDetails) {
    transferDetails.hidden = selectedMethod !== "transfer";
    transferDetails.setAttribute(
      "aria-hidden",
      String(selectedMethod !== "transfer")
    );
  }

  if (mercadoPagoDetails) {
    mercadoPagoDetails.hidden = selectedMethod !== "mercadopago";
    mercadoPagoDetails.setAttribute(
      "aria-hidden",
      String(selectedMethod !== "mercadopago")
    );
  }
}

if (paymentMethodSelect) {
  paymentMethodSelect.addEventListener("change", updatePaymentDetails);
  updatePaymentDetails();
}

/* COPIAR CLABE */

const copyClabeButton = document.getElementById("copyClabeButton");
const paymentClabe = document.getElementById("paymentClabe");
const copyClabeMessage = document.getElementById("copyClabeMessage");

copyClabeButton?.addEventListener("click", async () => {
  const clabe = paymentClabe?.textContent.trim();

  if (!clabe) return;

  try {
    await navigator.clipboard.writeText(clabe);

    if (copyClabeMessage) {
      copyClabeMessage.textContent = "CLABE copiada correctamente.";
    }
  } catch (error) {
    if (copyClabeMessage) {
      copyClabeMessage.textContent =
        "No se pudo copiar. Selecciona la CLABE manualmente.";
    }
  }
});
