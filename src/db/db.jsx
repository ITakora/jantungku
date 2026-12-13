import Dexie from 'dexie';

export const db = new Dexie('cf-heart');
export const NORMAL_ID = 1;
export const ABNORMAL_ID = 2;

export const TREE_SYMPTOMS = [
    // 1. Exercise Angina
    { code: 'Q_EA', name: 'Apakah Anda mengalami nyeri dada saat berolahraga?', category: 'Exercise Angina' },

    // 2. Cholesterol (Dibuat terpisah agar akurat dengan aturan G03 dan G04)
    { code: 'Q_CHOL_1', name: 'Apakah kadar kolesterol total Anda <= 105 mg/dL?', category: 'Cholesterol' },
    { code: 'Q_CHOL_2', name: 'Apakah kadar kolesterol total Anda berada di rentang 106 – 125 mg/dL?', category: 'Cholesterol' },
    { code: 'Q_CHOL_3', name: 'Apakah kadar kolesterol total Anda berada di rentang 126 – 171 mg/dL?', category: 'Cholesterol' },
    { code: 'Q_CHOL_4', name: 'Apakah kadar kolesterol total Anda berada di rentang 172 – 243 mg/dL?', category: 'Cholesterol' },
    { code: 'Q_CHOL_5', name: 'Apakah kadar kolesterol total Anda berada di rentang 244 – 410 mg/dL?', category: 'Cholesterol' },
    { code: 'Q_CHOL_6', name: 'Apakah kadar kolesterol total Anda > 410 mg/dL?', category: 'Cholesterol' },

    // 3. Max HR
    { code: 'Q_HR_1', name: 'Apakah detak jantung maksimal Anda <= 80 bpm?', category: 'Max HR' },
    { code: 'Q_HR_2', name: 'Apakah detak jantung maksimal Anda berada di rentang 81 – 110 bpm?', category: 'Max HR' },
    { code: 'Q_HR_3', name: 'Apakah detak jantung maksimal Anda > 110 bpm?', category: 'Max HR' },

    // 4. Resting BP
    { code: 'Q_BP_1', name: 'Apakah tekanan darah istirahat Anda <= 107 mmHg?', category: 'Resting BP' },
    { code: 'Q_BP_2', name: 'Apakah tekanan darah istirahat Anda berada di rentang 108 – 115 mmHg?', category: 'Resting BP' },
    { code: 'Q_BP_3', name: 'Apakah tekanan darah istirahat Anda berada di rentang 116 – 137 mmHg?', category: 'Resting BP' },
    { code: 'Q_BP_4', name: 'Apakah tekanan darah istirahat Anda berada di rentang 138 – 175 mmHg?', category: 'Resting BP' },
    { code: 'Q_BP_5', name: 'Apakah tekanan darah istirahat Anda > 175 mmHg?', category: 'Resting BP' },
];

export const TREE_RULES = [
    { code: 'R1', conditions: ['G01', 'G06', 'G13'], cfExpert: 0.8, typeId: NORMAL_ID },
    { code: 'R2', conditions: ['G01', 'G06', 'G13', 'G15'], cfExpert: 0.8, typeId: NORMAL_ID },
    { code: 'R3', conditions: ['G01', 'G06', 'G13', 'G14', 'G21'], cfExpert: 0.6, typeId: NORMAL_ID },
    { code: 'R4', conditions: ['G01', 'G06', 'G13', 'G14', 'G19'], cfExpert: 0.8, typeId: NORMAL_ID },
    { code: 'R5', conditions: ['G01', 'G06', 'G13', 'G14', 'G18'], cfExpert: 0.6, typeId: NORMAL_ID },
    { code: 'R6', conditions: ['G02', 'G17', 'G07'], cfExpert: 0.8, typeId: NORMAL_ID },
    { code: 'R7', conditions: ['G02', 'G17', 'G03'], cfExpert: 0.6, typeId: NORMAL_ID },
    { code: 'R8', conditions: ['G02', 'G16', 'G09'], cfExpert: 0.6, typeId: NORMAL_ID },

    { code: 'R1', conditions: ['G01', 'G11'], cfExpert: 0.6, typeId: ABNORMAL_ID },
    { code: 'R2', conditions: ['G01', 'G06', 'G13', 'G14', 'G19'], cfExpert: 0.6, typeId: ABNORMAL_ID },
    { code: 'R3', conditions: ['G01', 'G06', 'G12'], cfExpert: 0.8, typeId: ABNORMAL_ID },
    { code: 'R4', conditions: ['G01', 'G04'], cfExpert: 0.4, typeId: ABNORMAL_ID },
    { code: 'R5', conditions: ['G02', 'G17', 'G08'], cfExpert: 0.6, typeId: ABNORMAL_ID },
    { code: 'R6', conditions: ['G02', 'G17', 'G05'], cfExpert: 0.6, typeId: ABNORMAL_ID },
    { code: 'R7', conditions: ['G02', 'G16', 'G10'], cfExpert: 0.6, typeId: ABNORMAL_ID },
];





db.version(4)
    .stores({
        types: '++id, &name',
        symptoms: 'code, name, category',
        rules: '++id, code, typeId, cfExpert',
        users: '++id, &username, password, role',
        diagnoses: '++id, userId, createdAt',
    })
    .upgrade(async (tx) => {
        await tx.table('symptoms').clear();
        await tx.table('rules').clear();
        await tx.table('symptoms').bulkAdd(TREE_SYMPTOMS);
        await tx.table('rules').bulkAdd(TREE_RULES);
    });

db.on('populate', async () => {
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