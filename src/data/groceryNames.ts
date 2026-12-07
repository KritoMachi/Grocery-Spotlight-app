/**
 * A broad list of everyday grocery items used to power add-bar suggestions.
 * This is a hand-written name list (no external source). It covers the whole
 * store — proteins, deli, dairy, eggs, frozen, pantry staples, bread, snacks —
 * so recall alerts (which mostly hit packaged/pantry items) are more useful.
 *
 * Produce that is also in the curated Georgia calendar is deduped out of the
 * suggestion pool by `buildSuggestionPool`, so the curated entries win ties.
 */
export const GROCERY_NAMES: string[] = [
  // Produce (common, year-round)
  "Bananas", "Avocados", "Lemons", "Limes", "Onions", "Garlic", "Potatoes",
  "Carrots", "Celery", "Tomatoes", "Cucumbers", "Bell peppers", "Jalapeños",
  "Lettuce", "Romaine lettuce", "Spinach", "Mushrooms", "Broccoli", "Cauliflower",
  "Green onions", "Cilantro", "Parsley", "Ginger", "Grapes", "Pineapple",
  "Mangoes", "Bagged salad", "Baby carrots", "Sprouts", "Fresh herbs",

  // Meat & poultry
  "Chicken breast", "Chicken thighs", "Whole chicken", "Chicken wings",
  "Ground chicken", "Ground turkey", "Ground beef", "Steak", "Beef roast",
  "Stew meat", "Pork chops", "Pork tenderloin", "Pork shoulder", "Bacon",
  "Breakfast sausage", "Italian sausage", "Smoked sausage", "Hot dogs",
  "Ham", "Meatballs",

  // Seafood
  "Salmon", "Tilapia", "Cod", "Shrimp", "Tuna steaks", "Catfish", "Crab",
  "Scallops", "Canned tuna", "Canned salmon",

  // Deli
  "Deli turkey", "Deli ham", "Roast beef", "Salami", "Pepperoni",
  "Sliced cheese", "Rotisserie chicken", "Hummus", "Chicken salad", "Pasta salad",

  // Dairy & eggs
  "Eggs", "Milk", "Oat milk", "Almond milk", "Butter", "Heavy cream",
  "Half and half", "Sour cream", "Cream cheese", "Cottage cheese", "Yogurt",
  "Greek yogurt", "Shredded cheese", "Cheddar cheese", "Mozzarella",
  "Parmesan", "String cheese", "Feta",

  // Bread & bakery
  "Sandwich bread", "Whole wheat bread", "Bagels", "English muffins",
  "Tortillas", "Hamburger buns", "Hot dog buns", "Dinner rolls", "Pita bread",
  "Croissants",

  // Frozen
  "Frozen vegetables", "Frozen peas", "Frozen corn", "Frozen berries",
  "Frozen pizza", "Ice cream", "Frozen waffles", "Frozen fries",
  "Frozen chicken nuggets", "Frozen dinners", "Frozen fish fillets",
  "Frozen dumplings",

  // Pantry staples
  "Flour", "Sugar", "Brown sugar", "Baking soda", "Baking powder", "Salt",
  "Black pepper", "Olive oil", "Vegetable oil", "Vinegar", "Rice",
  "Brown rice", "Pasta", "Spaghetti", "Macaroni", "Oats", "Cereal",
  "Peanut butter", "Jelly", "Honey", "Maple syrup", "Pancake mix",
  "Chicken broth", "Canned tomatoes", "Tomato sauce", "Pasta sauce",
  "Canned beans", "Black beans", "Chickpeas", "Lentils", "Canned corn",
  "Canned soup", "Ramen", "Breadcrumbs", "Cornmeal", "Spices",

  // Condiments & sauces
  "Ketchup", "Mustard", "Mayonnaise", "Ranch dressing", "Salad dressing",
  "Soy sauce", "Hot sauce", "Barbecue sauce", "Salsa", "Pickles",

  // Snacks
  "Chips", "Tortilla chips", "Crackers", "Pretzels", "Popcorn", "Granola bars",
  "Trail mix", "Peanuts", "Almonds", "Cookies", "Chocolate", "Dried fruit",

  // Beverages
  "Coffee", "Tea", "Orange juice", "Apple juice", "Sparkling water",
  "Bottled water", "Soda", "Sports drinks",

  // Baby & other
  "Baby food", "Infant formula", "Pet food",
];
