import { useState } from "react";
import { Utensils, CheckCircle } from "lucide-react";
import { mealData } from "./familyData";

type MealType = "breakfast" | "lunch" | "dinner";

export default function MealInformation() {
  const [selectedDay, setSelectedDay] = useState("Monday");

  const [preferences, setPreferences] = useState<
    Record<string, string>
  >({});

  const currentMeal = mealData.find(
    (meal) => meal.day === selectedDay
  );

  const mealTypes: MealType[] = [
    "breakfast",
    "lunch",
    "dinner",
  ];

  const handleMealChange = (
    type: MealType,
    value: string
  ) => {
    setPreferences((previous) => ({
      ...previous,
      [`${selectedDay}-${type}`]: value,
    }));
  };

  return (
    <section className="family-card" id="meals">
      <div className="section-heading">
        <div>
          <h2>Meal Information</h2>
          <p>Daily meal schedule and food preferences</p>
        </div>
        <Utensils size={23} />
      </div>

      <label className="field-label" htmlFor="meal-day">
        Select Day
      </label>

      <select
        id="meal-day"
        className="meal-select"
        value={selectedDay}
        onChange={(e) => setSelectedDay(e.target.value)}
      >
        {mealData.map((meal) => (
          <option key={meal.day} value={meal.day}>
            {meal.day}
          </option>
        ))}
      </select>

      <div className="meal-list">
        {currentMeal &&
          mealTypes.map((type) => {
            const key = `${selectedDay}-${type}`;
            const selected =
              preferences[key] || currentMeal[type];

            return (
              <div className="meal-item" key={type}>
                <div>
                  <h3>
                    {type.charAt(0).toUpperCase() +
                      type.slice(1)}
                  </h3>
                  <p>Choose your preferred food</p>
                </div>

                <select
                  className="meal-select"
                  value={selected}
                  onChange={(e) =>
                    handleMealChange(type, e.target.value)
                  }
                >
                  <option value={currentMeal[type]}>
                    {currentMeal[type]}
                  </option>
                  <option value="Vegetable Soup">
                    Vegetable Soup
                  </option>
                  <option value="Rice & Fish">
                    Rice & Fish
                  </option>
                  <option value="Chicken Soup">
                    Chicken Soup
                  </option>
                  <option value="Rice & Chicken">
                    Rice & Chicken
                  </option>
                  <option value="Oatmeal & Fruits">
                    Oatmeal & Fruits
                  </option>
                </select>
              </div>
            );
          })}
      </div>

      <div className="meal-note">
        <CheckCircle size={18} />
        <span>
          Your meal preferences are selected for {selectedDay}.
          Submit them to the kitchen staff for confirmation.
        </span>
      </div>

      <button
        className="primary-button"
        onClick={() =>
          alert("Demo: Meal preferences selected successfully!")
        }
      >
        Confirm Meal Preferences
      </button>
    </section>
  );
}