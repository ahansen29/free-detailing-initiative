// Rules for the nomination form. Each check returns an error message, or "" when it's fine.
// The server (functions/api/nominate.js) imports this same file and checks everything again:
// the server is the real gate. Change a limit here and it changes in both places.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Worked out on each check (not once at load): on Cloudflare's servers the clock reads 1970
// until a request comes in.
export const maxYear = () => new Date().getFullYear() + 1;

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
    if (!/^\d{4}$/.test(v) || n < 1950 || n > maxYear()) return `Please enter a year between 1950 and ${maxYear()}.`;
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
    return /^\d{1,2}$/.test(v) && n >= 1 && n <= 10 ? "" : "Please choose a number from 1 to 10.";
  },
  reason(v) {
    if (!v) return "Please tell me a little about why.";
    if (v.length < 20) return "Please add a little more (at least 20 characters).";
    if (v.length > 2000) return "Please keep it under 2,000 characters.";
    return "";
  },
  dropoff_timing(v) {
    // Optional
    return v && v.length > 200 ? "Please keep it under 200 characters." : "";
  },
  consent_filming(v) {
    return v === true ? "" : "The car owner needs to agree to be filmed for a free detail.";
  },
  consent_privacy(v) {
    return v === true ? "" : "Please confirm you've read the privacy note.";
  }
};

// Check every field. Returns { fieldName: "message" } for the ones with problems.
export function validateAll(data) {
  const errors = {};
  for (const [name, check] of Object.entries(checks)) {
    const msg = check(typeof data[name] === "string" ? data[name].trim() : data[name]);
    if (msg) errors[name] = msg;
  }
  return errors;
}
