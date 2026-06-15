import spacy
import re
from word2number import w2n

nlp = spacy.load("en_core_web_sm")

operation_keywords = {
    "add": "addition",
    "plus": "addition",
    "sum": "addition",
    "+": "addition",

    "subtract": "subtraction",
    "minus": "subtraction",
    "difference": "subtraction",
    "from": "subtraction",
    "-": "subtraction",

    "multiply": "multiplication",
    "times": "multiplication",
    "product": "multiplication",
    "x": "multiplication",
    "X": "multiplication",
    "*": "multiplication",

    "divide": "division",
    "divided": "division",
    "over": "division",
    "quotient": "division"
}

def extract_numbers(doc):
  numbers = []

  # Each word becomes a token in doc with its own attributes
  for token in doc:
    text = token.text.lower()
    if text.isdigit():
      # Add to array of operands
      numbers.append(int(text))
    else:
      try:
        number = w2n.word_to_num(text)
        numbers.append(number)
      except: 
        pass

  return numbers

def identify_operation(doc):
  for token in doc:
    text = token.text.lower()

    if text in operation_keywords:
      return operation_keywords[text]

    if "+" in text:
      return "addition"
    if "-" in text:
      return "subtraction"
    if "*" in text:
      return "multiplication"
    if "/" in text:
      return "division"

  # ✅ ONLY return after checking ALL tokens
  return None

# Accepts the kind of operation, the operands and the tokenized sentence
def order_operands (operation, numbers, doc):
  # Checks for subtraction only
  if operation == "subtraction":
    for token in doc:
      text = token.text.lower()
      if text == "from":
        if len(numbers) >= 2:
          return [numbers[1], numbers[0]]
  return numbers

def nlp_processing(input_text):
  
  input_text = re.sub(r"(\d+)\s*([+*/-])\s*(\d+)", r"\1 \2 \3", input_text)
  input_text = re.sub(r"(\d+)\s*[xX]\s*(\d+)", r"\1 x \2", input_text)

  doc = nlp(input_text)

  operation = identify_operation(doc)
  numbers = extract_numbers(doc)
  ordered_numbers = order_operands(operation, numbers, doc)

  return {
      "operation": operation,
      "numbers": ordered_numbers,
      "original_text": input_text
  }
