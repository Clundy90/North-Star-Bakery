// Save and restore contact form drafts in this browser.
const contactFormStorageKey = "north-star-contact-form";

// Load the saved draft and confirm that parsed storage contains an object
// before exposing it to the form restoration logic.
function readContactForm() {
  try {
    const savedValues = localStorage.getItem(contactFormStorageKey);
    const values = savedValues ? JSON.parse(savedValues) : null;
    if (
      values !== null &&
      (typeof values !== "object" || Array.isArray(values))
    ) {
      return {
        ok: false,
        error: new TypeError("Saved contact form data has an invalid shape."),
      };
    }

    return {
      ok: true,
      values,
    };
  } catch (error) {
    return { ok: false, error };
  }
}

// Serialize the form's named values as strings and persist them as one draft.
// Return storage errors to callers so they can provide visible feedback.
function saveContactForm(form) {
  const values = {};
  new FormData(form).forEach((value, name) => {
    values[name] = String(value);
  });

  try {
    localStorage.setItem(contactFormStorageKey, JSON.stringify(values));
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

// Restore only string values for controls that still exist in the current
// form, allowing older or partial drafts to be loaded safely.
function restoreContactForm(form, values) {
  Object.entries(values).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);
    if (field && "value" in field && typeof value === "string") {
      field.value = value;
    }
  });
}
