import CardSymptom from "../components/CardSymptom.jsx";
import { getUser } from "../utils/SaveSession.js";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db.jsx";
import { useState } from "react";
import { calculateTreeCF, toPercent } from "../utils/CalculateCF.js";
import { getSuggestion } from "../utils/Suggestion.js";

const DiagnosisInput = () => {
    const user = getUser();
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [tips, setTips] = useState([]);

    const symptoms = useLiveQuery(() => db.symptoms.toArray());
    const rules = useLiveQuery(() => db.rules.toArray());

    // bar percentage jantung abnormal
    const barWidth = result
        ? Math.min(100, Math.max(0, result.dominantCF * 100))
        : 0;

    // ini buat handle misal ngetik di form terus berubah2
    const handleChange = (code, value) => {
        setAnswers((prev) => ({ ...prev, [code]: value }));
    };


    // handle submit dari pertanyaaan
    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submit clicked", { answers, symptomsCount: symptoms?.length, rulesCount: rules?.length });


        // ini cek symptoms masih ada yang kosong
        if (!symptoms?.length || !rules?.length) {
            console.warn("Symptoms or rules not loaded yet. Check IndexedDB 'cf-heart'.");
            return ;
        }

        try {
            // ngambil ambil user input terus ke variable
            const inputs = symptoms.map((s) => ({
                code: s.code,
                name: s.name,
                category: s.category,
                cfUser: Number(answers[s.code] ?? 0),
                cfExpert: 0,
            }));

            // manggil calculate untuk ngitung hasil
            const diagnosisResult = calculateTreeCF(rules, answers);

            // hasil dari user input di taoh ke db
            await db.diagnoses.add({
                userId: user?.id ?? null,
                createdAt: Date.now(),
                inputs,
                matchedRules: diagnosisResult.matchedRules,
                normalCF: diagnosisResult.normal,
                abnormalCF: diagnosisResult.abnormal,
                result: diagnosisResult.dominantCF,
                label: diagnosisResult.label,
            });

            // nyimpen hasil ke dalam variale
            setResult(diagnosisResult);

            // ini nympen tips2 ke dalam variable
            setTips(getSuggestion(inputs) || []);
        } catch (err) {
            console.error("Failed to calculate diagnosis:", err);
        }
    };


    // ini buat reset form balik ke nilai awal
    const handleReset = () => {
        setAnswers({});
        setResult(null);
        setTips([]);
    };

    return (
        // ini head
        <div className="min-h-screen mx-auto bg-[#E4EBE8] pt-10 pb-16">
            <h1 className="font-bold ml-20 mt-10 text-2xl">Halo, {user?.username}</h1>
            <p className="ml-20 mt-3">Jawab kondisi rentang kesehatan Anda sesuai tingkat keyakinan di bawah</p>

            {/* Ngecek  variable kosong ga, kalo engga nampilin pertanyaan */}
            {symptoms?.length > 0 && (
                <form onSubmit={handleSubmit} className="rounded-2xl p-6">
                    {symptoms.map((s) => (
                        <CardSymptom
                            key={s.code}
                            symptom={s.name}
                            category={s.category}
                            value={answers[s.code] ?? ""}
                            onChange={(value) => handleChange(s.code, value)}
                        />
                    ))}

                    {/*Tampilan hasil dari diagnoisi*/}
                    {result !== null && (
                        <div className="bg-white rounded-xl shadow-md p-6 mx-10 mt-7">
                            <p className="text-sm text-gray-500 ml-5">Hasil Diagnosis</p>
                            <p className="text-4xl font-bold text-[#1F6B5C] mt-1 ml-5">
                                {/*Percent yang paling gede*/}
                                {toPercent(result.dominantCF)}%
                            </p>
                            <p className="text-gray-700 font-semibold ml-5">{result.label}</p>

                            <div className="flex gap-6 text-sm text-gray-600 mt-2 ml-5">
                                {/*percent normal*/}
                                <span>Normal: <strong>{toPercent(result.normal)}%</strong></span>
                                {/*Percent abnormal*/}
                                <span>Abnormal: <strong>{toPercent(result.abnormal)}%</strong></span>
                            </div>

                            <div className="h-2 bg-gray-200 rounded-full mt-4 mx-5 overflow-hidden">
                                <div
                                    className="h-full bg-[#1F6B5C]"

                                    style={{ width: `${barWidth}%` }}
                                />
                            </div>

                            {/*Menampilkan Saran*/}
                            <p className="text-sm text-gray-500 mt-6 ml-5">Saran</p>
                            {tips.length > 0 ? (
                                <ul className="list-disc pl-5 text-gray-700 mt-1 mx-5 space-y-1">
                                    {tips.map((tip, index) => (
                                        <li key={index}>{tip}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-700 mt-1 mx-5">
                                    Tidak ada gejala signifikan. Tetap jaga pola makan dan rutin berolahraga.
                                </p>
                            )}

                            <p className="text-xs text-gray-500 mt-4 mx-5">
                                Ini hanya edukasi expert system, Bukan real diagnosis medikal. Temui Dokter untuk concern lebih lanjut
                            </p>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="mt-4 ml-5 text-sm text-[#1F6B5C] hover:underline"
                            >
                                Coba lagi
                            </button>
                        </div>
                    )}

                    <div className="mx-10 mt-7">
                        <button
                            type="submit"
                            className="w-full bg-[#1F6B5C] hover:bg-[#195A4D] text-white font-medium py-3 rounded-md transition"
                        >
                            Hitung Hasil
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default DiagnosisInput;