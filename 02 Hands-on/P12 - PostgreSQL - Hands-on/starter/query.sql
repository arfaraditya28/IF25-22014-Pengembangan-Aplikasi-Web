-- Bagian 1 no 1: buat basis data lalu jalankan schema.sql dan seed.sql
-- (di psql sebagai postgres)
-- CREATE USER arfa WITH PASSWORD '...';
-- CREATE DATABASE krs_124140015 OWNER arfa;
-- psql -U arfa -d krs_124140015 -f schema.sql
-- psql -U arfa -d krs_124140015 -f seed.sql

-- Bagian 1 no 2: tambah diri sendiri dan ambil tiga mata kuliah
INSERT INTO mahasiswa (nim, nama) VALUES ('124140015', 'Arfa');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3 FROM mahasiswa m, matkul k
WHERE m.nim = '124140015' AND k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21020');

-- Bagian 1 no 3: KRS lengkap semester 3 (JOIN tiga tabel)
SELECT m.nim, m.nama, k.kode, k.nama AS matkul, k.sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY m.nim;

-- Bagian 1 no 4: total SKS per mahasiswa di atas 6 (GROUP BY dan HAVING)
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
GROUP BY m.nim, m.nama
HAVING SUM(k.sks) > 6;
