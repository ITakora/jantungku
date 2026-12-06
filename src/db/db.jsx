import Dexie from 'dexie';

export const db = new Dexie('cf-heart');
export const NORMAL_ID = 1;
export const ABNORMAL_ID = 2;


export const TREE_SYMPTOMS = [
    // 1. Exercise Angina (1 pertanyaan cukup, karena N adalah kebalikan dari Y)
    {
        code: 'EA_Y',
        name: 'Apakah Anda mengalami nyeri dada saat berolahraga (Exercise Angina = Ya)?',
        category: 'Exercise Angina',
    },

    // 2. Cholesterol (Dipadatkan menjadi 5 rentang)
    {
        code: 'CHOL_LE_105',
        name: 'Apakah kadar kolesterol total Anda berada di rentang <= 105 mg/dL?',
        category: 'Cholesterol',
    },
    {
        code: 'CHOL_106_125',
        name: 'Apakah kadar kolesterol total Anda berada di rentang 106 – 125 mg/dL?',
        category: 'Cholesterol',
    },
    {
        code: 'CHOL_126_171',
        name: 'Apakah kadar kolesterol total Anda berada di rentang 126 – 171 mg/dL?',
        category: 'Cholesterol',
    },
    {
        code: 'CHOL_172_243',
        name: 'Apakah kadar kolesterol total Anda berada di rentang 172 – 243 mg/dL?',
        category: 'Cholesterol',
    },
    {
        code: 'CHOL_244_480',
        name: 'Apakah kadar kolesterol total Anda berada di rentang 244 – 480 mg/dL (termasuk 410 / 478)?',
        category: 'Cholesterol',
    },

    // 3. Max HR (Dipadatkan menjadi 3 rentang)
    {
        code: 'HR_LE_80',
        name: 'Apakah detak jantung maksimal (Max HR) Anda berada di rentang <= 80 bpm?',
        category: 'Max HR',
    },
    {
        code: 'HR_81_110',
        name: 'Apakah detak jantung maksimal (Max HR) Anda berada di rentang 81 – 110 bpm?',
        category: 'Max HR',
    },
    {
        code: 'HR_GT_110',
        name: 'Apakah detak jantung maksimal (Max HR) Anda berada di rentang > 110 bpm?',
        category: 'Max HR',
    },

    // 4. Resting BP (Dipadatkan menjadi 3 rentang)
    {
        code: 'BP_LE_115',
        name: 'Apakah tekanan darah istirahat (Resting BP) Anda berada di rentang <= 115 mmHg?',
        category: 'Resting BP',
    },
    {
        code: 'BP_116_137',
        name: 'Apakah tekanan darah istirahat (Resting BP) Anda berada di rentang 116 – 137 mmHg?',
        category: 'Resting BP',
    },
    {
        code: 'BP_GT_137',
        name: 'Apakah tekanan darah istirahat (Resting BP) Anda berada di rentang > 137 mmHg (termasuk > 175 mmHg)?',
        category: 'Resting BP',
    },
];

// 15 Rule dari Decision Tree yang dipetakan ke 12 rentang di atas
// Catatan: 'EA_N' otomatis dihitung dari kebalikan jawaban 'EA_Y' (-1 * cfUser(EA_Y))
export const TREE_RULES = [
    // --- NORMAL RULES (Tabel 5.4) ---
    {
        code: 'RN01',
        conditions: ['EA_N', 'CHOL_126_171', 'HR_81_110'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN02',
        conditions: ['EA_N', 'CHOL_172_243', 'HR_GT_110'],
        cfRule: 0.6,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN03',
        conditions: ['EA_N', 'CHOL_244_480', 'HR_81_110', 'BP_GT_137'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN04',
        conditions: ['EA_N', 'CHOL_172_243', 'HR_81_110', 'BP_116_137'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN05',
        conditions: ['EA_N', 'CHOL_172_243', 'HR_81_110', 'BP_LE_115'],
        cfRule: 0.6,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN06',
        conditions: ['EA_Y', 'BP_116_137', 'CHOL_172_243'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN07',
        conditions: ['EA_Y', 'BP_116_137', 'CHOL_LE_105'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },
    {
        code: 'RN08',
        conditions: ['EA_Y', 'BP_LE_115', 'CHOL_172_243'],
        cfRule: 0.8,
        typeId: NORMAL_ID,
    },

    // --- ABNORMAL RULES (Tabel 5.5) ---
    {
        code: 'RA01',
        conditions: ['EA_N', 'CHOL_244_480'],
        cfRule: 0.6,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA02',
        conditions: ['EA_N', 'CHOL_172_243', 'HR_81_110', 'BP_GT_137'],
        cfRule: 0.6,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA03',
        conditions: ['EA_N', 'CHOL_172_243', 'HR_LE_80'],
        cfRule: 0.6,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA04',
        conditions: ['EA_N', 'CHOL_106_125'],
        cfRule: 0.6,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA05',
        conditions: ['EA_Y', 'BP_GT_137', 'CHOL_172_243'],
        cfRule: 0.8,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA06',
        conditions: ['EA_Y', 'BP_116_137', 'CHOL_126_171'],
        cfRule: 0.8,
        typeId: ABNORMAL_ID,
    },
    {
        code: 'RA07',
        conditions: ['EA_Y', 'BP_LE_115', 'CHOL_244_480'],
        cfRule: 0.8,
        typeId: ABNORMAL_ID,
    },
];

db.version(1).stores({
    types: '++id, &name',
    symptoms: 'code, name, cfExpert, category',
    rules: '++id, code, typeId, cfExpert',
    users: '++id, &username,password, role',
    diagnoses: '++id, userId,  createdAt',
});

db.on('populate',  async () => {
   await db.types.bulkAdd([
        { id: NORMAL_ID, name: 'Normal' },
        { id: ABNORMAL_ID, name: 'Abnormal' },
    ]);

    await db.symptoms.bulkAdd(TREE_SYMPTOMS);
    await db.rules.bulkAdd(TREE_RULES);

   await db.users.bulkAdd([
        { username: 'admin', password: 'admin123', role: 'admin' },
        { username: 'user', password: 'user123', role: 'user' },
    ]);
});