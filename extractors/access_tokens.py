"""Count tokens in translations of the Universal Declaration of Human Rights.

Reads the translations in ``data/access/udhr`` (UDHR in XML project,
https://efele.net/udhr/) and writes ``data/access/udhr-token-counts.json``,
which ``extractors/access.py`` turns into ``src/data/language-tokens.json``.

It needs two packages and two published tokenizers, which are too big to commit:

- https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken
- https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B (``tokenizer.json``)

Run from the repository root, in a Python with ``tiktoken`` and ``tokenizers``:

    python3 extractors/access_tokens.py o200k_base.tiktoken tokenizer.json
"""

import json
import sys
import unicodedata
import xml.etree.ElementTree as ElementTree
from pathlib import Path

import tiktoken
import tiktoken_ext.openai_public as openai_public
from tiktoken.load import load_tiktoken_bpe
from tokenizers import Tokenizer

SOURCE = Path(__file__).resolve().parent.parent / "data" / "access"
LANGUAGES = {
    "eng": "English", "ita": "Italian", "spa": "Spanish", "fra": "French",
    "deu_1996": "German", "por_PT": "Portuguese", "rus": "Russian", "arb": "Arabic",
    "hin": "Hindi", "ben": "Bengali", "cmn_hans": "Chinese", "jpn": "Japanese",
    "ind": "Indonesian", "urd": "Urdu", "swh": "Swahili", "amh": "Amharic",
    "tam": "Tamil", "mya": "Burmese", "tur": "Turkish", "vie": "Vietnamese",
    "ell_monotonic": "Greek", "pol": "Polish",
}  # fmt: skip


def paragraphs(node, namespace):
    texts = (" ".join("".join(p.itertext()).split()) for p in node.iter(f"{namespace}para"))
    # Some files store accents as separate characters, which nobody types.
    return unicodedata.normalize("NFC", " ".join(texts))


def modern_amharic(text):
    """The file separates words with the old ``፡`` sign. People now type spaces."""
    return " ".join(text.replace("፡", " ").split())


def main(openai_file, mistral_file):
    ranks = load_tiktoken_bpe(openai_file)
    openai_public.load_tiktoken_bpe = lambda *args, **kwargs: ranks
    openai = tiktoken.Encoding(**openai_public.o200k_base())
    mistral = Tokenizer.from_file(mistral_file)

    def count(text):
        return {
            "openai": len(openai.encode(text)),
            "mistral": len(mistral.encode(text, add_special_tokens=False).ids),
        }

    rows = []
    for code, language in LANGUAGES.items():
        root = ElementTree.parse(SOURCE / "udhr" / f"{code}.xml").getroot()
        namespace = root.tag[: root.tag.index("}") + 1]
        article = next(a for a in root.iter(f"{namespace}article") if a.get("number") == "1")
        texts = [paragraphs(article, namespace), paragraphs(root, namespace)]
        if code == "amh":
            texts = [modern_amharic(text) for text in texts]
        rows.append(
            {
                "code": code,
                "language": language,
                "article1": texts[0],
                "article1Tokens": count(texts[0]),
                "declarationTokens": count(texts[1]),
            }
        )
    path = SOURCE / "udhr-token-counts.json"
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {path.name}")


if __name__ == "__main__":
    main(*sys.argv[1:])
