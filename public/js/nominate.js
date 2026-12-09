/* =========================================================
   nominate.js — checks the nomination form in the browser,
   sends it to /api/nominate, and shows the thank-you message.

   The server (functions/api/nominate.js) checks everything
   again: these checks are only here to help people fix
   mistakes quickly. Keep the limits here and there the same.
   ========================================================= */

(function () {
  "use strict";

  var form = document.getElementById("nominate-form");
  if (!form) return;

  var statusBox = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var thankYou = document.getElementById("thank-you");
  var THIS_YEAR = new Date().getFullYear();

  // Same rules as the server.
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- Rules for each field ----------
     Each check returns an error message, or "" when it's fine. */
  var checks = {
    nominator_name: function (v) {
      if (!v) return "Please enter your name.";
      if (v.length > 100) return "Please keep your name under 100 characters.";
      return "";
    },
    nominator_contact: function (v) {
      if (!v) return "Please enter an email or phone number.";
      var digits = v.replace(/\D/g, "");
      var looksLikePhone = /^[\d\s()+.\-]+$/.test(v) && digits.length >= 10 && digits.length <= 15;
      if (!EMAIL_RE.test(v) && !looksLikePhone) return "Please enter a valid email or a phone number with area code.";
      if (v.length > 120) return "That's too long. Please check it.";
      return "";
    },
    relationship: function (v) {
      return v === "self" || v === "other" ? "" : "Please choose whose car it is.";
    },
    car_year: function (v) {
      var n = Number(v);
      if (!v) return "Please enter the car's year.";
      if (!Number.isInteger(n) || n < 1950 || n > THIS_YEAR + 1) return "Please enter a year between 1950 and " + (THIS_YEAR + 1) + ".";
      return "";
    },
    car_make: function (v) {
      if (!v) return "Please enter the make (like Honda).";
      if (v.length > 50) return "Please keep the make under 50 characters.";
      return "";
    },
    car_model: function (v) {
      if (!v) return "Please enter the model (like Civic).";
      if (v.length > 50) return "Please keep the model under 50 characters.";
      return "";
    },
    condition: function (v) {
      var n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 10 ? "" : "Please choose a number from 1 to 10.";
    },
    reason: function (v) {
      if (!v) return "Please tell me a little about why.";
      if (v.length < 20) return "Please add a little more (at least 20 characters).";
      if (v.length > 2000) return "Please keep it under 2,000 characters.";
      return "";
    },
    consent_filming: function (v) {
      return v ? "" : "The car owner needs to agree to be filmed for a free detail.";
    },
    consent_privacy: function (v) {
      return v ? "" : "Please confirm you've read the privacy note.";
    }
  };

  /* ---------- Read the form into a plain object ---------- */
  function readForm() {
    var data = {};
    var fd = new FormData(form);
    fd.forEach(function (value, key) {
      data[key] = typeof value === "string" ? value.trim() : "";
    });
    // Unchecked boxes aren't in FormData, so set them explicitly
    data.consent_filming = form.elements.consent_filming.checked;
    data.consent_privacy = form.elements.consent_privacy.checked;
    return data;
  }

  /* ---------- Show / clear an error under a field ---------- */
  function setError(name, message) {
    var errorEl = document.getElementById(name + "-error");
    if (errorEl) errorEl.textContent = message;

    var field = form.elements[name];
    // Radio groups come back as a list
    var inputs = field && field.length && !field.tagName ? Array.prototype.slice.call(field) : [field];
    inputs.forEach(function (input) {
      if (!input) return;
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
  }

  function validate(data) {
    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var msg = checks[name](data[name]);
      setError(name, msg);
      if (msg && !firstBad) firstBad = name;
    });
    return firstBad;
  }

  // Re-check a field when the person leaves it, so errors clear as they fix them
  form.addEventListener("change", function (e) {
    var name = e.target.name;
    if (checks[name]) setError(name, checks[name](readForm()[name]));
  });

  function showStatus(message) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    showStatus("");

    var data = readForm();
    var firstBad = validate(data);
    if (firstBad) {
      // Move keyboard / screen-reader focus to the first problem
      var field = form.elements[firstBad];
      (field.length && !field.tagName ? field[0] : field).focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    fetch("/api/nominate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok) {
          // Success: hide the form, show the thank-you, move focus to it
          form.hidden = true;
          thankYou.hidden = false;
          document.getElementById("thank-you-heading").focus();
          return;
        }
        // Server found field problems: show them under the right fields
        if (result.body && result.body.errors) {
          Object.keys(result.body.errors).forEach(function (name) {
            setError(name, result.body.errors[name]);
          });
        }
        showStatus((result.body && result.body.message) || "Something went wrong. Please check the form and try again.");
      })
      .catch(function () {
        showStatus("Couldn't send right now. Please check your connection and try again.");
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send nomination";
      });
  });
})();
