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
    const normalRuleCFs = [];
    const abnormalRuleCFs = [];
    const matchedRules = [];

    for (const rule of rules) {
        if (!rule.conditions?.length) continue;

        const conditionValues = rule.conditions.map((code) => getConditionCF(code, userAnswers));
        const minCfUser = Math.min(...conditionValues);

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
    // Jika seri (dan ada rule yang cocok), dipilih Abnormal sebagai sikap konservatif.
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
