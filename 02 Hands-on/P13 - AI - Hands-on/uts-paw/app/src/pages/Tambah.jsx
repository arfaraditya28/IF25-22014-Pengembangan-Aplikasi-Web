import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API = 'http://localhost:8000'
const AWAL = { judul: '', kategori: 'Pantai', kabupaten: '', hargaTiket: '', jamBuka: '', deskripsi: '' }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')

  const [memuatAI, setMemuatAI] = useState(false)
  const [detik, setDetik] = useState(0)
  const [galatAI, setGalatAI] = useState('')
  const [dariAI, setDariAI] = useState(false)
  const pengendali = useRef(null)
  const timer = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const buatDeskripsi = async () => {
    if (form.judul.trim().length < 3 || !form.kabupaten.trim()) {
      setGalatAI('Isi judul (minimal 3 karakter) dan kabupaten dulu.')
      return
    }
    setMemuatAI(true)
    setGalatAI('')
    setDetik(0)
    timer.current = setInterval(() => setDetik((d) => d + 1), 1000)
    pengendali.current = new AbortController()

    try {
      const res = await fetch(`${API}/ai/deskripsi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: form.judul.trim(),
          kategori: form.kategori,
          kabupaten: form.kabupaten.trim(),
        }),
        signal: pengendali.current.signal,
      })
      if (res.status === 502) throw new Error('AI gagal membuat deskripsi yang valid. Coba lagi atau tulis sendiri.')
      if (!res.ok) throw new Error(`Terjadi galat (status ${res.status}).`)
      const data = await res.json()
      setForm((f) => ({ ...f, deskripsi: data.deskripsi }))
      setDariAI(true)
    } catch (err) {
      if (err.name === 'AbortError') setGalatAI('Permintaan dibatalkan.')
      else if (err instanceof TypeError) setGalatAI('Server tidak bisa dihubungi. Pastikan API berjalan.')
      else setGalatAI(err.message)
    } finally {
      clearInterval(timer.current)
      setMemuatAI(false)
    }
  }

  const batalAI = () => pengendali.current?.abort()

  const simpan = (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }

    tambah({
      ...form,
      judul: form.judul.trim(),
      kabupaten: form.kabupaten.trim(),
      hargaTiket: Number(form.hargaTiket),
      jamBuka: form.jamBuka.trim(),
      deskripsi: form.deskripsi.trim() || null,
    })
    navigate('/koleksi')
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Tempat Destinasi Wisata Lampung</h1>

      <label htmlFor="judul">Judul Tempat Wisata</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} placeholder="Contoh: Kyokko Beach"/>
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option>Pantai</option>
        <option>Taman</option>
        <option>Wisata Alam</option>
        <option>Air Terjun</option>
        <option>Gunung</option>
        <option>Kuliner</option>
      </select>

      <label htmlFor="kabupaten">Kabupaten/Kota</label>
      <input id="kabupaten" name="kabupaten" value={form.kabupaten} onChange={ubah} placeholder="Contoh: Bandar Lampung"/>

      <label htmlFor="hargaTiket">Harga Tiket (Rp)</label>
      <input id="hargaTiket" name="hargaTiket" type="number" min="0" value={form.hargaTiket} onChange={ubah} placeholder="Contoh: 15000"/>

      <label htmlFor="jamBuka">Jam Buka</label>
      <input id="jamBuka" name="jamBuka" value={form.jamBuka} onChange={ubah} placeholder="Contoh: 08.00 - 17.00"/>

      <label htmlFor="deskripsi">
        Deskripsi {dariAI && <span className="label-ai">Dibuat AI</span>}
      </label>
      <textarea id="deskripsi" name="deskripsi" rows={4} maxLength={300} value={form.deskripsi} onChange={ubah}
        placeholder="Tulis sendiri atau klik Buat deskripsi (AI)"/>
      {dariAI && <p className="catatan-ai">Periksa dan sunting deskripsi ini sebelum disimpan.</p>}

      <div className="aksi-ai">
        <button type="button" onClick={buatDeskripsi} disabled={memuatAI}>
          {memuatAI ? 'Membuat...' : 'Buat deskripsi (AI)'}
        </button>
        {memuatAI && <button type="button" onClick={batalAI}>Batal</button>}
      </div>
      {memuatAI && <p className="status-ai">Sedang membuat deskripsi, biasanya 5 sampai 30 detik. Sudah {detik} detik.</p>}
      {galatAI && <p role="alert">{galatAI}</p>}

      <button type="submit" disabled={memuatAI}>Simpan</button>
    </form>
  )
}