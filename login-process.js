const form = document.getElementById("loginForm");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const username = document
    .getElementById("username")
    .value.trim()
    .toLowerCase();
  const password = document.getElementById("password").value.trim();

  if (!password) {
    alert("Password wajib diisi.");
    return;
  }

  if (username === "admin") {
    window.location.href = "admin-dashboard.html";
  } else if (username === "user") {
    window.location.href = "user-dashboard.html";
  } else {
    alert("Username tidak dikenali!");
  }
});
