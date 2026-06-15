
def math_entity_constructor(nlp_output):
  
  # Extract the math operation
  operation = nlp_output["operation"]

  # Extract the list of numbers
  numbers = nlp_output["numbers"]

  if len(numbers) != 2:
    raise ValueError("Prototype only supports exactly 2 operands.")

  left_number = numbers[0]
  right_number = numbers[1]

  def tokenize(num):
      return [int(d) for d in str(num)]

  expression = {
      "type": "operation",
      "value": operation,
      "left": {
          "type": "number",
          "value": left_number,
          "tokens": tokenize(left_number)
      },
      "right": {
          "type": "number",
          "value": right_number,
          "tokens": tokenize(right_number)
      }
  }
  return expression
