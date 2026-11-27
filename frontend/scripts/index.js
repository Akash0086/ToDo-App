// TaskStack Homepage Script
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("accessToken");
  const username = localStorage.getItem("username");
  const getStartedBtn = document.getElementById("getStartedBtn");
  const navLoginLink = document.getElementById("navLoginLink");
  const headerCtaBtn = document.getElementById("headerCtaBtn");

  // If user is already logged in, update header actions to point to Dashboard
  if (token) {
    if (navLoginLink) {
      navLoginLink.textContent = username ? `Hi, ${username}` : "Dashboard";
      navLoginLink.href = "pages/dashboard.html";
    }
    if (headerCtaBtn) {
      headerCtaBtn.textContent = "Open Dashboard";
      headerCtaBtn.href = "pages/dashboard.html";
    }
  }

  if (getStartedBtn) {
    getStartedBtn.addEventListener("click", (e) => {
      if (token) {
        e.preventDefault();
        window.location.href = "pages/dashboard.html";
      }
    });
  }
});
