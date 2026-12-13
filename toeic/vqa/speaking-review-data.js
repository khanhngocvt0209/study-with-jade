window.vqaSpeakingQuestions = [
  {
    "lesson": 1,
    "prompt": "What do you do, and what department do you work in?",
    "model": "I work as a merchandiser in the merchandising department.",
    "follow": "",
    "rubric": [
      [
        "State your job",
        "\\b(work|job|merchandis\\w*|buyer|assistant|manage\\w*|coordinator|planner|intern|analyst|student|responsib\\w*)\\b"
      ],
      [
        "Name your department or team",
        "\\b(department|team|division|office|merchandising|purchasing|logistics|sales|production|finance)\\b(?!$)"
      ]
    ],
    "focus": [
      "merchandiser",
      "merchandising"
    ],
    "tip": "Try MER-chun-dy-zuh; compare the end of merchandiser and merchandising."
  },
  {
    "lesson": 1,
    "prompt": "What are you responsible for at work?",
    "model": "I’m responsible for handling customer orders. For example, I confirm the quantity and delivery date with the supplier.",
    "follow": "Can you give me one example?",
    "rubric": [
      [
        "Describe a responsibility",
        "\\b(handl\\w*|track\\w*|check\\w*|manag\\w*|process\\w*|confirm\\w*|contact\\w*|follow\\w*|prepar\\w*|coordinat\\w*|review\\w*)\\b"
      ],
      [
        "Give a workplace detail or example",
        "\\b(quantity|delivery|order number|stock|supplier|customer|shipment|deadline|emails?|quality|price|documents?)\\b"
      ]
    ],
    "focus": [
      "responsible",
      "quantity"
    ],
    "tip": "Stress SPON in responsible and QUAN in quantity."
  },
  {
    "lesson": 1,
    "prompt": "Who do you usually communicate with at work, and what do you talk about?",
    "model": "I usually communicate with customers and suppliers. We talk about order details, stock and delivery dates.",
    "follow": "",
    "rubric": [
      [
        "Say who you communicate with",
        "\\b(customers?|suppliers?|vendors?|buyers?|colleagues?|manager|team|factory|factories|clients?|partners?|warehouse|forwarders?|carriers?)\\b"
      ],
      [
        "Give a topic",
        "\\b(order\\w*|stock|quantit\\w*|deliver\\w*|ship\\w*|price\\w*|schedule\\w*|meetings?|documents?|payments?|production|deadline|quality)\\b"
      ]
    ],
    "focus": [
      "communicate",
      "suppliers"
    ],
    "tip": "Stress MU in communicate and PLI in supplier."
  },
  {
    "lesson": 1,
    "prompt": "When there’s a problem with an order, who do you contact first? Why?",
    "model": "I contact the supplier first because they can check what happened and tell me what we can do next.",
    "follow": "",
    "rubric": [
      [
        "Name your first point of contact",
        "\\b(suppliers?|vendors?|buyers?|colleagues?|manager|customers?|team|factory|clients?|partners?|warehouse|forwarders?|carriers?|supervisor)\\b"
      ],
      [
        "Explain why",
        "\\b(because|so that|so (?:i|we|they)|who can|to (?:check|confirm|find|ask|get|fix|make|resolve|clarify|help|understand))\\b"
      ]
    ],
    "focus": [
      "supplier",
      "order"
    ],
    "tip": "Stress the second syllable of supplier; keep the first syllable light."
  },
  {
    "lesson": 2,
    "prompt": "What are the first two things you usually do when you start work?",
    "model": "First, I check my emails. Then I review any new customer orders.",
    "follow": "",
    "rubric": [
      [
        "Describe a first task",
        "\\b(check\\w*|review\\w*|read\\w*|open\\w*|check in|plan\\w*|reply\\w*|look\\w*|check|log\\w*|update\\w*|prioriti[sz]\\w*|contact\\w*|confirm\\w*)\\b"
      ],
      [
        "Add a second action in sequence",
        "\\b(then|next|after that|afterwards|followed by|and)\\b.+\\b(check\\w*|review\\w*|read\\w*|open\\w*|plan\\w*|repl\\w*|look\\w*|send\\w*|contact\\w*|update\\w*|confirm\\w*|process\\w*|track\\w*|prepar\\w*|attend\\w*|check\\w*|handle\\w*|go)\\b"
      ]
    ],
    "focus": [
      "usually",
      "emails"
    ],
    "tip": "Keep usually relaxed; make the end of emails audible."
  },
  {
    "lesson": 2,
    "prompt": "A new order comes in. What details do you check before you confirm it?",
    "model": "I check the order number, product details, quantity and delivery date. I also check whether the items are in stock.",
    "follow": "",
    "rubric": [
      [
        "Name an order detail",
        "\\b(quantity|quantities|product|style|specification|sku|size|colou?r|stock|order number|price|delivery date|shipping|deadline|schedule)\\b"
      ],
      [
        "Name at least one other detail",
        "\\b(quantity|quantities|product|style|specification|sku|size|colou?r|stock|order number|price|delivery date|shipping|deadline|schedule)\\b.+\\b(quantity|quantities|product|style|specification|sku|size|colou?r|stock|order number|price|delivery date|shipping|deadline|schedule)\\b"
      ]
    ],
    "focus": [
      "quantity",
      "confirm"
    ],
    "tip": "Stress QUAN in quantity and FIRM in confirm."
  },
  {
    "lesson": 2,
    "prompt": "How do you follow up with a supplier when you haven’t had a reply?",
    "model": "I send a short follow-up email with the order number and ask for an update. If it’s urgent, I call the supplier.",
    "follow": "",
    "rubric": [
      [
        "Explain how you follow up",
        "\\b(email\\w*|call\\w*|message\\w*|remind\\w*|phone\\w*|follow up|text\\w*|contact\\w*)\\b"
      ],
      [
        "Explain what you ask for or share",
        "\\b(update|response|reply|confirm\\w*|order number|order status|reference|delivery|news|details?|reminder|when|urg\\w*)\\b"
      ]
    ],
    "focus": [
      "supplier",
      "follow up"
    ],
    "tip": "Say follow up in one group; stress PLI in supplier."
  },
  {
    "lesson": 2,
    "prompt": "A customer asks for 300 units, but you only have 200 in stock. What would you say to the customer?",
    "model": "We have 200 units in stock. I’ll check when the remaining 100 will be available and get back to you.",
    "follow": "",
    "rubric": [
      [
        "State that 200 units are available",
        "\\b200\\b"
      ],
      [
        "Offer a plan or update for the rest",
        "\\b(100|remain\\w*|the rest|balance|remainder)\\b.*\\b(check|send\\w*|deliver\\w*|ship\\w*|confirm\\w*|update|availab\\w*|ready|arrive\\w*)\\b|\\b(check|send\\w*|deliver\\w*|ship\\w*|confirm\\w*|update)\\b.*\\b(100|remain\\w*|the rest|balance|remainder)\\b"
      ]
    ],
    "focus": [
      "stock",
      "remaining"
    ],
    "tip": "Keep the /k/ at the end of stock and stress MAIN in remaining."
  },
  {
    "lesson": 3,
    "prompt": "Is PO-316 ours? Which order is ours?",
    "model": "No, PO-316 isn’t ours. It’s Bay Trading’s order. Ours is PO-315.",
    "follow": "",
    "rubric": [
      [
        "Say PO-316 belongs to another customer",
        "\\b(theirs|bay trading|another customer|other customer|someone else|isn t ours|is not ours|not our|not ours|no)\\b"
      ],
      [
        "Identify PO-315 as your order",
        "\\b315\\b"
      ]
    ],
    "focus": [
      "theirs",
      "ours"
    ],
    "tip": "Keep the final /z/ audible in theirs and ours."
  },
  {
    "lesson": 3,
    "prompt": "When is our order due, and how many units are we expecting?",
    "model": "Our order is due on Monday, December twenty-first, at eleven a.m. We’re expecting 300 units.",
    "follow": "Include the day, date, time and quantity.",
    "rubric": [
      [
        "Give 300 units",
        "\\b300\\b"
      ],
      [
        "Give the day as Monday",
        "\\bmonday\\b"
      ],
      [
        "Give the date as December 21",
        "\\b(december 21|21 december)\\b"
      ],
      [
        "Give 11 a.m.",
        "\\b11 (am|in the morning)\\b"
      ]
    ],
    "focus": [
      "Monday",
      "eleven"
    ],
    "tip": "Say eleven a.m. in one group; stress LEV in eleven."
  },
  {
    "lesson": 3,
    "prompt": "The supplier says, “We can deliver PO-315 on Monday at eleven.” You’re not sure whether that’s a.m. or p.m. What do you say?",
    "model": "Sorry, did you say eleven a.m. or eleven p.m.?",
    "follow": "",
    "rubric": [
      [
        "Ask for clarification",
        "\\b(did you say|could you|can you|do you mean|is it|sorry|pardon|which|what time|repeat|confirm|just to check|was that)\\b|\\b11 (am|pm) or (11 )?(am|pm)\\b"
      ],
      [
        "Refer to eleven and clarify the part of the day",
        "\\b11\\b.*\\b(am|pm|morning|afternoon|evening)\\b|\\b(am|pm|morning|afternoon|evening)\\b.*\\b11\\b"
      ]
    ],
    "focus": [
      "eleven",
      "a.m."
    ],
    "tip": "Say eleven a.m. and eleven p.m. smoothly, stressing the contrast."
  },
  {
    "lesson": 3,
    "prompt": "Role-play. The supplier says, “I have PO-316 here. Is that your order?” Correct the order number, then read back the quantity and delivery details to confirm.",
    "model": "No, that’s theirs. Ours is PO-315. Just to confirm, that’s 300 units on Monday, December twenty-first, at eleven a.m. Is that right?",
    "follow": "",
    "rubric": [
      [
        "Correct the order number to PO-315",
        "\\b315\\b"
      ],
      [
        "Give 300 units",
        "\\b300\\b"
      ],
      [
        "Give the day as Monday",
        "\\bmonday\\b"
      ],
      [
        "Give the date as December 21",
        "\\b(december 21|21 december)\\b"
      ],
      [
        "Give 11 a.m.",
        "\\b11 (am|in the morning)\\b"
      ]
    ],
    "focus": [
      "confirm",
      "eleven"
    ],
    "tip": "Pause after “Just to confirm”, then group the date and time clearly."
  }
];
