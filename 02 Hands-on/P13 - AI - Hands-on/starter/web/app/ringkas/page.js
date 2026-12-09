"use client";
// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
import { useRef, useState } from "react";

const API = "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [detik, setDetik] = useState(0);
  const [hasil, setHasil] = useState(null);
  const [galat, setGalat] = useState("");
  const pengendali = useRef(null);
  const timer = useRef(null);

  async function ringkas() {
    setMemuat(true);
    setGalat("");
    setHasil(null);
    setDetik(0);
    timer.current = setInterval(() => setDetik((d) => d + 1), 1000);
    pengendali.current = new AbortController();

    try {
      const res = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: pengendali.current.signal,
      });
      if (res.status === 502) throw new Error("AI gagal membuat ringkasan yang valid. Coba lagi.");
      if (res.status === 422) throw new Error("Teks harus 50 sampai 4500 karakter.");
      if (!res.ok) throw new Error(`Terjadi galat (status ${res.status}).`);
      const data = await res.json();
      setHasil({ poin: data.poin.join("\n"), kategori: data.kategori });
    } catch (err) {
      if (err.name === "AbortError") setGalat("Permintaan dibatalkan.");
      else if (err instanceof TypeError) setGalat("Server tidak bisa dihubungi. Pastikan FastAPI berjalan.");
      else setGalat(err.message);
    } finally {
      clearInterval(timer.current);
      setMemuat(false);
    }
  }

  function batal() {
    pengendali.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <textarea
        rows={8}
        style={{ width: "100%" }}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel pengumuman di sini (minimal 50 karakter)"
      />
      <p>{teks.length} / 4500 karakter</p>

      <button onClick={ringkas} disabled={memuat || teks.length < 50}>
        {memuat ? "Meringkas..." : "Ringkas"}
      </button>
      {memuat && <button onClick={batal} style={{ marginLeft: 8 }}>Batal</button>}

      {memuat && <p>Sedang meringkas, biasanya 5 sampai 30 detik. Sudah {detik} detik.</p>}
      {galat && <p style={{ color: "crimson" }}>{galat}</p>}

      {hasil && (
        <section style={{ border: "1px solid #ccc", padding: 12, marginTop: 16 }}>
          <strong style={{ background: "#fde68a", padding: "2px 8px" }}>Dibuat AI</strong>
          <p>Periksa dan sunting sebelum dipakai.</p>
          <label>
            Poin:
            <textarea
              rows={5}
              style={{ width: "100%" }}
              value={hasil.poin}
              onChange={(e) => setHasil({ ...hasil, poin: e.target.value })}
            />
          </label>
          <label>
            Kategori:{" "}
            <select value={hasil.kategori} onChange={(e) => setHasil({ ...hasil, kategori: e.target.value })}>
              <option value="akademik">akademik</option>
              <option value="kemahasiswaan">kemahasiswaan</option>
              <option value="beasiswa">beasiswa</option>
              <option value="umum">umum</option>
            </select>
          </label>
        </section>
      )}
    </main>
  );
}