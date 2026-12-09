from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Kategori, Item

app = FastAPI(title="API Destinasi Wisata Lampung")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])

class ItemIn(BaseModel):
    judul: str = Field(min_length=3, max_length=100)
    kategori: str
    kabupaten: str = Field(min_length=1, max_length=50)
    hargaTiket: int = Field(ge=0)
    jamBuka: str = Field(min_length=1, max_length=20)

class ItemOut(ItemIn):
    id: int

def ke_json(item: Item) -> ItemOut:
    return ItemOut(id=item.id, judul=item.judul, kategori=item.kategori.nama,
                   kabupaten=item.kabupaten, hargaTiket=item.harga_tiket, jamBuka=item.jam_buka)

def cari_item(id: int, db: Session) -> Item:
    item = db.get(Item, id)
    if not item:
        raise HTTPException(404, "Item tidak ditemukan")
    return item

def cari_kategori(nama: str, db: Session) -> Kategori:
    kategori = db.scalar(select(Kategori).where(Kategori.nama == nama))
    if not kategori:
        raise HTTPException(422, f"Kategori '{nama}' tidak ada")
    return kategori

@app.get("/kategori")
def daftar_kategori(db: Session = Depends(get_db)):
    return [k.nama for k in db.scalars(select(Kategori).order_by(Kategori.id))]

@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: Session = Depends(get_db)):
    return [ke_json(i) for i in db.scalars(select(Item).order_by(Item.id))]

@app.get("/item/{id}", response_model=ItemOut)
def detail_item(id: int, db: Session = Depends(get_db)):
    return ke_json(cari_item(id, db))

@app.post("/item", status_code=201, response_model=ItemOut)
def tambah_item(data: ItemIn, db: Session = Depends(get_db)):
    item = Item(judul=data.judul, kategori=cari_kategori(data.kategori, db), kabupaten=data.kabupaten,
                harga_tiket=data.hargaTiket, jam_buka=data.jamBuka)
    db.add(item)
    db.commit()
    db.refresh(item)
    return ke_json(item)

@app.put("/item/{id}", response_model=ItemOut)
def ubah_item(id: int, data: ItemIn, db: Session = Depends(get_db)):
    item = cari_item(id, db)
    item.judul = data.judul
    item.kategori = cari_kategori(data.kategori, db)
    item.kabupaten = data.kabupaten
    item.harga_tiket = data.hargaTiket
    item.jam_buka = data.jamBuka
    db.commit()
    db.refresh(item)
    return ke_json(item)

@app.delete("/item/{id}", status_code=204)
def hapus_item(id: int, db: Session = Depends(get_db)):
    db.delete(cari_item(id, db))
    db.commit()