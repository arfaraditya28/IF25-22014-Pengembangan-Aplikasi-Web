// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
"use client";
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000";
const BATAS_SKS = 21; // 20 + B, B = 1 (NIM 124140015)

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [diambil, setDiambil] = useState([]);

  // state formulir
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  const [galatForm, setGalatForm] = useState({});
  const [sukses, setSukses] = useState("");

  function muatData() {
    fetch(`${API}/matkul`)
      .then((res) => {
        if (!res.ok) throw new Error(res.status);
        return res.json();
      })
      .then(setMatkul)
      .catch(() => setGalat("Gagal memuat data dari API"))
      .finally(() => setMemuat(false));
  }

  useEffect(muatData, []);

  async function kirim(e) {
    e.preventDefault();
    setGalatForm({});
    setSukses("");

    const res = await fetch(`${API}/matkul`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode: form.kode, nama: form.nama, sks: Number(form.sks) }),
    });

    if (res.status === 201) {
      setSukses("Mata kuliah berhasil ditambahkan");
      setForm({ kode: "", nama: "", sks: "" });
      muatData();
    } else if (res.status === 422) {
      const data = await res.json();
      const pesan = {};
      data.detail.forEach((d) => {
        pesan[d.loc[1]] = d.msg; // loc[1] = nama kolom: kode / nama / sks
      });
      setGalatForm(pesan);
    } else if (res.status === 409) {
      setGalatForm({ kode: "Kode sudah ada" });
    }
  }

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const totalSks = matkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((total, m) => total + m.sks, 0);

  return (
    <main>
      <h1>Mata kuliah</h1>

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim}>
        <div>
          <label>Kode </label>
          <input name="kode" value={form.kode} onChange={ubah} placeholder="IF25-30001" />
          {galatForm.kode && <p role="alert">{galatForm.kode}</p>}
        </div>
        <div>
          <label>Nama </label>
          <input name="nama" value={form.nama} onChange={ubah} />
          {galatForm.nama && <p role="alert">{galatForm.nama}</p>}
        </div>
        <div>
          <label>SKS </label>
          <input name="sks" value={form.sks} onChange={ubah} />
          {galatForm.sks && <p role="alert">{galatForm.sks}</p>}
        </div>
        <button type="submit">Tambah</button>
        {sukses && <p>{sukses}</p>}
      </form>

      <p>Total SKS: {totalSks} / {BATAS_SKS}</p>
      {memuat && <p>Memuat...</p>}
      {galat && <p role="alert">{galat}</p>}
      {matkul.map((m) => (
        <KartuMatkul
          key={m.kode}
          {...m}
          diambil={diambil.includes(m.kode)}
          bisaAmbil={totalSks + m.sks <= BATAS_SKS}
          onAmbil={() => setDiambil([...diambil, m.kode])}
        />
      ))}
    </main>
  );
}