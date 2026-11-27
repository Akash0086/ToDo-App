import { API_BASE_URL } from "../services/config.js";

const form = document.getElementById("signupForm");
const alertBox = document.getElementById("authAlert");
const submitBtn = document.getElementById("submitBtn");

function showAlert(message, type = "error") {
  if (alertBox) {
    alertBox.textContent = message;
    alertBox.className = `auth-alert ${type}`;
    alertBox.style.display = "block";
  } else {
    alert(message);
  }
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (!username || !email || !password) {
      showAlert("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      showAlert("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showAlert("Passwords do not match!");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Creating Account...</span>`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      if (response.ok) {
        showAlert("Account created successfully! Redirecting to login...", "success");
        setTimeout(() => {
          window.location.href = "../pages/login.html";
        }, 1200);
      } else {
        const error = await response.json().catch(() => ({}));
        showAlert(error.message || "Could not register account. Email may already be in use.", "error");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Get Started Free</span>`;
        }
      }
    } catch (err) {
      console.error("Network or CORS error during signup:", err);
      showAlert("Network error connecting to backend service. Please check your connection.", "error");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Get Started Free</span>`;
      }
    }
  });
}
