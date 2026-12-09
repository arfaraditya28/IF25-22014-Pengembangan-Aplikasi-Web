from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None

class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
    id: int

@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = 10, db: Session = Depends(get_db)):
    q = select(Matkul).order_by(Matkul.id)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    return db.scalars(q.limit(batas)).all()

@app.post("/matkul", status_code=201, response_model=MatkulOut)
def tambah_matkul(data: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul).where(Matkul.kode == data.kode)):
        raise HTTPException(409, "Kode sudah ada")
    m = Matkul(**data.model_dump())
    db.add(m)
    db.commit()
    db.refresh(m)
    return m