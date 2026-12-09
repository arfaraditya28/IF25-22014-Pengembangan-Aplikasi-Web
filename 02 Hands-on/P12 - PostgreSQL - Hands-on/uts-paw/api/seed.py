import json
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Kategori, Item

KATEGORI = ["Pantai", "Taman", "Wisata Alam", "Air Terjun", "Gunung", "Kuliner"]
FILE = Path(__file__).parent.parent / "app" / "public" / "data" / "koleksi.json"

with Session(engine) as db:
    if db.scalar(select(Item).limit(1)):
        print("Data sudah ada, seed dilewati.")
    else:
        peta = {}
        for nama in KATEGORI:
            k = Kategori(nama=nama)
            db.add(k)
            peta[nama] = k
        for d in json.loads(FILE.read_text(encoding="utf-8")):
            db.add(Item(
                judul=d["judul"],
                kategori=peta[d["kategori"]],
                kabupaten=d["kabupaten"],
                harga_tiket=d["hargaTiket"],
                jam_buka=d["jamBuka"],
            ))
        db.commit()
        print("Seed selesai:", len(KATEGORI), "kategori dan 10 item.")