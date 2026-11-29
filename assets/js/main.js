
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

    // OPEN REGISTRATION FORM
    registrationButton.addEventListener("click", () => {
      registrationForm.classList.add("is-visible");
      registrationButton.setAttribute("aria-expanded", "true");

      registrationForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });

    // DISPLAY FORM MESSAGES
    const showRegistrationMessage = (message, type) => {
      if (!registrationMessage) return;

      registrationMessage.textContent = message;
      registrationMessage.className = `form-message is-visible ${type}`;
    };

    // SUBMIT REGISTRATION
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

      const registrationData = {
        full_name: String(formData.get("full_name") || "").trim(),
        email: String(formData.get("email") || "").trim().toLowerCase(),
        whatsapp: String(formData.get("whatsapp") || "").trim(),
        age: formData.get("age")
          ? Number(formData.get("age"))
          : null,
        main_goal: String(formData.get("main_goal") || "").trim(),
        website: String(formData.get("website") || "").trim(),
turnstile_token: String(formData.get("cf-turnstile-response") || "")
      };

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "ENVIANDO...";
      }

      if (registrationMessage) {
        registrationMessage.className = "form-message";
        registrationMessage.textContent = "";
      }

      try {
        const { data, error } =
          await window.athlorSupabase.functions.invoke(
            "athlor-public-registration",
            {
              body: registrationData
            }
          );

        if (error || !data || !data.success) {
          throw new Error("Registration request failed");
        }

        showRegistrationMessage(
          "¡Solicitud recibida! El equipo ATHLOR se pondrá en contacto contigo para continuar con tu inscripción.",
          "success"
        );

        registrationForm.reset();

      } catch (error) {
        console.error("ATHLOR | Registration error:", error);

        showRegistrationMessage(
          "No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo nuevamente.",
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
