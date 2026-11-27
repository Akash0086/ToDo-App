import { API_BASE_URL } from "../services/config.js";

const form = document.getElementById("loginForm");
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

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      showAlert("Please enter both email and password.");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Signing in...</span>`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("accessToken", data.accessToken);
        if (data.user) {
          localStorage.setItem("username", data.user.username || email.split("@")[0]);
          localStorage.setItem("email", data.user.email || email);
        } else {
          localStorage.setItem("username", email.split("@")[0]);
          localStorage.setItem("email", email);
        }

        showAlert("Login successful! Redirecting...", "success");
        setTimeout(() => {
          window.location.href = "../pages/dashboard.html";
        }, 500);
      } else {
        const error = await response.json().catch(() => ({}));
        showAlert(error.message || "Invalid email or password. Please try again.", "error");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Sign In to TaskStack</span>`;
        }
      }
    } catch (err) {
      console.error("Network or CORS error during login:", err);
      showAlert("Network error connecting to backend service. Please ensure the server is running.", "error");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Sign In to TaskStack</span>`;
      }
    }
  });
}
