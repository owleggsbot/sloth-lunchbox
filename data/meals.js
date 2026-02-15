// Curated meal ideas. No claims. Designed for low-effort planning.
// Each meal: {id,name,minutes,energy(1-5),diet tags, leftovers(0/1), ingredients[{name,qty,unit,notes?}], steps[], notes[]}

window.SLOTH_MEALS = {
  meals: [
    {
      id:'pbj-upgrade',
      name:'PB&J Upgrade (protein-ish)',
      minutes:6,
      energy:1,
      diet:['veg'],
      leftovers:0,
      ingredients:[
        {name:'bread', qty:2, unit:'slices'},
        {name:'peanut butter', qty:2, unit:'tbsp'},
        {name:'jam', qty:1, unit:'tbsp'},
        {name:'banana', qty:0.5, unit:'', notes:'optional'},
        {name:'salt', qty:1, unit:'pinch', notes:'optional'}
      ],
      steps:[
        'Spread peanut butter on one slice.',
        'Spread jam on the other.',
        'Optional: add banana slices + tiny pinch of salt.',
        'Close sandwich. You are done. Sit down.'
      ],
      notes:['Pair with something crunchy (nuts, carrots) for desk joy.']
    },
    {
      id:'yogurt-bowl',
      name:'Greek Yogurt Bowl (no-cook)',
      minutes:5,
      energy:1,
      diet:['veg','gf'],
      leftovers:0,
      ingredients:[
        {name:'greek yogurt', qty:1, unit:'cup'},
        {name:'berries', qty:0.5, unit:'cup', notes:'fresh or frozen'},
        {name:'granola', qty:0.25, unit:'cup', notes:'or nuts'},
        {name:'honey', qty:1, unit:'tsp', notes:'optional'}
      ],
      steps:['Put it in a bowl. Add toppings. That’s the ritual.'],
      notes:['Frozen berries + a minute on the counter = instant sauce.']
    },
    {
      id:'tuna-toast',
      name:'Tuna Toast (lazy salad)',
      minutes:10,
      energy:2,
      diet:[],
      leftovers:0,
      ingredients:[
        {name:'canned tuna', qty:1, unit:'can'},
        {name:'mayo', qty:1, unit:'tbsp', notes:'or greek yogurt'},
        {name:'lemon', qty:0.25, unit:'', notes:'or splash of vinegar'},
        {name:'bread', qty:2, unit:'slices'},
        {name:'black pepper', qty:1, unit:'pinch'},
        {name:'pickle', qty:1, unit:'', notes:'optional'}
      ],
      steps:['Mix tuna + mayo + lemon + pepper. Toast bread. Pile. Eat.'],
      notes:['Add chopped pickle for max satisfaction.']
    },
    {
      id:'bean-quesadilla',
      name:'Bean Quesadilla (pan or microwave)',
      minutes:12,
      energy:2,
      diet:['veg'],
      leftovers:1,
      ingredients:[
        {name:'tortillas', qty:2, unit:''},
        {name:'refried beans', qty:0.5, unit:'cup'},
        {name:'cheese', qty:0.5, unit:'cup', notes:'or vegan shreds'},
        {name:'salsa', qty:2, unit:'tbsp'}
      ],
      steps:[
        'Spread beans on tortilla.',
        'Add cheese, fold.',
        'Pan: 2–3 min each side. Microwave: ~60–90s.',
        'Dip in salsa.'
      ],
      notes:['Leftovers mode: extra beans become tomorrow’s toast.']
    },
    {
      id:'egg-fried-rice',
      name:'Egg Fried Rice (leftovers hero)',
      minutes:18,
      energy:3,
      diet:['gf'],
      leftovers:1,
      ingredients:[
        {name:'cooked rice', qty:2, unit:'cups', notes:'day-old best'},
        {name:'eggs', qty:2, unit:''},
        {name:'frozen mixed veg', qty:1, unit:'cup'},
        {name:'soy sauce', qty:1, unit:'tbsp', notes:'or tamari'},
        {name:'sesame oil', qty:1, unit:'tsp', notes:'optional'}
      ],
      steps:[
        'Scramble eggs, set aside.',
        'Stir-fry veg 2–3 min.',
        'Add rice + soy. Fry until warm.',
        'Add eggs back. Optional sesame oil.'
      ],
      notes:['Add sriracha if your day wants drama.']
    },
    {
      id:'chickpea-salad',
      name:'Chickpea Smash Salad',
      minutes:15,
      energy:3,
      diet:['veg','vegan','gf'],
      leftovers:1,
      ingredients:[
        {name:'canned chickpeas', qty:1, unit:'can'},
        {name:'olive oil', qty:1, unit:'tbsp'},
        {name:'lemon', qty:0.5, unit:''},
        {name:'salt', qty:1, unit:'pinch'},
        {name:'pepper', qty:1, unit:'pinch'},
        {name:'cucumber', qty:0.5, unit:'', notes:'optional'}
      ],
      steps:['Smash chickpeas with fork. Add oil/lemon/salt/pepper. Add chopped cucumber if you have it.'],
      notes:['Eat in pita, on greens, or directly from bowl like a champion.']
    },
    {
      id:'sheet-pan-sausage',
      name:'Sheet Pan Sausage + Veg (batch)',
      minutes:35,
      energy:4,
      diet:['gf'],
      leftovers:1,
      ingredients:[
        {name:'sausages', qty:4, unit:''},
        {name:'broccoli', qty:1, unit:'head', notes:'or any roast veg'},
        {name:'olive oil', qty:2, unit:'tbsp'},
        {name:'garlic powder', qty:1, unit:'tsp'},
        {name:'salt', qty:1, unit:'tsp'}
      ],
      steps:[
        'Heat oven to 425°F (220°C).',
        'Toss veg with oil + seasonings on a sheet pan.',
        'Add sausages. Roast 20–25 min, flip once.',
        'Eat now, or portion into containers.'
      ],
      notes:['Leftovers mode: this is your future lunch.']
    },
    {
      id:'overnight-oats',
      name:'Overnight Oats (tomorrow-you gift)',
      minutes:8,
      energy:2,
      diet:['veg'],
      leftovers:1,
      ingredients:[
        {name:'oats', qty:0.5, unit:'cup'},
        {name:'milk', qty:0.5, unit:'cup', notes:'any kind'},
        {name:'chia seeds', qty:1, unit:'tbsp', notes:'optional'},
        {name:'maple syrup', qty:1, unit:'tsp', notes:'optional'},
        {name:'cinnamon', qty:1, unit:'pinch'}
      ],
      steps:['Mix in jar. Refrigerate. Add fruit in the morning.'],
      notes:['Leftovers mode: make two jars at once.']
    }
  ]
};
