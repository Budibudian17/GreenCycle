const form = document.getElementById("loginForm");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // Mencegah reload halaman otomatis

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
    localStorage.setItem("bank_sampah_role", "admin");
    window.location.href = "dashboard/index.html";
  } else if (username === "user") {
    localStorage.setItem("bank_sampah_role", "user");
    window.location.href = "dashboard/index.html";
  } else {
    alert("Username tidak dikenali!");
  }
});
