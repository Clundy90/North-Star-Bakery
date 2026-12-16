// Connect the shared controls and page-specific features to user actions.
// Wait until page markup is available before binding controls or restoring data.
document.addEventListener("DOMContentLoaded", () => {
  // Initialize shared theme and calendar behavior on pages that provide them.
  initializeTheme();
  if (typeof initializeSalesCalendar === "function") {
    initializeSalesCalendar();
  }

  const themeToggle = document.querySelector(".theme-toggle");

  // Toggle the root theme and persist the choice without blocking the visual
  // update if this browser cannot write to local storage.
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);

      const result = saveTheme(nextTheme);
      if (!result.ok) {
        console.error(
          "The theme changed, but could not be saved in this browser.",
          result.error,
        );
      }
    });
  }

  const form = document.querySelector(".form-card form");
  if (!form) {
    return;
  }

  // Restore a saved draft before applying any special passed in the URL.
  const formStatus = form.querySelector(".form-status");
  const savedForm = readContactForm();

  if (savedForm.ok && savedForm.values) {
    restoreContactForm(form, savedForm.values);
    formStatus.textContent = "Your saved form details were restored.";
  } else if (!savedForm.ok) {
    formStatus.textContent =
      "Your saved form details could not be loaded from this browser.";
  }

  // A sales-calendar link pre-fills the inquiry details and saves the draft
  // immediately so it remains available if the user leaves the page.
  const params = new URLSearchParams(window.location.search);
  const saleTitle = params.get("sale");
  const saleDate = params.get("date");
  const saleIsoDate = params.get("isoDate");
  const saleRequestType = params.get("type");
  if (saleTitle && saleDate) {
    const details = form.elements.namedItem("item_details");
    if (details) {
      details.value = `I'm interested in the ${saleTitle} on ${saleDate}.`;
    }

    const pickupDate = form.elements.namedItem("pickup_date");
    if (saleIsoDate && pickupDate) {
      pickupDate.value = saleIsoDate;
    }

    const requestType = form.elements.namedItem("request_type");
    if (saleRequestType && requestType) {
      requestType.value = saleRequestType;
    }

    const result = saveContactForm(form);
    // Some browsers restrict history URL updates for file:// pages.
    try {
      window.history.replaceState({}, "", window.location.pathname);
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== "SecurityError") {
        throw error;
      }
    }
    formStatus.textContent = result.ok
      ? "The selected bakery special was added to your inquiry."
      : "Your form details could not be saved in this browser.";
  }

  // Validate fields when the user leaves them, including controls that have
  // not yet been marked invalid by an earlier interaction.
  form.addEventListener("focusout", (event) => {
    const field = event.target;
    if (field.willValidate) {
      validateField(field);
    }
  });

  // Revalidate already-invalid fields as they are edited and persist each
  // input change as a recoverable draft.
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.willValidate && field.hasAttribute("aria-invalid")) {
      validateField(field);
    }

    const result = saveContactForm(form);
    if (!result.ok) {
      formStatus.textContent =
        "Your form details could not be saved in this browser.";
    } else if (formStatus.textContent.includes("could not be saved")) {
      formStatus.textContent = "";
    }
  });

  // Validate corrected invalid controls on change and save changes from
  // controls such as selects and dates.
  form.addEventListener("change", (event) => {
    if (
      event.target.willValidate &&
      event.target.hasAttribute("aria-invalid")
    ) {
      validateField(event.target);
    }

    const result = saveContactForm(form);
    if (!result.ok) {
      formStatus.textContent =
        "Your form details could not be saved in this browser.";
    }
  });

  // Prevent a network submission, validate the full form, then save locally
  // and tell the user whether the browser accepted the draft.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateContactForm(form)) {
      formStatus.textContent = "Please correct the highlighted fields.";
      return;
    }

    const result = saveContactForm(form);
    formStatus.textContent = result.ok
      ? "Thanks! Your inquiry was checked and saved in this browser (demo form—no message was sent)."
      : "Your request is valid, but could not be saved in this browser.";
  });
});
