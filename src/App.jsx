import React, { useState, useEffect } from 'react'
import './App.css'

function App() {
  // Recipes database
  const [recipes, setRecipes] = useState(() => {
    const saved = localStorage.getItem('bitecraft_recipes')
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Avocado Egg Toast', calories: 380, protein: 14, carbs: 30, fat: 22, ingredients: ['Avocado', 'Whole Wheat Bread', 'Eggs', 'Cherry Tomatoes'] },
      { id: 2, name: 'Teriyaki Salmon Bowl', calories: 620, protein: 42, carbs: 55, fat: 20, ingredients: ['Salmon Fillet', 'Brown Rice', 'Broccoli', 'Teriyaki Sauce', 'Sesame Seeds'] },
      { id: 3, name: 'Berry Protein Smoothie', calories: 290, protein: 25, carbs: 35, fat: 4, ingredients: ['Protein Powder', 'Mixed Berries', 'Almond Milk', 'Banana', 'Chia Seeds'] }
    ]
  })

  // Meal Plan Schedule state
  const [mealPlan, setMealPlan] = useState(() => {
    const saved = localStorage.getItem('bitecraft_meals')
    return saved ? JSON.parse(saved) : {
      Monday: [1, 3],
      Tuesday: [2],
      Wednesday: [1, 2],
      Thursday: [3],
      Friday: [2, 3],
      Saturday: [1],
      Sunday: []
    }
  })

  // Custom added grocery items (on top of recipe ingredients)
  const [customGroceries, setCustomGroceries] = useState(() => {
    const saved = localStorage.getItem('bitecraft_custom_groceries')
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Greek Yogurt', checked: false },
      { id: 2, text: 'Ground Coffee', checked: false }
    ]
  })

  // Form states for creating recipes
  const [newRecipeName, setNewRecipeName] = useState('')
  const [newCalories, setNewCalories] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [newCarbs, setNewCarbs] = useState('')
  const [newFat, setNewFat] = useState('')
  const [ingredientInput, setIngredientInput] = useState('')
  const [ingredientsList, setIngredientsList] = useState([])

  // Form states for scheduling
  const [selectedDay, setSelectedDay] = useState('Monday')
  const [selectedRecipeId, setSelectedRecipeId] = useState('')

  // Custom grocery input
  const [newGroceryText, setNewGroceryText] = useState('')

  // Nutrition Goal Target
  const calorieGoal = 2000

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('bitecraft_recipes', JSON.stringify(recipes))
  }, [recipes])

  useEffect(() => {
    localStorage.setItem('bitecraft_meals', JSON.stringify(mealPlan))
  }, [mealPlan])

  useEffect(() => {
    localStorage.setItem('bitecraft_custom_groceries', JSON.stringify(customGroceries))
  }, [customGroceries])

  // Add ingredient to temporary recipe builder list
  const handleAddIngredient = (e) => {
    e.preventDefault()
    if (!ingredientInput.trim()) return
    setIngredientsList([...ingredientsList, ingredientInput.trim()])
    setIngredientInput('')
  }

  // Create recipe
  const handleCreateRecipe = (e) => {
    e.preventDefault()
    if (!newRecipeName.trim() || ingredientsList.length === 0) return
    
    const newRecipe = {
      id: Date.now(),
      name: newRecipeName.trim(),
      calories: parseInt(newCalories) || 0,
      protein: parseInt(newProtein) || 0,
      carbs: parseInt(newCarbs) || 0,
      fat: parseInt(newFat) || 0,
      ingredients: ingredientsList
    }

    setRecipes([...recipes, newRecipe])
    setNewRecipeName('')
    setNewCalories('')
    setNewProtein('')
    setNewCarbs('')
    setNewFat('')
    setIngredientsList([])
  }

  // Delete custom recipe
  const handleDeleteRecipe = (id) => {
    setRecipes(recipes.filter(r => r.id !== id))
    // Remove from all meal plan days too
    const updatedPlan = { ...mealPlan }
    Object.keys(updatedPlan).forEach(day => {
      updatedPlan[day] = updatedPlan[day].filter(rid => rid !== id)
    })
    setMealPlan(updatedPlan)
  }

  // Add recipe to meal plan
  const handleAddToPlan = (e) => {
    e.preventDefault()
    const recipeId = parseInt(selectedRecipeId)
    if (!recipeId) return

    setMealPlan(prev => ({
      ...prev,
      [selectedDay]: [...prev[selectedDay], recipeId]
    }))
  }

  // Remove recipe from meal plan day
  const handleRemoveFromPlan = (day, index) => {
    const updated = [...mealPlan[day]]
    updated.splice(index, 1)
    setMealPlan({
      ...mealPlan,
      [day]: updated
    })
  }

  // Add custom grocery item
  const handleAddCustomGrocery = (e) => {
    e.preventDefault()
    if (!newGroceryText.trim()) return
    setCustomGroceries([
      ...customGroceries,
      { id: Date.now(), text: newGroceryText.trim(), checked: false }
    ])
    setNewGroceryText('')
  }

  // Toggle grocery item checkbox
  const handleToggleGrocery = (id) => {
    setCustomGroceries(
      customGroceries.map(item => item.id === id ? { ...item, checked: !item.checked } : item)
    )
  }

  // Clear checked groceries
  const handleClearCheckedGroceries = () => {
    setCustomGroceries(customGroceries.filter(item => !item.checked))
  }

  // Delete single custom grocery
  const handleDeleteGrocery = (id) => {
    setCustomGroceries(customGroceries.filter(item => item.id !== id))
  }

  // Calculate today's plan summaries
  const getRecipeById = (id) => recipes.find(r => r.id === id)

  // Calculate overall meal plan totals
  let totalCalories = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0

  Object.values(mealPlan).forEach(dayRecipeIds => {
    dayRecipeIds.forEach(id => {
      const rec = getRecipeById(id)
      if (rec) {
        totalCalories += rec.calories
        totalProtein += rec.protein
        totalCarbs += rec.carbs
        totalFat += rec.fat
      }
    })
  })

  // Aggregate shopping list from planned recipes
  const autoIngredients = []
  Object.values(mealPlan).forEach(dayRecipeIds => {
    dayRecipeIds.forEach(id => {
      const rec = getRecipeById(id)
      if (rec) {
        autoIngredients.push(...rec.ingredients)
      }
    })
  })

  // Unique sorted automatic ingredients
  const uniqueAutoIngredients = [...new Set(autoIngredients)].sort()

  const progressPercent = Math.min(100, Math.round((totalCalories / calorieGoal) * 100))

  return (
    <div className="bitecraft-container">
      {/* Header */}
      <header className="bitecraft-header">
        <div className="logo-brand">
          <div className="logo-icon">🥗</div>
          <div>
            <h1>BiteCraft</h1>
            <p className="logo-sub">Smart Meal Planner & Nutrition Sync</p>
          </div>
        </div>
        <div className="nutrition-summary">
          <div className="summary-item">
            <span className="label">Weekly Calories</span>
            <span className="value">{totalCalories} kcal</span>
          </div>
          <div className="summary-item">
            <span className="label">Protein</span>
            <span className="value text-protein">{totalProtein}g</span>
          </div>
          <div className="summary-item">
            <span className="label">Carbs</span>
            <span className="value text-carbs">{totalCarbs}g</span>
          </div>
          <div className="summary-item">
            <span className="label">Fat</span>
            <span className="value text-fat">{totalFat}g</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="bitecraft-grid">
        {/* Left Section: Meal Schedule Plan */}
        <section className="glass-card meal-schedule-section">
          <div className="section-header">
            <h2>Weekly Schedule</h2>
            <form onSubmit={handleAddToPlan} className="add-plan-inline">
              <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} className="mini-select">
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
              <select 
                value={selectedRecipeId} 
                onChange={(e) => setSelectedRecipeId(e.target.value)} 
                className="mini-select"
                required
              >
                <option value="">Select Recipe...</option>
                {recipes.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.calories} kcal)</option>
                ))}
              </select>
              <button type="submit" className="mini-add-btn">Add</button>
            </form>
          </div>

          <div className="days-list">
            {Object.keys(mealPlan).map(day => (
              <div key={day} className="day-card">
                <span className="day-name">{day}</span>
                <div className="day-meals">
                  {mealPlan[day].length > 0 ? (
                    mealPlan[day].map((rid, idx) => {
                      const recipe = getRecipeById(rid)
                      if (!recipe) return null
                      return (
                        <div key={`${rid}-${idx}`} className="day-meal-chip">
                          <span className="chip-name">{recipe.name}</span>
                          <span className="chip-kcal">{recipe.calories} kcal</span>
                          <button 
                            className="chip-remove-btn" 
                            onClick={() => handleRemoveFromPlan(day, idx)}
                          >
                            &times;
                          </button>
                        </div>
                      )
                    })
                  ) : (
                    <span className="empty-day-msg">No meals planned</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Middle Section: Recipe Library & Creator */}
        <section className="glass-card recipe-library-section">
          <h2>Recipe Library</h2>
          
          <div className="recipe-list">
            {recipes.map(recipe => (
              <div key={recipe.id} className="recipe-card">
                <div className="recipe-card-header">
                  <h3>{recipe.name}</h3>
                  <button className="delete-recipe-btn" onClick={() => handleDeleteRecipe(recipe.id)}>&times;</button>
                </div>
                <div className="recipe-macros-row">
                  <span className="macro-badge kcal">{recipe.calories} kcal</span>
                  <span className="macro-badge protein">P: {recipe.protein}g</span>
                  <span className="macro-badge carbs">C: {recipe.carbs}g</span>
                  <span className="macro-badge fat">F: {recipe.fat}g</span>
                </div>
                <div className="recipe-ingredients-preview">
                  <strong>Ingredients:</strong> {recipe.ingredients.join(', ')}
                </div>
              </div>
            ))}
          </div>

          {/* Recipe Creator */}
          <details className="recipe-creator-drawer">
            <summary className="drawer-summary">Create Custom Recipe</summary>
            <form onSubmit={handleCreateRecipe} className="recipe-form">
              <div className="form-group">
                <label>Recipe Name</label>
                <input 
                  type="text" 
                  value={newRecipeName} 
                  onChange={(e) => setNewRecipeName(e.target.value)} 
                  placeholder="e.g. Honey Mustard Chicken" 
                  className="form-input" 
                  required
                />
              </div>
              
              <div className="macros-inputs">
                <div className="form-group">
                  <label>Kcal</label>
                  <input type="number" value={newCalories} onChange={(e) => setNewCalories(e.target.value)} placeholder="0" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Prot (g)</label>
                  <input type="number" value={newProtein} onChange={(e) => setNewProtein(e.target.value)} placeholder="0" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Carbs (g)</label>
                  <input type="number" value={newCarbs} onChange={(e) => setNewCarbs(e.target.value)} placeholder="0" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Fat (g)</label>
                  <input type="number" value={newFat} onChange={(e) => setNewFat(e.target.value)} placeholder="0" className="form-input" />
                </div>
              </div>

              {/* Ingredient tag builder */}
              <div className="ingredients-builder-group">
                <label>Ingredients Builder</label>
                <div className="ingredient-input-row">
                  <input 
                    type="text" 
                    value={ingredientInput} 
                    onChange={(e) => setIngredientInput(e.target.value)} 
                    placeholder="e.g. Chicken breast" 
                    className="form-input"
                  />
                  <button type="button" onClick={handleAddIngredient} className="btn-add-ingredient">Add</button>
                </div>
                <div className="ingredients-tags-list">
                  {ingredientsList.map((ing, i) => (
                    <span key={i} className="ingredient-tag">
                      {ing} 
                      <button type="button" onClick={() => setIngredientsList(ingredientsList.filter((_, idx) => idx !== i))}>&times;</button>
                    </span>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-submit-recipe">Save Recipe to Library</button>
            </form>
          </details>
        </section>

        {/* Right Section: Integrated Shopping Checklist */}
        <section className="glass-card shopping-section">
          <h2>Shopping List</h2>
          <p className="shopping-desc">Auto-generated from scheduled meals + custom items.</p>

          <div className="shopping-checklist-container">
            {/* Auto items */}
            {uniqueAutoIngredients.length > 0 && (
              <div className="shopping-category">
                <h4>Required for Planned Meals</h4>
                <div className="shopping-list">
                  {uniqueAutoIngredients.map((ing, index) => (
                    <div key={`auto-${index}`} className="shopping-item auto-item">
                      <span className="grocery-dot">•</span>
                      <span className="grocery-text">{ing}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom items */}
            <div className="shopping-category">
              <div className="category-header">
                <h4>Custom Groceries</h4>
                {customGroceries.some(g => g.checked) && (
                  <button onClick={handleClearCheckedGroceries} className="btn-clear-checked">Clear Striked</button>
                )}
              </div>
              
              <form onSubmit={handleAddCustomGrocery} className="add-grocery-form">
                <input 
                  type="text" 
                  value={newGroceryText} 
                  onChange={(e) => setNewGroceryText(e.target.value)} 
                  placeholder="e.g. Milk..." 
                  className="mini-input"
                  required
                />
                <button type="submit" className="mini-add-btn">+</button>
              </form>

              <div className="shopping-list">
                {customGroceries.map(item => (
                  <div key={item.id} className={`shopping-item custom-item ${item.checked ? 'checked' : ''}`}>
                    <label className="checkbox-container">
                      <input 
                        type="checkbox" 
                        checked={item.checked} 
                        onChange={() => handleToggleGrocery(item.id)}
                      />
                      <span className="checkmark"></span>
                      <span className="grocery-text">{item.text}</span>
                    </label>
                    <button className="delete-grocery-btn" onClick={() => handleDeleteGrocery(item.id)}>&times;</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default App
