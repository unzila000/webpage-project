/************************
  CONFIG
*************************/
const SPOONACULAR_API_KEY = "6721d4e043c54f04b8c8d9db62123e96";
/************************
  ELEMENTS
*************************/
const input = document.getElementById("ingredientInput");
const addBtn = document.getElementById("addBtn");
const chipsEl = document.getElementById("chips");
const hintText = document.getElementById("hintText");
const recipeGrid = document.getElementById("recipeGrid");
const recipeCount = document.getElementById("recipeCount");
const suggestionsEl = document.getElementById("suggestions");

const modeIngredientsBtn = document.getElementById("modeIngredients");
const modeNameBtn = document.getElementById("modeName");
const modeDesiBtn = document.getElementById("modeDesi");

const recipeModal = document.getElementById("recipeModal");
const modalClose = document.getElementById("modalClose");
const modalBody = document.getElementById("modalBody");

/************************
 DATA
*************************/
const INGREDIENTS = [
  // Meats
  "chicken", "beef", "mutton", "lamb", "fish", "prawns", "egg",

  // Vegetables
  "onion", "tomato", "potato", "spinach", "okra", "eggplant",
  "cauliflower", "cabbage", "carrot", "peas", "bell pepper",
  "green chilli", "ginger", "garlic",

  // Dairy
  "milk", "yogurt", "cream", "butter", "cheese", "ghee",

  // Grains & staples
  "rice", "basmati rice", "flour", "wheat", "corn", "lentils",
  "chickpeas", "kidney beans", "black lentils",

  // Desi spices
  "cumin", "coriander", "turmeric", "red chilli powder",
  "garam masala", "chat masala", "black pepper", "cardamom",
  "cloves", "cinnamon", "bay leaf", "fenugreek",

  // Herbs
  "mint", "coriander leaves", "cilantro", "parsley",

  // Others
  "lemon", "vinegar", "soy sauce", "oil", "mustard oil"
];
const DESI_MAP = {
  karahi: "chicken",
  nihari: "beef",
  haleem: "lentil",
  biryani: "rice",
  korma: "chicken",
  daal: "lentil",
  kofta: "meat",
  kebab: "grill",
  pakora: "vegetable",
  samosa: "pastry"
};

/************************
 STATE
*************************/
let selectedIngredients = [];
let searchMode = "ingredients";

/************************
 AUTOCOMPLETE
*************************/
function openSuggestions(list) {
  suggestionsEl.innerHTML = "";
  list.forEach(item => {
    const div = document.createElement("div");
    div.className = "suggestion";
    div.textContent = item;
    div.onclick = () => {
      addIngredient(item);
      closeSuggestions();
    };
    suggestionsEl.appendChild(div);
  });
  suggestionsEl.style.display = "block";
}

function closeSuggestions() {
  suggestionsEl.innerHTML = "";
  suggestionsEl.style.display = "none";
}

input.addEventListener("input", () => {
  closeSuggestions();
  if (searchMode !== "ingredients") return;

  const value = input.value.toLowerCase();
  if (!value) return;

  const matches = INGREDIENTS.filter(
    i => i.startsWith(value) && !selectedIngredients.includes(i)
  );

  if (matches.length) openSuggestions(matches);
});

/************************
 INGREDIENT CHIPS
*************************/
function addIngredient(value) {
  const v = value.trim().toLowerCase();
  if (!v || selectedIngredients.includes(v)) return;

  selectedIngredients.push(v);
  input.value = "";
  renderChips();
  renderRecipesByIngredients();
}

function renderChips() {
  chipsEl.innerHTML = "";

  selectedIngredients.forEach((ing, index) => {
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.innerHTML = `${ing} <button>✕</button>`;

    chip.querySelector("button").onclick = () => {
      selectedIngredients.splice(index, 1);
      renderChips();
      renderRecipesByIngredients();
    };

    chipsEl.appendChild(chip);
  });

  hintText.textContent = "Recipes update as you add ingredients 👇";
}

/************************
 INGREDIENT SEARCH (TheMealDB)
*************************/
async function renderRecipesByIngredients() {
  if (!selectedIngredients.length) return;

  recipeGrid.innerHTML = "";
  recipeCount.textContent = "Searching recipes...";

  const ingredient = selectedIngredients[selectedIngredients.length - 1];
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
  );
  const data = await res.json();

  if (!data.meals) {
    recipeCount.textContent = "No recipes found.";
    return;
  }

  recipeCount.textContent = `${data.meals.length} recipes found`;
  renderRecipeCards(data.meals);
}

/************************
 RECIPE NAME SEARCH (Spoonacular)
*************************/
async function searchByName(query) {
  if (!query) return;

  recipeGrid.innerHTML = "";
  recipeCount.textContent = "Searching recipes...";

  const res = await fetch(
    `https://api.spoonacular.com/recipes/complexSearch?query=${query}&number=9&apiKey=${SPOONACULAR_API_KEY}`
  );
  const data = await res.json();

  recipeCount.textContent = `${data.results.length} recipes found`;
  renderRecipeCards(data.results);
}

/************************
 DESI SEARCH (TheMealDB)
*************************/
async function searchDesi(query) {
  if (!query) return;

  const key = query.toLowerCase();
  const mapped = DESI_MAP[key] || key;

  recipeGrid.innerHTML = "";
  recipeCount.textContent = "Searching desi food...";

  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${mapped}`
  );
  const data = await res.json();

  if (!data.meals) {
    recipeCount.textContent = "No desi recipes found.";
    return;
  }

  recipeCount.textContent = `${data.meals.length} desi dishes found`;
  renderRecipeCards(data.meals);
}

/************************
 RENDER RECIPE CARDS (SAFE)
*************************/
function renderRecipeCards(recipes) {
  recipeGrid.innerHTML = "";

  recipes.forEach(recipe => {
    const isSpoon = !!recipe.title;

    const title = isSpoon ? recipe.title : recipe.strMeal;
    const image = isSpoon ? recipe.image : recipe.strMealThumb;

    if (!title || !image) return;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${image}" alt="${title}">
      <h3>${title}</h3>
    `;

    card.onclick = () => {
      isSpoon
        ? openSpoonModal(recipe.id)
        : openMealModal(recipe);
    };

    recipeGrid.appendChild(card);
  });
}

/************************
 MODALS
*************************/
async function openSpoonModal(id) {
  recipeModal.style.display = "flex";
  modalBody.innerHTML = "Loading recipe...";

  const res = await fetch(
    `https://api.spoonacular.com/recipes/${id}/information?apiKey=${SPOONACULAR_API_KEY}`
  );
  const r = await res.json();

  modalBody.innerHTML = `
    <h2>${r.title}</h2>
    <img src="${r.image}">
    <h3>Ingredients</h3>
    <ul>${r.extendedIngredients.map(i => `<li>${i.original}</li>`).join("")}</ul>
    <h3>Instructions</h3>
    <p>${r.instructions || "No instructions available."}</p>
  `;
}

/* 🔥 THIS IS THE FIX — FULL MEAL LOOKUP */
async function openMealModal(meal) {
  recipeModal.style.display = "flex";
  modalBody.innerHTML = "Loading recipe...";

  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
  );
  const data = await res.json();
  const fullMeal = data.meals[0];

  let ingredients = "";
  for (let i = 1; i <= 20; i++) {
    const ing = fullMeal[`strIngredient${i}`];
    const measure = fullMeal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients += `<li>${ing} - ${measure}</li>`;
    }
  }

  modalBody.innerHTML = `
    <h2>${fullMeal.strMeal}</h2>
    <img src="${fullMeal.strMealThumb}">
    <h3>Ingredients</h3>
    <ul>${ingredients}</ul>
    <h3>Instructions</h3>
    <p>${fullMeal.strInstructions}</p>
  `;
}

modalClose.onclick = () => {
  recipeModal.style.display = "none";
};

/************************
 MODE SWITCHING
*************************/
modeIngredientsBtn.onclick = () => {
  searchMode = "ingredients";
  input.placeholder = "Type ingredient (chicken)";
  closeSuggestions();
};

modeNameBtn.onclick = () => {
  searchMode = "name";
  input.placeholder = "Type recipe name";
  closeSuggestions();
};

modeDesiBtn.onclick = () => {
  searchMode = "desi";
  input.placeholder = "Type desi food (karahi)";
  closeSuggestions();
};

/************************
 INPUT EVENTS
*************************/
input.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;

  e.preventDefault();
  closeSuggestions();

  if (searchMode === "ingredients") addIngredient(input.value);
  if (searchMode === "name") searchByName(input.value);
  if (searchMode === "desi") searchDesi(input.value);

  input.value = "";
});

addBtn.onclick = () => {
  if (searchMode === "ingredients") {
    addIngredient(input.value);
    closeSuggestions();
  }
};

document.addEventListener("click", e => {
  if (!e.target.closest(".autocomplete")) {
    closeSuggestions();
  }
});
