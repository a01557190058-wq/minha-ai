"""Retrieval evaluation over data/eval/questions.json (50 Arabic questions).

Reports Hit@1 / Hit@3 / Hit@6 (expected doc in top-k) and a citation proxy:
whether the top-1 source URL equals the expected opportunity's official URL.
Run:  python eval/run_eval.py            (needs api deps only for store import;
       core retrieval is stdlib-only, so it also runs bare-metal.)
"""
import json, sys
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "api"))
from app.store import STORE          # noqa
from app.normalize import rewrite_dialect  # noqa

def main():
    qs = json.loads((ROOT / "data" / "eval" / "questions.json").read_text(encoding="utf-8"))
    h1 = h3 = h6 = cite = 0; misses = []
    for q in qs:
        hits = STORE.search(q["question_ar"], q.get("filters") or {}, top_k=6, rewritten=rewrite_dialect(q["question_ar"]))
        got = [h["chunk"].doc_id for h in hits]; exp = set(q["expected_ids"])
        if got[:1] and exp & set(got[:1]): h1 += 1
        if exp & set(got[:3]): h3 += 1
        if exp & set(got[:6]): h6 += 1
        else: misses.append((q["id"], q["question_ar"][:60], got))
        top_url = STORE.opp_by_id.get(got[0], {}).get("source_url") if got else None
        exp_urls = {STORE.opp_by_id[i]["source_url"] for i in exp if i in STORE.opp_by_id}
        if top_url in exp_urls: cite += 1
    n = len(qs)
    print(f"questions={n}  Hit@1={h1/n:.1%}  Hit@3={h3/n:.1%}  Hit@6={h6/n:.1%}  citation_top1={cite/n:.1%}")
    for m in misses: print("  MISS", m)
    return {"hit1": h1/n, "hit3": h3/n, "hit6": h6/n, "citation": cite/n}

if __name__ == "__main__":
    main()
