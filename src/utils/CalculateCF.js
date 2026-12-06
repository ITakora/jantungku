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

function getConditionCF(code, userAnswers) {
    if (code === 'EA_N') {
        const eaY = Number(userAnswers['EA_Y'] ?? 0);
        return eaY === 0 ? 0 : -eaY;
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
// - Kondisi AND mengambil nilai keyakinan terkecil (min)
// - Dikalikan dengan bobot rule (rule.cfRule)
// - Digabungkan per tipe (Normal vs Abnormal) menggunakan combineCFList
export function calculateTreeCF(rules = [], userAnswers = {}) {
    const normalRuleCFs = [];
    const abnormalRuleCFs = [];
    const matchedRules = [];

    for (const rule of rules) {
        const conditionValues = rule.conditions.map((code) => getConditionCF(code, userAnswers));
        const minCfUser = Math.min(...conditionValues);

        if (minCfUser > 0) {
            const cfRule = minCfUser * Number(rule.cfRule ?? rule.cfExpert ?? 0);

            matchedRules.push({
                code: rule.code,
                typeId: rule.typeId,
                minCfUser,
                cfRule: Number(rule.cfRule ?? rule.cfExpert ?? 0),
                cfCalculated: cfRule,
            });

            if (rule.typeId === NORMAL_ID) {
                normalRuleCFs.push(cfRule);
            } else if (rule.typeId === ABNORMAL_ID) {
                abnormalRuleCFs.push(cfRule);
            }
        }
    }

    const normalCF = combineCFList(normalRuleCFs);
    const abnormalCF = combineCFList(abnormalRuleCFs);

    const isAbnormal = abnormalCF >= normalCF;
    const dominantCF = isAbnormal ? abnormalCF : normalCF;

    return {
        normal: normalCF,
        abnormal: abnormalCF,
        dominantCF,
        label: isAbnormal ? 'Jantung Abnormal' : 'Jantung Normal',
        isAbnormal,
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