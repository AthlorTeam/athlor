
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
  // REGISTRATION PLACEHOLDER
  // ==========================================

  const registrationButton = document.getElementById(
    "registrationButton"
  );

  if (registrationButton) {
    registrationButton.addEventListener("click", event => {
      event.preventDefault();

      alert(
        "Las inscripciones de ATHLOR estarán disponibles próximamente. " +
        "Inicio del reto: 16 de enero de 2027."
      );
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
