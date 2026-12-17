const form = document.getElementById("loginForm");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // Mencegah reload halaman otomatis

  const rawUsername = document.getElementById("username").value.trim();
  const username = rawUsername.toLowerCase();
  const password = document.getElementById("password").value.trim();

  if (!password) {
    alert("Password wajib diisi.");
    return;
  }

  let sharedData = null;
  const serializedData = localStorage.getItem("greentrash_admin_data_v2");
  if (serializedData) {
    try {
      sharedData = JSON.parse(serializedData);
    } catch (error) {
      console.error("Unable to read GreenTrash role data.", error);
      alert("Data akun tidak bisa dibaca. Hubungi admin.");
      return;
    }
  }

  const collectors =
    sharedData && Array.isArray(sharedData.collectors) ? sharedData.collectors : [];
  const collector = collectors.find(
    (item) => item && String(item.username).toLowerCase() === username,
  );
  if ((username === "pengepul" || username === "collector") && !collector) {
    alert("Akun pengepul belum terdaftar. Hubungi admin untuk menambahkannya.");
    return;
  }

  const role = username === "admin" ? "admin" : collector ? "collector" : "user";
  const userProfiles =
    sharedData &&
    sharedData.userProfiles &&
    typeof sharedData.userProfiles === "object" &&
    !Array.isArray(sharedData.userProfiles)
      ? sharedData.userProfiles
      : {};
  const hasSavedUserProfile = Object.prototype.hasOwnProperty.call(
    userProfiles,
    username,
  );
  const savedUserProfile =
    hasSavedUserProfile &&
    userProfiles[username] &&
    typeof userProfiles[username] === "object"
      ? userProfiles[username]
      : null;
  const displayName =
    role === "admin"
      ? String((sharedData && sharedData.profile && sharedData.profile.name) || "Admin GreenTrash")
      : role === "collector"
        ? String(collector.name || collector.username)
        : savedUserProfile && savedUserProfile.name
          ? String(savedUserProfile.name)
          : rawUsername.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

  localStorage.setItem("bank_sampah_role", role);
  localStorage.setItem("bank_sampah_user_id", username);
  localStorage.setItem("bank_sampah_display_name", displayName);

  const destination =
    role === "admin"
      ? "dashboard/index.html"
      : role === "collector"
        ? "dashboard/collector.html"
        : "dashboard/user.html";
  window.location.href = destination;
});
