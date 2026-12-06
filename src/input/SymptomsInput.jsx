import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db.jsx";

// Ini form input admin


const CF_OPTIONS = [-1.0, -0.8, -0.6, -0.4, 0.0, 0.4, 0.6, 0.8, 1.0];
//buat place holder form kosong
const emptyForm = { code: "", name: "", typeId: "", cfExpert: "" };


const badgeClass = (name) =>
    name === "Abnormal"
        ? "bg-red-50 text-red-700"
        : name === "Normal"
            ? "bg-green-50 text-green-800"
            : "bg-gray-100 text-gray-700";

const SymptomsInput = () => {

    // ngambil data dari database
    const symptoms = useLiveQuery(() => db.symptoms.orderBy("code").toArray());
    const types = useLiveQuery(() => db.types.toArray());

    const [form, setForm] = useState(emptyForm);
    const [editingCode, setEditingCode] = useState(null);
    const [error, setError] = useState("");

    const [typeName, setCTypeName] = useState("");
    const [typeError, setTypeError] = useState("");

    if (!symptoms || !types) {
        return <p className="px-4 pt-24 text-gray-500">Memuat data...</p>;
    }

    const typeById = Object.fromEntries(types.map((c) => [c.id, c.name]));


    // handle valaue yang ada di form
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // handle reset form abis di submit
    const resetForm = () => {
        setForm(emptyForm);
        setEditingCode(null);
        setError("");
    };


    // handle buat edit gejala
    const handleEdit = (symptom) => {
        setEditingCode(symptom.code);
        setForm({
            code: symptom.code,
            name: symptom.name,
            typeId: String(symptom.typeId ?? ""),
            cfExpert: String(symptom.cfExpert),
        });
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };


    // handle delete gejala
    const handleDelete = async (symptom) => {
        const ok = window.confirm(
            `Hapus gejala ${symptom.code}?\n\n${symptom.name}\n\nRiwayat diagnosis lama tidak ikut terhapus.`
        );
        if (!ok) return;

        try {
            await db.symptoms.delete(symptom.code);
            if (editingCode === symptom.code) resetForm();
        } catch (err) {
            console.error("Delete symptom failed:", err);
            setError("Gagal menghapus gejala.");
        }
    };


    // submit gejala ke dalam database
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const code = form.code.trim().toUpperCase();
        const name = form.name.trim();
        const typeId = Number(form.typeId);
        const cfExpert = parseFloat(form.cfExpert);

        if (!code || !name) {
            setError("Code dan nama wajib diisi");
            return;
        }
        if (!form.typeId || !typeById[typeId]) {
            setError("Pilih kategori");
            return;
        }
        if (!CF_OPTIONS.includes(cfExpert)) {
            setError("Pilih nilai ");
            return;
        }

        try {
            if (editingCode) {
                await db.symptoms.update(editingCode, { name, cfExpert, typeId });
            } else {
                const exists = await db.symptoms.get(code);
                if (exists) {
                    setError(`Code ${code} sudah ada`);
                    return;
                }
                await db.symptoms.add({ code, name, cfExpert, typeId });
            }
            resetForm();
        } catch (err) {
            console.error("Save symptom failed:", err);
            setError("Gagal menyimpan.");
        }
    };


    // nambahin kategori ke dalam database
    const handleAddCategory = async (e) => {
        e.preventDefault();
        setTypeError("");

        const name = typeName.trim();
        if (!name) {
            setTypeError("Nama TIpe wajib diisi");
            return;
        }
        if (types.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
            setTypeError(`Tipe ${name} sudah ada`);
            return;
        }

        try {
            await db.types.add({ name });
            setCTypeName("");
        } catch (err) {
            console.error("Add category failed:", err);
            setTypeError("Gagal menambah kategori.");
        }
    };



    return (
        <>
            <div className="min-h-screen bg-[#E4EBE8] px-4 pt-24 pb-10">
                <div className="max-w-9xl mx-auto space-y-6">

                    <div className="bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Tipe</h2>

                        {/*Form buat nambahin category*/}
                        <form onSubmit={handleAddCategory} className="flex gap-3">
                            <input
                                type="text"
                                name="categoryName"
                                value={typeName}
                                onChange={(e) => setCTypeName(e.target.value)}
                                placeholder="Nama Tipe"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100"
                            />
                            <button
                                type="submit"
                                className="bg-[#1F6B5C] hover:bg-[#195A4D] text-white font-medium px-5 py-2 rounded-md transition"
                            >
                                Tambah
                            </button>
                        </form>

                        {typeError && (
                            <p className="text-sm text-red-600 mt-3">{typeError}</p>
                        )}


                    </div>

                    <div className="bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            {editingCode ? `Edit Gejala (${editingCode})` : "Tambah Gejala"}
                        </h2>
                        {/*form buat namabahin gejala*/}
                        <form
                            onSubmit={handleSubmit}
                            className="grid gap-4 sm:grid-cols-[1fr_3fr_1.5fr_1fr]"
                        >
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Code
                                </label>
                                <input
                                    type="text"
                                    name="code"
                                    value={form.code}
                                    onChange={handleChange}
                                    disabled={!!editingCode}
                                    placeholder="D10"
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Gejala
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Apakah ...?"
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tipe
                                </label>
                                <select
                                    name="typeId"
                                    value={form.typeId}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100 bg-white"
                                >
                                    <option value="">Pilih Tipe</option>
                                    {types.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    CF Pakar
                                </label>
                                <select
                                    name="cfExpert"
                                    value={form.cfExpert}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100 bg-white"
                                >
                                    <option value="">Pilih Nilai</option>
                                    {CF_OPTIONS.map((v) => (
                                        <option key={v} value={v}>
                                            {v.toFixed(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600 sm:col-span-4">{error}</p>
                            )}

                            <div className="flex gap-3 sm:col-span-4">
                                <button
                                    type="submit"
                                    className="bg-[#1F6B5C] hover:bg-[#195A4D] text-white font-medium px-5 py-2 rounded-md transition"
                                >
                                    {editingCode ? "Simpan Gejala" : "Tambah Gejala"}
                                </button>
                                {editingCode && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="border border-gray-300 text-gray-700 px-5 py-2 rounded-md hover:bg-gray-100 transition"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>


                    <div className="bg-white shadow-md rounded-xl p-6 overflow-x-auto">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Gejala</h2>
                        {/*  Table  */}
                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-600 border-b ">
                            <tr>
                                <th className="py-2 pr-4">Code</th>
                                <th className="py-2 pr-4">Pertanyaan</th>
                                <th className="py-2 pr-4">Tipe</th>
                                <th className="py-2 pr-4">CF Pakar</th>
                                <th className="py-2 text-right">Tambah atau Hapus</th>
                            </tr>
                            </thead>
                            <tbody>
                            {symptoms.map((s) => (
                                <tr key={s.code} className="border-b last:border-0">
                                    <td className="py-2 pr-4 font-medium">{s.code}</td>
                                    <td className="py-2 pr-4">{s.name}</td>
                                    <td className="py-2 pr-4">
                                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass(typeById[s.typeId])}`}>
                                            {typeById[s.typeId] ?? "-"}
                                        </span>
                                    </td>
                                    <td className="py-2 pr-4">{s.cfExpert}</td>
                                    <td className="py-2 text-right whitespace-nowrap">
                                        <button
                                            onClick={() => handleEdit(s)}
                                            className="t-4 text-sm text-white p-3 bg-[#1F6B5C] hover:bg-[#195A4D] rounded-xl font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(s)}
                                            className="ml-2 text-sm text-white p-3 bg-red-600 hover:bg-red-700 rounded-xl font-medium"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SymptomsInput;