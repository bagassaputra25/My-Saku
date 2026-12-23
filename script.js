var KUNCI_PENYIMPANAN = "celengangweh_transaksi_v1";

var daftarJenis = [];
var daftarKategori = [];
var daftarKeterangan = [];
var daftarNominal = [];
var daftarTanggal = [];

function formatRupiah(angka) {
    return "Rp " + Number(angka).toLocaleString("id-ID");
}

function escapeHTML(teks) {
    return String(teks)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function isiTanggalBawaan() {
    var inputTanggal = document.getElementById("tanggal");
    if (!inputTanggal || inputTanggal.value !== "") {
        return;
    }

    var hariIni = new Date();
    var tahun = hariIni.getFullYear();
    var bulan = String(hariIni.getMonth() + 1).padStart(2, "0");
    var tanggalHari = String(hariIni.getDate()).padStart(2, "0");
    inputTanggal.value = tahun + "-" + bulan + "-" + tanggalHari;
}

function muatData() {
    var tersimpan = localStorage.getItem(KUNCI_PENYIMPANAN);

    if (tersimpan !== null) {
        try {
            var dataParsed = JSON.parse(tersimpan);
            daftarJenis = dataParsed.jenis || [];
            daftarKategori = dataParsed.kategori || [];
            daftarKeterangan = dataParsed.keterangan || [];
            daftarNominal = dataParsed.nominal || [];
            daftarTanggal = dataParsed.tanggal || [];

            while (daftarTanggal.length < daftarNominal.length) {
                daftarTanggal.push("-");
            }
        } catch (err) {
            daftarJenis = [];
            daftarKategori = [];
            daftarKeterangan = [];
            daftarNominal = [];
            daftarTanggal = [];
        }
    }
}

function simpanData() {
    var paketData = {
        jenis: daftarJenis,
        kategori: daftarKategori,
        keterangan: daftarKeterangan,
        nominal: daftarNominal,
        tanggal: daftarTanggal
    };

    localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(paketData));
}

function infoJenis() {
    var jenis = document.getElementById("jenis").value;
    var info = document.getElementById("info-jenis");

    if (!info) {
        return;
    }

    if (jenis === "masuk") {
        info.innerHTML = "Arus kas masuk (menambah saldo).";
    } else {
        info.innerHTML = "Arus kas keluar (mengurangi saldo).";
    }
}

function tambahTransaksi() {
    var jenis = document.getElementById("jenis").value;
    var nominal = parseInt(document.getElementById("nominal").value, 10);
    var keterangan = document.getElementById("keterangan").value.trim();
    var kategori = document.getElementById("kategori").value;
    var elemenTanggal = document.getElementById("tanggal");
    var tanggal = elemenTanggal && elemenTanggal.value ? elemenTanggal.value : "-";

    if (isNaN(nominal) || nominal <= 0) {
        alert("Masukkan nominal transaksi yang valid (lebih dari 0).");
        document.getElementById("nominal").focus();
        return;
    }

    if (keterangan === "") {
        alert("Keterangan transaksi tidak boleh kosong.");
        document.getElementById("keterangan").focus();
        return;
    }

    daftarJenis.push(jenis);
    daftarNominal.push(nominal);
    daftarKeterangan.push(keterangan);
    daftarKategori.push(kategori);
    daftarTanggal.push(tanggal);

    simpanData();
    perbaruiTampilan();

    document.getElementById("nominal").value = "";
    document.getElementById("keterangan").value = "";
    isiTanggalBawaan();
    alert("Transaksi berhasil disimpan.");
}

function hapusSatuTransaksi(indeks) {
    if (indeks < 0 || indeks >= daftarNominal.length) {
        return;
    }

    if (confirm("Hapus transaksi nomor " + (indeks + 1) + "?")) {
        daftarJenis.splice(indeks, 1);
        daftarKategori.splice(indeks, 1);
        daftarKeterangan.splice(indeks, 1);
        daftarNominal.splice(indeks, 1);
        daftarTanggal.splice(indeks, 1);

        simpanData();
        perbaruiTampilan();
    }
}

function perbaruiTampilan() {
    var totalMasuk = 0;
    var totalKeluar = 0;
    var barisTabel = "";
    var jumlahBarisTampil = 0;
    var filterJenisEl = document.getElementById("filter-jenis");
    var filterKategoriEl = document.getElementById("filter-kategori");
    var filterJenis = filterJenisEl ? filterJenisEl.value : "semua";
    var filterKategori = filterKategoriEl ? filterKategoriEl.value : "semua";
    var i;

    for (i = 0; i < daftarNominal.length; i = i + 1) {
        var labelJenis = "";
        if (daftarJenis[i] === "masuk") {
            totalMasuk = totalMasuk + daftarNominal[i];
            labelJenis = "Pemasukan";
        } else {
            totalKeluar = totalKeluar + daftarNominal[i];
            labelJenis = "Pengeluaran";
        }

        var cocokJenis = (filterJenis === "semua") || (daftarJenis[i] === filterJenis);
        var cocokKategori = (filterKategori === "semua") || (daftarKategori[i] === filterKategori);

        if (cocokJenis && cocokKategori) {
            jumlahBarisTampil = jumlahBarisTampil + 1;
            var tglTampil = daftarTanggal[i] ? escapeHTML(daftarTanggal[i]) : "-";

            barisTabel = barisTabel +
                "<tr>" +
                "<td>" + jumlahBarisTampil + "</td>" +
                "<td>" + tglTampil + "</td>" +
                "<td>" + labelJenis + "</td>" +
                "<td>" + escapeHTML(daftarKategori[i]) + "</td>" +
                "<td>" + escapeHTML(daftarKeterangan[i]) + "</td>" +
                "<td>" + formatRupiah(daftarNominal[i]) + "</td>" +
                "<td class='kolom-aksi'><button type='button' class='tombol-hapus-kecil' onclick='hapusSatuTransaksi(" + i + ")'>Hapus</button></td>" +
                "</tr>";
        }
    }

    if (jumlahBarisTampil === 0) {
        barisTabel = "<tr><td colspan='7' class='tengah'>Belum ada data transaksi.</td></tr>";
    }

    var saldoBersih = totalMasuk - totalKeluar;
    var rasioTeks = "Rasio Tabungan: 0%";
    var statusTeks = "Belum ada transaksi";

    if (totalMasuk > 0) {
        var rasioPersen = Math.round((saldoBersih / totalMasuk) * 100);
        rasioTeks = "Rasio Tabungan: " + rasioPersen + "%";
    }

    if (totalMasuk === 0 && totalKeluar === 0) {
        statusTeks = "Belum ada transaksi";
    } else if (saldoBersih > 0) {
        statusTeks = "Pemasukan lebih besar dari pengeluaran";
    } else if (saldoBersih === 0) {
        statusTeks = "Pemasukan dan pengeluaran seimbang";
    } else {
        statusTeks = "Pengeluaran melebihi pemasukan";
    }

    var tampilSaldo = document.getElementById("tampil-saldo");
    var tampilMasuk = document.getElementById("tampil-masuk");
    var tampilKeluar = document.getElementById("tampil-keluar");
    var badgeRasio = document.getElementById("badge-rasio");

    if (tampilSaldo) {
        tampilSaldo.innerHTML = formatRupiah(saldoBersih);
    }
    var notifMinus = document.getElementById("notifikasi-saldo-minus");
    if (tampilSaldo) {
        if (saldoBersih < 0) {
            tampilSaldo.className = "nominal-besar saldo-minus";
        } else {
            tampilSaldo.className = "nominal-besar";
        }
    }
    if (notifMinus) {
        if (saldoBersih < 0) {
            notifMinus.innerHTML = "PERINGATAN: SALDO MINUS, PENGELUARAN MELEBIHI PEMASUKKAN!!";
            notifMinus.className = "notifikasi-minus notifikasi-minus-aktif";
        } else {
            notifMinus.innerHTML = "";
            notifMinus.className = "notifikasi-minus";
        }
    }
    if (tampilMasuk) {
        tampilMasuk.innerHTML = formatRupiah(totalMasuk);
    }
    if (tampilKeluar) {
        tampilKeluar.innerHTML = formatRupiah(totalKeluar);
    }
    if (badgeRasio) {
        badgeRasio.innerHTML = rasioTeks;
    }

    var ringkasMasuk = document.getElementById("ringkas-masuk");
    var ringkasKeluar = document.getElementById("ringkas-keluar");
    var ringkasSaldo = document.getElementById("ringkas-saldo");
    var tampilStatus = document.getElementById("tampil-status");

    if (ringkasMasuk) {
        ringkasMasuk.innerHTML = formatRupiah(totalMasuk);
    }
    if (ringkasKeluar) {
        ringkasKeluar.innerHTML = formatRupiah(totalKeluar);
    }
    if (ringkasSaldo) {
        ringkasSaldo.innerHTML = formatRupiah(saldoBersih);
    }
    if (tampilStatus) {
        tampilStatus.innerHTML = statusTeks;
    }

    var isiTabel = document.getElementById("isi-tabel");
    if (isiTabel) {
        isiTabel.innerHTML = barisTabel;
    }

    gambarGrafikBatang(totalMasuk, totalKeluar);
}

function gambarGrafikBatang(totalMasuk, totalKeluar) {
    var wadah = document.getElementById("wadah-grafik");
    if (!wadah) {
        return;
    }

    var totalSemua = totalMasuk + totalKeluar;
    if (totalSemua === 0) {
        wadah.innerHTML = "<p class='tengah'>Belum ada data untuk ditampilkan pada grafik.</p>";
        return;
    }

    var judulItem = ["Total Pemasukan", "Total Pengeluaran"];
    var nilaiItem = [totalMasuk, totalKeluar];
    var kelasBatang = ["batang-masuk", "batang-keluar"];
    var hasilHTML = "";
    var j;

    for (j = 0; j < judulItem.length; j = j + 1) {
        var persen = Math.round((nilaiItem[j] / totalSemua) * 100);
        hasilHTML = hasilHTML +
            "<div class='baris-grafik'>" +
            "<div class='label-grafik'>" + judulItem[j] + ": " + formatRupiah(nilaiItem[j]) + " (" + persen + "%)</div>" +
            "<div class='jalur-batang'>" +
            "<div class='" + kelasBatang[j] + "' style='width: " + persen + "%;'></div>" +
            "</div>" +
            "</div>";
    }

    wadah.innerHTML = hasilHTML;
}

function hapusSemua() {
    if (daftarNominal.length === 0) {
        alert("Tidak ada data untuk dihapus.");
        return;
    }

    if (confirm("Hapus semua data transaksi?")) {
        daftarJenis = [];
        daftarKategori = [];
        daftarKeterangan = [];
        daftarNominal = [];
        daftarTanggal = [];
        localStorage.removeItem(KUNCI_PENYIMPANAN);
        perbaruiTampilan();
        alert("Semua data transaksi telah dihapus.");
    }
}

muatData();
isiTanggalBawaan();
perbaruiTampilan();