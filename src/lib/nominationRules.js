// Rules for the nomination form. Each check returns an error message, or "" when it's fine.
// The server (functions/api/nominate.js, next step) checks everything again and is the real gate.
// Keep the limits here and there the same.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const THIS_YEAR = new Date().getFullYear();

export const checks = {
  nominator_name(v) {
    if (!v) return "Please enter your name.";
    if (v.length > 100) return "Please keep your name under 100 characters.";
    return "";
  },
  nominator_contact(v) {
    if (!v) return "Please enter an email or phone number.";
    const digits = v.replace(/\D/g, "");
    const looksLikePhone = /^[\d\s()+.\-]+$/.test(v) && digits.length >= 10 && digits.length <= 15;
    if (!EMAIL_RE.test(v) && !looksLikePhone) return "Please enter a valid email or a phone number with area code.";
    if (v.length > 120) return "That's too long. Please check it.";
    return "";
  },
  relationship(v) {
    return v === "self" || v === "other" ? "" : "Please choose whose car it is.";
  },
  car_year(v) {
    const n = Number(v);
    if (!v) return "Please enter the car's year.";
    if (!Number.isInteger(n) || n < 1950 || n > THIS_YEAR + 1) return `Please enter a year between 1950 and ${THIS_YEAR + 1}.`;
    return "";
  },
  car_make(v) {
    if (!v) return "Please enter the make (like Honda).";
    if (v.length > 50) return "Please keep the make under 50 characters.";
    return "";
  },
  car_model(v) {
    if (!v) return "Please enter the model (like Civic).";
    if (v.length > 50) return "Please keep the model under 50 characters.";
    return "";
  },
  condition(v) {
    const n = Number(v);
    return v && Number.isInteger(n) && n >= 1 && n <= 10 ? "" : "Please choose a number from 1 to 10.";
  },
  reason(v) {
    if (!v) return "Please tell me a little about why.";
    if (v.length < 20) return "Please add a little more (at least 20 characters).";
    if (v.length > 2000) return "Please keep it under 2,000 characters.";
    return "";
  },
  consent_filming(v) {
    return v ? "" : "The car owner needs to agree to be filmed for a free detail.";
  },
  consent_privacy(v) {
    return v ? "" : "Please confirm you've read the privacy note.";
  }
};

export const MAX_YEAR = THIS_YEAR + 1;

// Check every field. Returns { fieldName: "message" } for the ones with problems.
export function validateAll(data) {
  const errors = {};
  for (const [name, check] of Object.entries(checks)) {
    const msg = check(typeof data[name] === "string" ? data[name].trim() : data[name]);
    if (msg) errors[name] = msg;
  }
  return errors;
}
