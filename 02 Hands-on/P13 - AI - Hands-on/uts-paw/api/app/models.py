from sqlalchemy import String, Integer, Text, ForeignKey, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Kategori(Base):
    __tablename__ = "kategori"
    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(30), unique=True)
    items: Mapped[list["Item"]] = relationship(back_populates="kategori")

class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("char_length(judul) >= 3", name="ck_item_judul"),
        CheckConstraint("harga_tiket >= 0", name="ck_item_harga"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100))
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"))
    kabupaten: Mapped[str] = mapped_column(String(50))
    harga_tiket: Mapped[int] = mapped_column(Integer, default=0)
    jam_buka: Mapped[str] = mapped_column(String(20))
    deskripsi: Mapped[str | None] = mapped_column(Text)
    kategori: Mapped[Kategori] = relationship(back_populates="items")