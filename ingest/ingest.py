"""Ingestion CLI — load seed JSON / CSV / MD / PDF-text into the vector index.

Usage:
  python ingest/ingest.py                      # rebuild index from data/seed/scholarships.json
  python ingest/ingest.py --file path/to/doc.md --title "…" --source https://…
  python ingest/ingest.py --csv data/extra.csv # columns: id,title_ar,title_en,provider,country,level,field,deadline,description_ar,eligibility_ar,source_url

Implementation note: this writes to api/data_local/uploaded.json, which the API
loads at startup (same normalizer + chunker as retrieval). With QDRANT_URL set,
the API also mirrors dense vectors to Qdrant. PDF: use PyMuPDF (fitz) in
production and pass extracted text as .txt, or POST the file to /api/admin/upload.
"""
import argparse, csv, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "api"))
from app.store import STORE, chunks_from_text  # noqa: E402

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file"); ap.add_argument("--title", default=""); ap.add_argument("--source", default="")
    ap.add_argument("--csv"); ap.add_argument("--reindex", action="store_true", default=True)
    a = ap.parse_args()
    if a.csv:
        rows = list(csv.DictReader(open(a.csv, encoding="utf-8-sig")))
        n = 0
        for r in rows:
            text = " ".join(str(v) for v in r.values() if v)
            STORE.chunks += list(chunks_from_text("csv-" + str(r.get("id", n)), r.get("title_ar") or r.get("title_en") or "CSV row", text,
                                                   {"source_url": r.get("source_url",""), "deadline": r.get("deadline"), "last_verified": None}))
            n += 1
        STORE._build(); print(f"indexed {n} csv rows; total chunks={len(STORE.chunks)}")
    elif a.file:
        text = Path(a.file).read_text(encoding="utf-8", errors="ignore")
        doc_id = STORE.add_document(a.title or Path(a.file).name, text, {"source_url": a.source, "last_verified": None})
        print(f"indexed doc {doc_id}; total chunks={len(STORE.chunks)}")
    else:
        print(STORE.reindex())
    print("docs:", len(STORE.by_doc), "| opportunities:", len(STORE.opportunities))

if __name__ == "__main__":
    main()
