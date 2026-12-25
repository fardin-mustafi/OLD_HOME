export const resident = {
  name: "Margaret Wilson",
  age: 72,
  room: "A-204",
  image:
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=300",
  healthStatus: "Stable",
  bloodGroup: "O+",
};

export const healthData = {
  bloodPressure: "120/80",
  temperature: "36.8°C",
  medicines: [
    { name: "Vitamin D", time: "08:00 AM", status: "Taken" },
    { name: "Blood Pressure Medicine", time: "09:00 AM", status: "Pending" },
    { name: "Calcium", time: "08:00 PM", status: "Upcoming" },
  ],
  reports: [
    { name: "Blood Test Report", date: "20 Dec 2026", status: "Available" },
    { name: "General Checkup", date: "22 Dec 2026", status: "Available" },
  ],
};

export const mealData = [
  {
    day: "Monday",
    breakfast: "Oatmeal & Milk",
    lunch: "Rice, Fish & Vegetables",
    dinner: "Chicken Soup",
  },
  {
    day: "Tuesday",
    breakfast: "Bread & Egg",
    lunch: "Rice & Chicken",
    dinner: "Vegetable Soup",
  },
  {
    day: "Wednesday",
    breakfast: "Banana & Milk",
    lunch: "Rice & Fish Curry",
    dinner: "Khichuri",
  },
  {
    day: "Thursday",
    breakfast: "Oatmeal & Fruits",
    lunch: "Rice & Vegetable Curry",
    dinner: "Chicken Soup",
  },
  {
    day: "Friday",
    breakfast: "Toast & Egg",
    lunch: "Rice & Fish",
    dinner: "Vegetable Khichuri",
  },
  {
    day: "Saturday",
    breakfast: "Milk & Banana",
    lunch: "Rice & Chicken",
    dinner: "Soup & Bread",
  },
  {
    day: "Sunday",
    breakfast: "Pancake & Milk",
    lunch: "Rice & Vegetables",
    dinner: "Chicken Soup",
  },
];

export const activities = [
  {
    title: "Daily health check completed",
    time: "Today, 09:00 AM",
  },
  {
    title: "Breakfast served",
    time: "Today, 08:00 AM",
  },
  {
    title: "Medicine reminder updated",
    time: "Yesterday, 08:00 PM",
  },
];

export const appointments = [
  {
    title: "Doctor Consultation",
    date: "28 Dec 2026",
    time: "10:00 AM",
  },
  {
    title: "Physiotherapy Session",
    date: "29 Dec 2026",
    time: "11:30 AM",
  },
];

export const notifications = [
  "Your resident's health report is updated.",
  "A new doctor appointment has been scheduled.",
  "Today's meal preference can be selected.",
];