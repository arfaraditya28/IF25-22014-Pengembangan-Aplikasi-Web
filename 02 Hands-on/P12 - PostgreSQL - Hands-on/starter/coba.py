from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    db.add(Matkul(kode="IF25-99998", nama="Teknologi Game", sks=3))

with Session(engine) as db:
    hasil = db.scalars(select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama))
    for m in hasil:
        print(m.kode, m.nama, m.sks)