import { NORMAL_ID, ABNORMAL_ID } from '../db/db.jsx';

// 9 Level keyakinan user (-1.0 sampai 1.0)
export const CF_LEVELS = [
    { label: 'Sudah pasti tidak', value: -1.0 },
    { label: 'Hampir Pasti Tidak', value: -0.8 },
    { label: 'Kemungkinan Tidak', value: -0.6 },
    { label: 'Mungkin Tidak', value: -0.4 },
    { label: 'Tidak', value: 0 },
    { label: 'Mungkin', value: 0.4 },
    { label: 'Kemungkinan', value: 0.6 },
    { label: 'Hampir Pasti', value: 0.8 },
    { label: 'Sudah Pasti', value: 1.0 },
];

// Keyakinan untuk kondisi EA_N (tidak nyeri dada) ketika pengguna secara eksplisit
// menjawab "Tidak" (0) pada pertanyaan EA_Y. Mengikuti Tabel 5.3 laporan:
// Exercise Angina (False) = Probably (0.6). Ubah nilai ini jika ingin lebih/kurang yakin.
export const EA_NO_DEFAULT_CF = 0.6;

const isAnswered = (value) => value !== undefined && value !== null && value !== '';

function mapAnswersToGcodes(userAnswers) {
    const g = {};
    for (let i = 1; i <= 21; i++) g[`G${i.toString().padStart(2, '0')}`] = 0;

    // 1. Exercise Angina
    const ea = Number(userAnswers['Q_EA'] ?? 0);
    if (ea > 0) g['G02'] = ea;
    if (ea < 0) g['G01'] = -ea;

    // 2. Cholesterol
    const c1 = Number(userAnswers['Q_CHOL_1'] ?? 0); // <=105
    const c2 = Number(userAnswers['Q_CHOL_2'] ?? 0); // 106-125
    const c3 = Number(userAnswers['Q_CHOL_3'] ?? 0); // 126-171
    const c4 = Number(userAnswers['Q_CHOL_4'] ?? 0); // 172-243
    const c5 = Number(userAnswers['Q_CHOL_5'] ?? 0); // 244-410
    const c6 = Number(userAnswers['Q_CHOL_6'] ?? 0); // >410

    if (c1 > 0) { g['G03'] = c1; }
    g['G04'] = Math.max(g['G04'], c1, c2);
    g['G05'] = Math.max(g['G05'], c2, c3);
    g['G06'] = Math.max(g['G06'], c3, c4, c5);
    if (c4 > 0) { g['G07'] = c4; }
    g['G08'] = Math.max(g['G08'], c4, c5, c6);
    g['G09'] = Math.max(g['G09'], c1, c2, c3, c4);
    g['G10'] = Math.max(g['G10'], c5, c6);
    if (c6 > 0) { g['G11'] = c6; }

    // 3. Max HR
    const hr1 = Number(userAnswers['Q_HR_1'] ?? 0); // <=80
    const hr2 = Number(userAnswers['Q_HR_2'] ?? 0); // 81-110
    const hr3 = Number(userAnswers['Q_HR_3'] ?? 0); // >110

    if (hr1 > 0) { g['G12'] = hr1; }
    g['G13'] = Math.max(g['G13'], hr2, hr3); // <--- INI KUNCI PERBAIKANNYA
    if (hr2 > 0) { g['G14'] = hr2; }
    if (hr3 > 0) { g['G15'] = hr3; }

    // 4. Resting BP
    const bp1 = Number(userAnswers['Q_BP_1'] ?? 0); // <=107
    const bp2 = Number(userAnswers['Q_BP_2'] ?? 0); // 108-115
    const bp3 = Number(userAnswers['Q_BP_3'] ?? 0); // 116-137
    const bp4 = Number(userAnswers['Q_BP_4'] ?? 0); // 138-175
    const bp5 = Number(userAnswers['Q_BP_5'] ?? 0); // >175

    if (bp1 > 0) { g['G16'] = bp1; }
    g['G17'] = Math.max(g['G17'], bp2, bp3, bp4, bp5);
    g['G18'] = Math.max(g['G18'], bp1, bp2);
    if (bp3 > 0) { g['G19'] = bp3; }
    if (bp4 > 0) { g['G20'] = bp4; }
    if (bp5 > 0) { g['G21'] = bp5; }

    return g;
}

function getConditionCF(code, userAnswers) {
    if (code === 'EA_N') {
        const raw = userAnswers['EA_Y'];
        if (!isAnswered(raw)) return 0; // belum dijawab -> tidak ada bukti

        const eaY = Number(raw);
        if (eaY === 0) return EA_NO_DEFAULT_CF; // menjawab "Tidak"
        return -eaY; // negatif (menyangkal EA_Y) -> positif untuk EA_N; positif -> negatif (rule tidak aktif)
    }
    return Number(userAnswers[code] ?? 0);
}

// Menggabungkan nilai CF secara bertahap (CF_lama + CF_baru * (1 - CF_lama))
export function combineCFList(cfList = []) {
    let old = 0;
    for (const cf of cfList) {
        if (old >= 0 && cf >= 0) {
            old = old + cf * (1 - old);
        } else if (old <= 0 && cf <= 0) {
            old = old + cf * (1 + old);
        } else {
            const denom = 1 - Math.min(Math.abs(old), Math.abs(cf));
            old = denom === 0 ? 0 : (old + cf) / denom;
        }
    }
    return old;
}

// Perhitungan CF per rule:
// - Kondisi AND mengambil nilai keyakinan terkecil (MinCFei) dari input user
// - Dikalikan dengan CF Pakar rule (rule.cfExpert, kolom "CF Pakar" di laporan)
// - Digabungkan per tipe (Normal vs Abnormal) menggunakan combineCFList
export function calculateTreeCF(rules = [], userAnswers = {}) {
    const gcodes = mapAnswersToGcodes(userAnswers);

    const normalRuleCFs = [];
    const abnormalRuleCFs = [];
    const matchedRules = [];

    for (const rule of rules) {
        if (!rule.conditions?.length) continue;

        const conditionValues = rule.conditions.map((code) => gcodes[code] ?? 0);
        const minCfUser = Math.min(...conditionValues);

        // Rule hanya dihitung jika Min CF Evidence > 0 (sesuai laporan)
        if (minCfUser > 0) {
            const cfExpert = Number(rule.cfExpert ?? 0);
            const cfCalculated = minCfUser * cfExpert;

            matchedRules.push({
                code: rule.code,
                typeId: rule.typeId,
                minCfUser,
                cfExpert,
                cfCalculated,
            });

            if (rule.typeId === NORMAL_ID) {
                normalRuleCFs.push(cfCalculated);
            } else if (rule.typeId === ABNORMAL_ID) {
                abnormalRuleCFs.push(cfCalculated);
            }
        }
    }

    const normalCF = combineCFList(normalRuleCFs);
    const abnormalCF = combineCFList(abnormalRuleCFs);

    const hasMatch = matchedRules.length > 0;
    const isAbnormal = hasMatch && abnormalCF >= normalCF;
    const dominantCF = hasMatch ? (isAbnormal ? abnormalCF : normalCF) : 0;

    let label = 'Tidak dapat ditentukan';
    if (hasMatch) label = isAbnormal ? 'Jantung Abnormal' : 'Jantung Normal';

    return {
        normal: normalCF,
        abnormal: abnormalCF,
        dominantCF,
        label,
        isAbnormal,
        hasMatch,
        matchedRules,
    };
}

// Kompatibilitas jika ada bagian lain yang masih memanggil calculateCF
export function calculateCF(items = []) {
    const cfValues = items.map(({ cfUser, cfExpert }) => Number(cfUser) * Number(cfExpert));
    return combineCFList(cfValues);
}

export function toPercent(value) {
    return (Number(value || 0) * 100).toFixed(2);
}
