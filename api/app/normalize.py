"""Arabic normalization + Egyptian-dialect -> MSA rewriting.

Applied identically at index time and query time, so variants like
أهليه / اهلية / ة ه all collide into the same tokens.
"""
import re

_TASHKEEL = re.compile(r"[\u064b-\u0652\u0640\u0670]")
def normalize_ar(text: str) -> str:
    if not text:
        return ""
    t = _TASHKEEL.sub("", text)
    t = (t.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ٱ", "ا")
           .replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
           .replace("ٰ", ""))
    return t.lower().strip()

# Keys are post-normalization forms. Values are MSA equivalents used for retrieval only.
DIALECT_MAP = {
    "عاوز": "اريد", "عايز": "اريد", "عايزه": "اريد", "عوز": "اريد", "اود": "اريد", "نفسي": "اريد",
    "ايه": "ما", "إيه": "ما", "ايش": "ما", "شنو": "ما",
    "امتي": "متي", "أمتي": "متي", "فين": "اين", "ازاي": "كيف", "ازى": "كيف", "كيفيه": "كيف",
    "كام": "كم", "بكام": "كم", "قد ايه": "كم",
    "دلوقتي": "الان", "هلا": "الان", "عشان": "لان", "علشان": "لان", "لأجل": "لان",
    "برا": "خارج", "بره": "خارج", "خارج مصر": "خارج", "ادور": "ابحث", "بدور": "ابحث", "ادوّر": "ابحث",
    "هقدم": "اقدم", "هقدّم": "اقدم", "اقدّم": "اقدم", "التقديم": "تقديم",
    "معدلي": "معدل", "معدلّي": "معدل", "معدل": "معدل", "ظروفي": "اهليه",
    "عايزين": "نريد", "محتاج": "اريد", "محتاجه": "اريد", "شروطها": "شروط", "شروطه": "شروط",
    "آخر": "اخر", "نهايه": "اخر", "ميعاد": "موعد", "معاد": "موعد", "بيتحدد": "موعد",
    "امكانياتي": "اهليه", "مؤهلاتي": "اهليه", "امكانيتي": "اهليه",
}
def rewrite_dialect(query: str) -> str:
    """Token-wise dialect -> MSA rewrite (retrieval only; original kept for display)."""
    n = normalize_ar(query)
    # phrase-level first, so "برا مصر" does not drag Egypt-mission docs to the top
    for src, dst in (("برا مصر", "خارج"), ("خارج مصر", "خارج"), ("بره مصر", "خارج")):
        n = n.replace(src, dst)
    toks = [DIALECT_MAP.get(t, t) for t in re.findall(r"[^\s]+", n)]
    # soft expansions for common intents with sparse seed coverage
    if any(t in toks for t in ("النساء", "نساء", "بنات", "شبابيه", "شبابية")):
        toks += ["قياده", "leadership", "women"]
    return " ".join(toks)

_WORD = re.compile(r"[\w\u0600-\u06FF]+", re.UNICODE)
STOPWORDS = {"ما","في","من","الي","علي","عن","اللي","ان","انا","هو","هي","هل","اقدر","اقدم","اريد","ابحث","فيها","علي","the","a","an","for","to","of","in","i","can","what","with"}
def tokenize(text: str) -> list:
    return [t for t in _WORD.findall(normalize_ar(text)) if t not in STOPWORDS and not (t.isdigit() and len(t) < 4)]

def ngrams(text: str) -> list:
    """Word unigrams+bigrams + char 3-grams (subword robustness for Arabic morphology)."""
    toks = tokenize(text)
    grams = list(toks)
    grams += [f"{toks[i]} {toks[i+1]}" for i in range(len(toks)-1)]
    for t in toks:
        p = f"#{t}#"
        grams += [p[i:i+3] for i in range(len(p)-2)]
    return grams

def is_arabic(text: str) -> bool:
    ar = sum(1 for ch in text if "\u0600" <= ch <= "\u06FF")
    en = sum(1 for ch in text if ch.isascii() and ch.isalpha())
    return ar >= max(3, en)

def sanitize(text: str, limit: int = 4000) -> str:
    if text is None:
        return ""
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", str(text))
    return text[:limit].strip()
