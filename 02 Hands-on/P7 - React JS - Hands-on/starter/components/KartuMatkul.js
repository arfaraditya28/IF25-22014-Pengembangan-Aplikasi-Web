import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, diambil, bisaAmbil, onAmbil }) {
  return (
    <article className={gaya.kartu}>
      <h3>{nama}</h3>
      <p>{kode} · {sks} SKS</p>
      <button onClick={onAmbil} disabled={diambil || !bisaAmbil}>
        {diambil ? "Sudah diambil" : "Ambil"}
      </button>
    </article>
  );
}