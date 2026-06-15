"""
IGBO MATH ENGINE (Single File Version)
--------------------------------------
This module replaces full NLP pipelines with a
lightweight Keyword Spotting + Normalization system.

It is designed for:
- Noisy Whisper output
- Igbo + English mixed speech
- Math-only domain (addition, subtraction, etc.)
"""

import re
from difflib import get_close_matches


# ===============================
# 1. VOCABULARY (CORE INTELLIGENCE)
# ===============================

# Igbo numbers + English digits
NUMBER_MAP = {
    "otu": 1,
    "abuo": 2,
    "abụọ": 2,
    "ato": 3,
    "atọ": 3,
    "ano": 4,
    "anọ": 4,
    "ise": 5,
    "isii": 6,
    "asaa": 7,
    "asato": 8,
    "asatọ": 8,
    "itoolu": 9,
    "iri": 10,
    "iri na otu": 11,
    "iri na abuo": 12,
    "iri na abụọ": 12,
    "iri na ato": 13,
    "iri na atọ": 13,
    "iri na ano": 14,
    "iri na anọ": 14,
    "iri na ise": 15,
    "iri na isii": 16,
    "iri na asaa": 17,
    "iri na asato": 18,
    "iri na asatọ": 18,
    "iri na itoolu": 19,
    "iri abụọ": 20,
    "iri abuo": 20,

    # Numeric forms Whisper may output
    "1": 1,
    "2": 2,
    "3": 3,
    "4": 4,
    "5": 5,
    "6": 6,
    "7": 7,
    "8": 8,
    "9": 9,
    "10": 10,
    "11": 11,
    "12": 12,
    "13": 13,
    "14": 14,
    "15": 15,
    "16": 16,
    "17": 17,
    "18": 18,
    "19": 19,
    "20": 20,
}

# Operation keywords (Igbo + noisy Whisper variants)
OPERATION_MAP = {
    "gbakwunyere": "addition",
    "gbako": "addition",
    "konyere": "addition",
    "na": "addition",
    "plus": "addition",

    "wepu": "subtraction",
    "wepụrụ": "subtraction",
    "minus": "subtraction",

    "mubara": "multiplication",
    "mụbara": "multiplication",
    "times": "multiplication",

    "kewara": "division",
    "divide": "division"
}

# Known vocabulary list for fuzzy matching
VOCAB = list(NUMBER_MAP.keys()) + list(OPERATION_MAP.keys())


# ===============================
# 2. NORMALIZATION LAYER
# ===============================

def normalize_text(text: str) -> str:
    """
    Cleans Whisper output:
    - lowercases text
    - removes punctuation
    - normalizes spacing
    """

    text = text.lower()

    # Convert multi-word numbers to numeric strings first
    text = text.replace("iri na otu", "11")
    text = text.replace("iri na abuo", "12")
    text = text.replace("iri na abụọ", "12")
    text = text.replace("iri na ato", "13")
    text = text.replace("iri na atọ", "13")
    text = text.replace("iri na ano", "14")
    text = text.replace("iri na anọ", "14")
    text = text.replace("iri na ise", "15")
    text = text.replace("iri na isii", "16")
    text = text.replace("iri na asaa", "17")
    text = text.replace("iri na asato", "18")
    text = text.replace("iri na asatọ", "18")
    text = text.replace("iri na itoolu", "19")
    text = text.replace("iri abuo", "20")
    text = text.replace("iri abụọ", "20")

    # remove punctuation (critical for Whisper noise)
    text = re.sub(r"[^\w\s]", "", text)

    # normalize spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text


# ===============================
# 3. FUZZY MATCHING (VERY IMPORTANT)
# ===============================

def fuzzy_match(word: str):
    """
    Tries to correct Whisper hallucinations like:
    - "anno" → "ano"
    - "konyere" → "gbakwunyere"
    """

    match = get_close_matches(word, VOCAB, n=1, cutoff=0.75)
    return match[0] if match else word


# ===============================
# 4. TOKEN PROCESSING
# ===============================

def extract_tokens(text: str):
    """
    Converts sentence → cleaned tokens
    Applies fuzzy matching
    """

    words = text.split()
    corrected = [fuzzy_match(w) for w in words]
    return corrected


# ===============================
# 5. CORE EXTRACTION ENGINE
# ===============================
def extract_math_structure(tokens):
    """
    Extract:
    - numbers
    - operation
    """

    numbers = []
    operation = None

    for token in tokens:

        # check numbers
        if token in NUMBER_MAP:
            numbers.append(NUMBER_MAP[token])

        # check operations
        if token in OPERATION_MAP:
            operation = OPERATION_MAP[token]

    # 🔥 FIX 1: If only ONE number found, try guessing missing structure
    # This helps Whisper cases like:
    # "abakwunyere asato" (missing first number like "2")

    
    return numbers, operation

# ===============================
# 6. MAIN PIPELINE FUNCTION
# ===============================

def process_igbo_math(text: str):
    """
    FULL PIPELINE:
    Whisper output → clean → fuzzy match → extract math
    """

    # Step 1: normalize
    cleaned = normalize_text(text)

    # Step 2: tokenize + fuzzy correction
    tokens = extract_tokens(cleaned)

    # Step 3: extract math structure
    numbers, operation = extract_math_structure(tokens)

    return {
        "input": text,
        "cleaned": cleaned,
        "tokens": tokens,
        "numbers": numbers,
        "operation": operation
    }


# ===============================
# 7. QUICK TEST (RUN DIRECTLY)
# ===============================

if __name__ == "__main__":

    tests = [
        "Genebo iri aba konyere anno",
        "abuo gbakwunyere ato",
        "12 plus 4",
        "mako ise na asa"
    ]

    for t in tests:
        print("\nINPUT:", t)
        print(process_igbo_math(t))