// Convert a control's browser validity state into the most relevant message.
// Required, pattern, type, and length failures are checked before a generic
// invalid-state message, with a specific pattern message for customer names.
function getFieldError(field) {
  const validity = field.validity;
  const label = document.querySelector(`label[for="${field.id}"]`);
  const fieldName = label
    ? label.textContent.trim().toLowerCase()
    : "this field";

  if (validity.valueMissing) {
    if (field.tagName === "SELECT") {
      return `Please select ${fieldName}.`;
    }
    return `Please enter ${fieldName}.`;
  }
  if (validity.patternMismatch) {
    return field.name === "customer_name"
      ? "Use at least two letters; spaces, apostrophes, periods, and hyphens are okay."
      : `Please check the format for ${fieldName}.`;
  }
  if (validity.typeMismatch) {
    return "Enter a valid email address, such as name@example.com.";
  }
  if (validity.tooShort) {
    return `Please enter at least ${field.minLength} characters.`;
  }
  if (!validity.valid) {
    return `Please check ${fieldName}.`;
  }
  return "";
}

// Update the field's adjacent error text and aria-invalid state, then report
// whether the control currently passes validation.
function validateField(field) {
  const errorMessage = getFieldError(field);
  const errorElement = document.getElementById(`${field.id}-error`);

  if (errorElement) {
    errorElement.textContent = errorMessage;
  }
  if (errorMessage) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }

  return errorMessage === "";
}

// Validate every submittable form control and focus the first invalid one so
// the user can correct it before the form is saved.
function validateContactForm(form) {
  const fields = Array.from(form.elements).filter(
    (field) => field.willValidate,
  );
  const invalidFields = fields.filter((field) => !validateField(field));

  if (invalidFields.length > 0) {
    invalidFields[0].focus();
    return false;
  }
  return true;
}
