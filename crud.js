const ROLE_KEY = "bank_sampah_role";

function getCurrentRole() {
  const role = localStorage.getItem(ROLE_KEY);
  return role === "admin" ? "admin" : "user";
}

function isAdmin() {
  return getCurrentRole() === "admin";
}

function renderActionButtons(editFnName, deleteFnName, index) {
  if (!isAdmin()) {
    return `<span style="color: #888; font-size: 0.85em;">Hanya lihat/tambah</span>`;
  }
  return `
    <button type="button" onclick="${editFnName}(${index})">Edit</button>
    <button type="button" onclick="${deleteFnName}(${index})">Hapus</button>
  `;
}

function initCrudSampah() {
  const KEY_JENIS_SAMPAH = "crud_sampah_items"; // buat crud jenis sampah
  let dataSampah = JSON.parse(localStorage.getItem(KEY_JENIS_SAMPAH)) || [];

  // ini buat user nginput jenis sampah (ini keperluan untuk crud jenis sampah)
  const form = document.getElementById("sampahForm"); // kalau mau buat form id nya "sampahForm"
  const jenisInput = document.getElementById("jenisSampahInput"); // input pertama id nya "jenisSampahInput"
  const beratInput = document.getElementById("beratSampahInput"); // input kedua id nya "beratSampahInput"
  const editIndexInput = document.getElementById("editIndex"); // input ini type nya harus "hidden" ini gunanya pas nanti mau create data dan update data
  const submitBtn = document.getElementById("submitBtn"); // button type "submit" id nya "submitBtn"
  const cancelBtn = document.getElementById("cancelBtn"); // button dengan id "cancelBtn" display nya di "none" dulu, button ini bakal muncul kalau kita mau edit salah satu data
  const tableBody = document.getElementById("sampahTableBody"); // kalau mau buat table kan ada <tbody> nya kan yak, kasih id nya "sampahTableBody"

  if (!form || !tableBody) return;

  function simpanDanRenderDataSampah() {
    // buat nge save ke local storage sama ngerender data nya
    localStorage.setItem(KEY_JENIS_SAMPAH, JSON.stringify(dataSampah));
    renderDataSampah();
  }

  // READ: Menampilkan data ke dalam baris tabel
  function renderDataSampah() {
    tableBody.innerHTML = "";

    if (dataSampah.length === 0) {
      tableBody.innerHTML = `
            <tr>
              <td colspan="4">Belum ada data sampah.</td>
            </tr>
          `;
      return;
    }

    dataSampah.forEach((item, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.jenisSampah}</td>
            <td>${item.beratSampah} kg</td>
            <td>
              ${renderActionButtons("startEditSampah", "deleteItemSampah", index)}
            </td>
          `;
      tableBody.appendChild(tr);
    });
  }

  // CREATE & UPDATE: Menambah atau memperbarui data
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const jenisSampah = jenisInput.value.trim();
    const beratSampah = parseFloat(beratInput.value);

    if (!jenisSampah || isNaN(beratSampah) || beratSampah <= 0) return;

    const dataBaru = { jenisSampah, beratSampah };
    const editIndex = editIndexInput.value;

    if (editIndex === "") {
      dataSampah.push(dataBaru); // Create
    } else {
      if (!isAdmin()) {
        alert("Hanya admin yang dapat mengedit data.");
        resetFormMode();
        return;
      }
      dataSampah[Number(editIndex)] = dataBaru; // Update
      resetFormMode();
    }

    jenisInput.value = "";
    beratInput.value = "";
    simpanDanRenderDataSampah();
  });

  // Menyiapkan mode edit
  window.startEditSampah = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa mengedit data.");
      return;
    }
    const target = dataSampah[index];
    jenisInput.value = target.jenisSampah;
    beratInput.value = target.beratSampah;
    editIndexInput.value = index;
    submitBtn.textContent = "Simpan Perubahan";
    cancelBtn.style.display = "inline";
    jenisInput.focus();
  };

  cancelBtn.addEventListener("click", resetFormMode);

  function resetFormMode() {
    jenisInput.value = "";
    beratInput.value = "";
    editIndexInput.value = "";
    submitBtn.textContent = "Tambah";
    cancelBtn.style.display = "none";
  }

  // DELETE: Menghapus data
  window.deleteItemSampah = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa menghapus data.");
      return;
    }
    dataSampah.splice(index, 1);
    simpanDanRenderDataSampah();
  };

  renderDataSampah();
}

function initCrudNasabah() {
  const KEY_NASABAH = "crud_nasabah"; // buat crud user / nasabah

  let dataNasabah = JSON.parse(localStorage.getItem(KEY_NASABAH)) || [];

  // form
  const form = document.getElementById("nasabahForm");

  // input
  const editIndexInput = document.getElementById("editIndex"); // input ini type nya harus "hidden" ini gunanya pas nanti mau create data dan update data
  const namaNasabahInput = document.getElementById("namaNasabah");
  const alamatNasabahInput = document.getElementById("alamatNasabah");
  const nomerNasabahInput = document.getElementById("nomerNasabah");

  // button
  const submitBtn = document.getElementById("submitBtn");
  const cancelBtn = document.getElementById("cancelBtn");

  //  tbody
  const tableBody = document.getElementById("nasabahTableBody");

  if (!form || !tableBody) return;

  function simpanDanRenderDataNasabah() {
    localStorage.setItem(KEY_NASABAH, JSON.stringify(dataNasabah));
    renderDataNasabah();
  }

  function renderDataNasabah() {
    tableBody.innerHTML = "";

    if (dataNasabah.length === 0) {
      tableBody.innerHTML = `
             <tr>
              <td colspan="5">Belum ada data nasabah.</td>
            </tr>

    `;
      return;
    }

    dataNasabah.forEach((item, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
      <td> ${index + 1} </td>
      <td> ${item.namaNasabah} </td>
      <td> ${item.alamatNasabah} </td>
      <td> ${item.nomerNasabah} </td>
      <td> 
              ${renderActionButtons("startEditNasabah", "deleteItemNasabah", index)}
       </td>
      
      `;
      tableBody.appendChild(tr);
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const editIndex = editIndexInput.value;
    const namaNasabah = namaNasabahInput.value.trim();
    const alamatNasabah = alamatNasabahInput.value.trim();
    const nomerNasabah = nomerNasabahInput.value.trim();

    if (!namaNasabah || !alamatNasabah || !nomerNasabah) return;

    const dataBaru = { namaNasabah, alamatNasabah, nomerNasabah };

    if (editIndex === "") {
      dataNasabah.push(dataBaru);
    } else {
      if (!isAdmin()) {
        alert("Hanya admin yang dapat mengedit data.");
        resetFormMode();
        return;
      }
      dataNasabah[Number(editIndex)] = dataBaru;
      resetFormMode();
    }

    namaNasabahInput.value = "";
    alamatNasabahInput.value = "";
    nomerNasabahInput.value = "";
    simpanDanRenderDataNasabah();
  });

  window.startEditNasabah = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa mengedit data.");
      return;
    }
    const target = dataNasabah[index];
    namaNasabahInput.value = target.namaNasabah;
    alamatNasabahInput.value = target.alamatNasabah;
    nomerNasabahInput.value = target.nomerNasabah;
    editIndexInput.value = index;
    submitBtn.textContent = "Simpan Perubahan";
    cancelBtn.style.display = "inline";
    namaNasabahInput.focus();
    alamatNasabahInput.focus();
    nomerNasabahInput.focus();
  };

  cancelBtn.addEventListener("click", resetFormMode);

  function resetFormMode() {
    namaNasabahInput.value = "";
    alamatNasabahInput.value = "";
    nomerNasabahInput.value = "";
    editIndexInput.value = "";
    submitBtn.textContent = "Tambah";
    cancelBtn.style.display = "none";
  }

  window.deleteItemNasabah = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa menghapus data.");
      return;
    }
    dataNasabah.splice(index, 1);
    simpanDanRenderDataNasabah();
  };

  renderDataNasabah();
}

function initCrudPenarikan() {
  const KEY_PENARIKAN = "crud_penarikan";
  let dataPenarikan = JSON.parse(localStorage.getItem(KEY_PENARIKAN)) || [];

  // form
  const form = document.getElementById("penarikanForm");

  // input
  const editIndexInput = document.getElementById("editPenarikanIndex"); // input ini type nya harus "hidden" ini gunanya pas nanti mau create data dan update data
  const namaInput = document.getElementById("namaPenarikInput");
  const nominalInput = document.getElementById("nominalTarikInput");

  const submitBtn = document.getElementById("btnSimpanPenarikan");
  const cancelBtn = document.getElementById("btnBatalPenarikan");

  // tag tbody yang ada di dalam table
  const tableBody = document.getElementById("penarikanTableBody");

  if (!form || !tableBody) return;

  function simpanDanRenderPenarikan() {
    localStorage.setItem(KEY_PENARIKAN, JSON.stringify(dataPenarikan));
    renderPenarikan();
  }

  function renderPenarikan() {
    tableBody.innerHTML = "";

    if (dataPenarikan.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="4">Belum ada data penarikan.</td>
        </tr>
      `;
      return;
    }

    dataPenarikan.forEach((item, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.namaPenarik}</td>
        <td>Rp ${Number(item.nominalTarik).toLocaleString("id-ID")}</td>
        <td>
          ${renderActionButtons("startEditPenarikan", "deleteItemPenarikan", index)}
        </td>
      `;
      tableBody.appendChild(tr);
    });
  }

  function resetFormMode() {
    namaInput.value = "";
    nominalInput.value = "";
    editIndexInput.value = "";
    submitBtn.textContent = "Tambah";
    cancelBtn.style.display = "none";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const namaPenarik = namaInput.value.trim();
    const nominalTarik = parseFloat(nominalInput.value);

    if (!namaPenarik || isNaN(nominalTarik) || nominalTarik <= 0) return;

    const dataBaru = { namaPenarik, nominalTarik };
    const editIndex = editIndexInput.value;

    if (editIndex === "") {
      dataPenarikan.push(dataBaru);
    } else {
      if (!isAdmin()) {
        alert("Hanya admin yang dapat mengedit data.");
        resetFormMode();
        return;
      }
      dataPenarikan[Number(editIndex)] = dataBaru;
      resetFormMode();
    }

    namaInput.value = "";
    nominalInput.value = "";
    simpanDanRenderPenarikan();
  });

  window.startEditPenarikan = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa mengedit data.");
      return;
    }
    const target = dataPenarikan[index];
    namaInput.value = target.namaPenarik;
    nominalInput.value = target.nominalTarik;
    editIndexInput.value = index;
    submitBtn.textContent = "Simpan Perubahan";
    cancelBtn.style.display = "inline";
    namaInput.focus();
  };

  cancelBtn.addEventListener("click", resetFormMode);

  window.deleteItemPenarikan = function (index) {
    if (!isAdmin()) {
      alert("Akses ditolak: hanya admin yang bisa menghapus data.");
      return;
    }
    dataPenarikan.splice(index, 1);
    simpanDanRenderPenarikan();
  };

  renderPenarikan();
}

initCrudNasabah();
initCrudSampah();
initCrudPenarikan();
