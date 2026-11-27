import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db.jsx";

const CF_OPTIONS = [0.4, 0.6, 0.8, 1.0];
const emptyForm = { code: "", name: "", categoryId: "", cfExpert: "" };

const badgeClass = (name) =>
    name === "Abnormal"
        ? "bg-red-50 text-red-700"
        : name === "Normal"
            ? "bg-green-50 text-green-800"
            : "bg-gray-100 text-gray-700";

const SymptomsInput = () => {

    const symptoms = useLiveQuery(() => db.symptoms.orderBy("code").toArray());
    const categories = useLiveQuery(() => db.categories.toArray());

    const [form, setForm] = useState(emptyForm);
    const [editingCode, setEditingCode] = useState(null);
    const [error, setError] = useState("");

    const [categoryName, setCategoryName] = useState("");
    const [categoryError, setCategoryError] = useState("");

    if (!symptoms || !categories) {
        return <p className="px-4 pt-24 text-gray-500">Memuat data...</p>;
    }

    const categoryById = Object.fromEntries(categories.map((c) => [c.id, c.name]));



    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingCode(null);
        setError("");
    };

    const handleEdit = (symptom) => {
        setEditingCode(symptom.code);
        setForm({
            code: symptom.code,
            name: symptom.name,
            categoryId: String(symptom.categoryId ?? ""),
            cfExpert: String(symptom.cfExpert),
        });
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const code = form.code.trim().toUpperCase();
        const name = form.name.trim();
        const categoryId = Number(form.categoryId);
        const cfExpert = parseFloat(form.cfExpert);

        if (!code || !name) {
            setError("Code dan nama wajib diisi");
            return;
        }
        if (!form.categoryId || !categoryById[categoryId]) {
            setError("Pilih kategori");
            return;
        }
        if (!CF_OPTIONS.includes(cfExpert)) {
            setError("Pilih value diantara (0.4, 0.6, 0.8 or 1.0)");
            return;
        }

        try {
            if (editingCode) {
                await db.symptoms.update(editingCode, { name, cfExpert, categoryId });
            } else {
                const exists = await db.symptoms.get(code);
                if (exists) {
                    setError(`Code ${code} sudah ada`);
                    return;
                }
                await db.symptoms.add({ code, name, cfExpert, categoryId });
            }
            resetForm();
        } catch (err) {
            console.error("Save symptom failed:", err);
            setError("Gagal menyimpan. Buka console browser untuk melihat penyebabnya.");
        }
    };



    const handleAddCategory = async (e) => {
        e.preventDefault();
        setCategoryError("");

        const name = categoryName.trim();
        if (!name) {
            setCategoryError("Nama kategori wajib diisi");
            return;
        }
        if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
            setCategoryError(`Kategori ${name} sudah ada`);
            return;
        }

        try {
            await db.categories.add({ name });
            setCategoryName("");
        } catch (err) {
            console.error("Add category failed:", err);
            setCategoryError("Gagal menambah kategori.");
        }
    };



    return (
        <>
            <div className="min-h-screen bg-[#E4EBE8] px-4 pt-24 pb-10">
                <div className="max-w-9xl mx-auto space-y-6">

                    <div className="bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-bold text-gray-800">Kategori</h2>
                        <p className="text-sm text-gray-500 mt-1 mb-4">
                            Kategori menunjukkan arah sebuah gejala, misalnya Normal atau Abnormal.
                            Pilih salah satunya saat menambah gejala.
                        </p>

                        <form onSubmit={handleAddCategory} className="flex gap-3">
                            <input
                                type="text"
                                name="categoryName"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                placeholder="Nama kategori"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100"
                            />
                            <button
                                type="submit"
                                className="bg-[#1F6B5C] hover:bg-[#195A4D] text-white font-medium px-5 py-2 rounded-md transition"
                            >
                                Tambah
                            </button>
                        </form>

                        {categoryError && (
                            <p className="text-sm text-red-600 mt-3">{categoryError}</p>
                        )}


                    </div>

                    <div className="bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            {editingCode ? `Edit Gejala (${editingCode})` : "Tambah Gejala"}
                        </h2>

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
                                    Kategori
                                </label>
                                <select
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100 bg-white"
                                >
                                    <option value="">Pilih kategori</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    CF Expert
                                </label>
                                <select
                                    name="cfExpert"
                                    value={form.cfExpert}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F6B5C] disabled:bg-gray-100 bg-white"
                                >
                                    <option value="">Select value</option>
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
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Symptoms</h2>

                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-600 border-b ">
                            <tr>
                                <th className="py-2 pr-4">Code</th>
                                <th className="py-2 pr-4">Gejala</th>
                                <th className="py-2 pr-4">Kategori</th>
                                <th className="py-2 pr-4">CF Expert</th>
                                <th className="py-2 text-right">Aksi</th>
                            </tr>
                            </thead>
                            <tbody>
                            {symptoms.map((s) => (
                                <tr key={s.code} className="border-b last:border-0">
                                    <td className="py-2 pr-4 font-medium">{s.code}</td>
                                    <td className="py-2 pr-4">{s.name}</td>
                                    <td className="py-2 pr-4">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass(categoryById[s.categoryId])}`}
                                        >
                                                {categoryById[s.categoryId] ?? "-"}
                                            </span>
                                    </td>
                                    <td className="py-2 pr-4">{s.cfExpert}</td>
                                    <td className="py-2 text-right">
                                        <button
                                            onClick={() => handleEdit(s)}
                                            className="t-4 text-sm text-white p-3 bg-[#1F6B5C] hover:bg-[#195A4D] rounded-xl font-medium"
                                        >
                                            Edit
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