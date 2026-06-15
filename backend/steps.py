
def generate_steps(expression):

   # Create an empty list that will store all animation steps
  steps = []

  left_value = expression["left"]["value"]
  right_value = expression["right"]["value"]
  operation = expression["value"]

  # Map operation names to mathematical symbols
  symbol_map = {
      "addition": "+",
      "subtraction": "-",
      "multiplication": "*",
      "division": "/"
  }

  symbol = symbol_map[operation]

  # Create the first visual group
  steps.append({
        "action": "create_group",
        "groupId": "left",
        "object": "ball",
        "count": left_value,
        "position": "left"
    })

    # Create the second visual group
  steps.append({
        "action": "create_group",
        "groupId": "right",
        "object": "ball",
        "count": right_value,
        "position": "right"
    })

    # Show operation symbol
  steps.append({
        "action": "show_operator",
        "value": symbol
    })
  
  # Operation-specific animation
  if operation == "addition":
        result = left_value + right_value

        steps.append({
            "action": "merge_groups",
            "groups": ["left", "right"]
        })

        steps.append({
            "action": "count_all",
            "result": result
        })

  elif operation == "subtraction":
        result = left_value - right_value

        steps.append({
            "action": "remove_objects",
            "fromGroup": "left",
            "count": right_value
        })

        steps.append({
            "action": "count_remaining",
            "result": result
        })

  elif operation == "multiplication":
        result = left_value * right_value

        steps.append({
            "action": "create_rows",
            "rows": left_value,
            "columns": right_value,
            "object": "ball"
        })

        steps.append({
            "action": "count_all",
            "result": result
        })

  elif operation == "division":
        result = left_value / right_value

        steps.append({
            "action": "split_into_groups",
            "total": left_value,
            "groups": right_value
        })

        steps.append({
            "action": "show_each_group_count",
            "result": result
        })

  # Show final result
  steps.append({
        "action": "show_result",
        "value": result
    })

  return steps
