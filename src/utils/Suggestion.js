// Mengambil suggestion berdasarkan kondisi / rentang gejala yang dipilih user

// Minimal cf pada setiap gejala (jika ingin memunculkan suggest)
export const MIN_CF = 0.4;

// Maksimal suggest yang ditampilkan
export const MAX_TIPS = 3;

export const SUGGESTIONS = {
    EA_Y: "Hentikan aktivitas saat nyeri dada muncul, periksakan ke dokter, dan segera ke IGD jika nyeri tidak mereda.",
    CHOL_LE_105: "Konsultasikan kadar kolesterol yang sangat rendah ke dokter dan jaga asupan nutrisi seimbang.",
    CHOL_106_125: "Pantau kadar kolesterol secara berkala dan diskusikan hasilnya dengan tenaga medis.",
    CHOL_126_171: "Pertahankan pola makan sehat dan periksa kadar kolesterol secara rutin.",
    CHOL_172_243: "Kurangi gorengan serta makanan tinggi lemak jenuh, perbanyak sayur, buah, dan serat.",
    CHOL_244_480: "Batasi makanan tinggi kolesterol dan lemak jenuh, tingkatkan aktivitas fisik ringan, serta periksakan ke dokter.",
    HR_LE_80: "Perhatikan respons detak jantung saat beraktivitas dan konsultasikan ke dokter bila disertai keluhan.",
    HR_81_110: "Lakukan olahraga ringan secara bertahap dan pantau respons detak jantung Anda.",
    HR_GT_110: "Sesuaikan intensitas latihan fisik dengan kondisi tubuh dan konsultasikan bila detak jantung terasa terlalu cepat.",
    BP_LE_115: "Cukupi asupan cairan dan perhatikan gejala pusing atau lemas saat beraktivitas.",
    BP_116_137: "Kurangi konsumsi garam berlebih dan pantau tekanan darah secara berkala.",
    BP_GT_137: "Kurangi garam dan makanan olahan, kelola stres, serta rutin cek tekanan darah ke dokter.",
};

// Mengambil input user dan memfilter untuk mencari kondisi mana yang paling besar cfUser-nya
export function getSuggestion(inputs = []) {
    return inputs
        .filter((item) => Number(item.cfUser ?? 0) >= MIN_CF && SUGGESTIONS[item.code])
        .sort((a, b) => Number(b.cfUser ?? 0) - Number(a.cfUser ?? 0))
        .slice(0, MAX_TIPS)
        .map((item) => SUGGESTIONS[item.code]);
}