
// ini untuk mengakses value cf di website kita dengan mudah
export const CF_LEVELS = [

    {label: "Sudah pasti tidak", value: -1.0},
    {label: "Hampir Pasti Tidak", value: -0.8},
    {label: "Kemungkinan Tidak", value: -0.6},
    {label: "Mungkin Tidak", value: -0.4},
    { label: 'Tidak', value: 0 },
    { label: 'Mungkin', value: 0.4 },
    { label: 'Kemungkinan', value: 0.6 },
    { label: 'Hampir Pasti', value: 0.8 },
    { label: 'Sudah Pasti', value: 1.0 },
];


// perhitungan rumus cf value
export function calculateCF(items) {
    let old = 0;
    for (const { cfUser, cfExpert } of items) {
        const cf = cfUser * cfExpert;
        // perhitungan cf jika nilinya postive
        if (old >= 0 && cf >= 0) {
            old = old + cf * (1 - old);

            //perhitungan cf jika bernilai negative
        } else if (old <= 0 && cf <= 0) {
            old = old + cf * (1 + old);

            // perhitungan cf jika bernilai positive dan negative
        }else {
            old = (old + cf) / (1 - Math.min(Math.abs(old), Math.abs(cf)));
        }
    }

    return old;
}


//mengubah nilai kedalam bentuk persentase
export function toPercent(value) {

    return (value * 100).toFixed(2);
}