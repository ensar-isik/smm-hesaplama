document.addEventListener("DOMContentLoaded", () => {
    const VALID_THEMES = ["c", "m", "y", "k"];
    const root = document.documentElement;

    const storage = {
        get(key) {
            try {
                return localStorage.getItem(key);
            } catch {
                return null;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, value);
            } catch {
            }
        },
    };

    const el = {
        tarih: document.getElementById("tarih"),
        musteri: document.getElementById("musteri"),
        aciklama: document.getElementById("aciklama"),
        brut: document.getElementById("brut"),
        kdvOran: document.getElementById("kdvOran"),
        kdvDurum: document.getElementById("kdvDurum"),
        tevkifatAyari: document.getElementById("tevkifatAyari"),
        tevkifatPay: document.getElementById("tevkifatPay"),
        stopajDurum: document.getElementById("stopajDurum"),
        stopajAyari: document.getElementById("stopajAyari"),
        stopajOran: document.getElementById("stopajOran"),
        resMatrah: document.getElementById("res_matrah"),
        resKdv: document.getElementById("res_kdv"),
        rowTevkifat: document.getElementById("row_tevkifat"),
        tevkifatLabel: document.getElementById("tevkifat_label"),
        resTevkifat: document.getElementById("res_tevkifat"),
        rowStopaj: document.getElementById("row_stopaj"),
        resStopaj: document.getElementById("res_stopaj"),
        resNet: document.getElementById("res_net"),
        yazdirBtn: document.getElementById("yazdirBtn"),
        darkBtn: document.getElementById("darkBtn"),
    };

    const colorDots = document.querySelectorAll(".renk-dot");

    function round2(num) {
        const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
        return Object.is(rounded, -0) ? 0 : rounded;
    }

    function clamp(num, min, max) {
        if (!Number.isFinite(num)) return min;
        return Math.min(max, Math.max(min, num));
    }

    function setTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        el.tarih.value = `${year}-${month}-${day}`;
    }

    function formatMoney(num) {
        return new Intl.NumberFormat("tr-TR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(num);
    }

    function hesapla() {
        const brut = parseFloat(el.brut.value.replace(/\./g, "").replace(",", ".")) || 0;
        const kdvOran = clamp(parseFloat(el.kdvOran.value), 0, 100);

        const matrah = round2(brut / (1 + kdvOran / 100));
        const kdv = round2(brut - matrah);

        let tevkifat = 0;
        let stopaj = 0;

        if (el.kdvDurum.value === "var") {
            const pay = clamp(parseFloat(el.tevkifatPay.value), 0, 10);
            tevkifat = round2(kdv * (pay / 10));
            el.tevkifatLabel.innerText = `TEVKİFAT (${pay}/10)`;
        }

        if (el.stopajDurum.value === "var") {
            const sOran = clamp(parseFloat(el.stopajOran.value), 0, 100);
            stopaj = round2(matrah * (sOran / 100));
        }

        const net = round2(brut - stopaj - tevkifat);

        el.resMatrah.innerText = formatMoney(matrah);
        el.resKdv.innerText = formatMoney(kdv);
        el.resTevkifat.innerText = formatMoney(tevkifat);
        el.resStopaj.innerText = formatMoney(stopaj);
        el.resNet.innerText = formatMoney(net);
    }

    function uiGuncelle() {
        const stopajVar = el.stopajDurum.value === "var";
        const tevkifatVar = el.kdvDurum.value === "var";

        el.stopajAyari.classList.toggle("hidden", !stopajVar);
        el.rowStopaj.classList.toggle("hidden", !stopajVar);

        el.tevkifatAyari.classList.toggle("hidden", !tevkifatVar);
        el.rowTevkifat.classList.toggle("hidden", !tevkifatVar);

        hesapla();
    }

    function formatAndCalc() {
        const digits = el.brut.value.replace(/\D/g, "").slice(0, 13);
        const kurus = parseInt(digits, 10);

        if (!digits || !kurus) {
            el.brut.value = "";
        } else {
            el.brut.value = (kurus / 100).toLocaleString("tr-TR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
        }
        hesapla();
    }

    function setTheme(code) {
        const theme = VALID_THEMES.includes(code) ? code : "k";
        root.dataset.cmyk = theme;

        colorDots.forEach((dot) => {
            const isActive = dot.dataset.cmyk === theme;
            dot.classList.toggle("active", isActive);
            dot.setAttribute("aria-pressed", String(isActive));
        });

        storage.set("smm-theme", theme);
    }

    function updateDarkButtonLabel() {
        const isDark = root.classList.contains("dark-mode");
        el.darkBtn.innerText = isDark ? "Gündüz Modu" : "Gece Modu";
    }

    function toggleDark() {
        root.classList.toggle("dark-mode");
        storage.set("smm-dark", String(root.classList.contains("dark-mode")));
        updateDarkButtonLabel();
    }

    function autoSave() {
        storage.set("smm-musteri", el.musteri.value);
        storage.set("smm-aciklama", el.aciklama.value);
    }

    el.musteri.addEventListener("input", autoSave);
    el.aciklama.addEventListener("input", autoSave);
    el.brut.addEventListener("input", formatAndCalc);

    el.kdvOran.addEventListener("input", hesapla);
    el.kdvOran.addEventListener("change", () => {
        el.kdvOran.value = clamp(parseFloat(el.kdvOran.value), 0, 100);
        hesapla();
    });

    el.tevkifatPay.addEventListener("input", hesapla);
    el.tevkifatPay.addEventListener("change", () => {
        const val = parseFloat(el.tevkifatPay.value);
        el.tevkifatPay.value = Math.round(clamp(Number.isFinite(val) ? val : 1, 1, 10));
        hesapla();
    });

    el.stopajOran.addEventListener("input", hesapla);
    el.stopajOran.addEventListener("change", () => {
        el.stopajOran.value = clamp(parseFloat(el.stopajOran.value), 0, 100);
        hesapla();
    });

    el.kdvDurum.addEventListener("change", uiGuncelle);
    el.stopajDurum.addEventListener("change", uiGuncelle);
    el.yazdirBtn.addEventListener("click", () => window.print());
    el.darkBtn.addEventListener("click", toggleDark);

    colorDots.forEach((dot) => {
        dot.addEventListener("click", () => setTheme(dot.dataset.cmyk));
    });

    setTodayDate();
    el.musteri.value = storage.get("smm-musteri") || "";
    el.aciklama.value = storage.get("smm-aciklama") || "";

    setTheme(storage.get("smm-theme"));

    if (storage.get("smm-dark") === "true") {
        root.classList.add("dark-mode");
    }
    updateDarkButtonLabel();

    uiGuncelle();
});