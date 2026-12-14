"""Compare Whisper output to Lebanese chat spelling without grading vowels."""

import re
import unicodedata

# Short vowels are often absent from Arabic transcripts. Compare the remaining
# consonants conservatively, allowing common Lebanese spellings of q and j.
letters = dict(zip(
    "alef beh teh theh jeem hah khah dal thal reh zain seen sheen sad dad tah zah ain ghain feh qaf kaf lam meem noon heh waw yeh".split(),
    "a b t th j 7 kh d dh r z s sh s d t z 3 gh f 2 k l m n h w y".split()
))


def consonants(text):
    tokens = []
    for char in text.lower():
        name = unicodedata.name(char, "").lower()
        if name.startswith("arabic letter "):
            key = name.removeprefix("arabic letter ")
            tokens.append("2" if "hamza" in key else letters.get(key, ""))
        elif char.isascii() and char.isalnum():
            tokens.append(char)
    spelling = "".join(tokens)
    spelling = re.sub("[aeiouyw]", "", spelling)
    spelling = re.sub(r"(.)\1+", r"\1", spelling)
    return spelling.lstrip("2")


def similar(expected, heard):
    target = consonants(expected)
    return len(target) >= 2 and target == consonants(heard)
