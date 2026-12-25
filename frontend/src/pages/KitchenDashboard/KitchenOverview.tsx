
import {
  Utensils,
  Users,
  ChefHat,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Package,
  ArrowRight,
  Coffee,
  Sun,
  Moon,
  ClipboardList,
  HeartPulse
} from 'lucide-react'

// ======================================
// TYPES
// ======================================

interface MealItem {
  meal: string
  time: string
  menu: string
  residents: number
  status: string
  icon: typeof Coffee
}

interface PreparationTask {
  title: string
  time: string
  status: string
}

// ======================================
// NAVIGATION EVENT
// ======================================

function navigateKitchen(menuName: string) {
  window.dispatchEvent(
    new CustomEvent('kitchen-navigate', {
      detail: menuName
    })
  )
}

// ======================================
// TODAY'S MEAL SCHEDULE
// ======================================

const mealSchedule: MealItem[] = [
  {
    meal: 'Breakfast',
    time: '07:30 AM',
    menu: 'Oatmeal, Egg, Banana & Milk',
    residents: 45,
    status: 'Completed',
    icon: Coffee
  },
  {
    meal: 'Lunch',
    time: '01:00 PM',
    menu: 'Rice, Fish, Vegetables & Dal',
    residents: 52,
    status: 'Preparing',
    icon: Sun
  },
  {
    meal: 'Dinner',
    time: '07:00 PM',
    menu: 'Khichuri, Chicken & Salad',
    residents: 48,
    status: 'Upcoming',
    icon: Moon
  }
]

// ======================================
// PREPARATION TASKS
// ======================================

const preparationTasks: PreparationTask[] = [
  {
    title: 'Prepare breakfast',
    time: '07:30 AM',
    status: 'Completed'
  },
  {
    title: 'Prepare lunch',
    time: '01:00 PM',
    status: 'In Progress'
  },
  {
    title: 'Check dietary requirements',
    time: '12:00 PM',
    status: 'Pending'
  },
  {
    title: 'Prepare dinner',
    time: '07:00 PM',
    status: 'Pending'
  }
]

// ======================================
// MAIN KITCHEN OVERVIEW
// ======================================

export default function KitchenOverview() {

  const pendingTasks = preparationTasks.filter(
    task => task.status === 'Pending'
  ).length

  const completedMeals = mealSchedule
    .filter(meal => meal.status === 'Completed')
    .reduce((total, meal) => total + meal.residents, 0)

  const totalMeals = mealSchedule.reduce(
    (total, meal) => total + meal.residents,
    0
  )

  return (
    <div className="kitchen-overview">

      {/* PAGE HEADING */}

      <div className="kitchen-overview-heading">

        <div>
          <span className="kitchen-overview-kicker">
            KITCHEN OPERATIONS
          </span>

          <h1>Good Morning, Kitchen Team! <span>☀</span></h1>

          <p>
            Manage daily meals, food preparation and
            resident nutrition from one place.
          </p>
        </div>

        <div className="kitchen-overview-icon">
          <HeartPulse size={30} />
        </div>

      </div>

      {/* STATISTICS */}

      <div className="kitchen-stats-grid">

        <div className="kitchen-stat-card">

          <div className="kitchen-stat-top">
            <span>Total Residents</span>

            <div className="kitchen-stat-icon green">
              <Users size={21} />
            </div>
          </div>

          <h2>65</h2>

          <span className="kitchen-stat-note">
            Residents registered
          </span>

        </div>

        <div className="kitchen-stat-card">

          <div className="kitchen-stat-top">
            <span>Meals Today</span>

            <div className="kitchen-stat-icon blue">
              <Utensils size={21} />
            </div>
          </div>

          <h2>{totalMeals}</h2>

          <span className="kitchen-stat-note">
            Across three meal sessions
          </span>

        </div>

        <div className="kitchen-stat-card">

          <div className="kitchen-stat-top">
            <span>Completed Meals</span>

            <div className="kitchen-stat-icon orange">
              <CheckCircle2 size={21} />
            </div>
          </div>

          <h2>{completedMeals}</h2>

          <span className="kitchen-stat-note">
            Meals served today
          </span>

        </div>

        <div className="kitchen-stat-card">

          <div className="kitchen-stat-top">
            <span>Pending Tasks</span>

            <div className="kitchen-stat-icon red">
              <Clock size={21} />
            </div>
          </div>

          <h2>{pendingTasks}</h2>

          <span className="kitchen-stat-note">
            Tasks need attention
          </span>

        </div>

      </div>

      {/* MAIN DASHBOARD GRID */}

      <div className="kitchen-overview-grid">

        {/* MEAL SCHEDULE */}

        <div className="kitchen-overview-panel">

          <div className="kitchen-panel-heading">

            <div>
              <h3>Today's Meal Schedule</h3>
              <p>Daily food preparation overview</p>
            </div>

            <Utensils size={20} />

          </div>

          <div className="kitchen-meal-list">

            {mealSchedule.map(item => {

              const Icon = item.icon

              return (
                <div
                  className="kitchen-meal-item"
                  key={item.meal}
                >

                  <div className="kitchen-meal-icon">
                    <Icon size={21} />
                  </div>

                  <div className="kitchen-meal-info">

                    <strong>{item.meal}</strong>

                    <span>{item.time}</span>

                    <p>{item.menu}</p>

                    <small>
                      {item.residents} residents
                    </small>

                  </div>

                  <span
                    className={`kitchen-meal-status ${
                      item.status.toLowerCase().replace(' ', '-')
                    }`}
                  >
                    {item.status}
                  </span>

                </div>
              )
            })}

          </div>

          <button
            type="button"
            className="kitchen-panel-link"
            onClick={() => navigateKitchen('Meal Planning')}
          >
            View Meal Planning
            <ArrowRight size={16} />
          </button>

        </div>

        {/* PREPARATION TASKS */}

        <div className="kitchen-overview-panel">

          <div className="kitchen-panel-heading">

            <div>
              <h3>Kitchen Tasks</h3>
              <p>Today's preparation activities</p>
            </div>

            <ClipboardList size={20} />

          </div>

          <div className="kitchen-task-list">

            {preparationTasks.map(task => (

              <div
                className="kitchen-task-item"
                key={task.title}
              >

                <div className="kitchen-task-check">

                  {task.status === 'Completed' ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <Clock size={19} />
                  )}

                </div>

                <div className="kitchen-task-info">
                  <strong>{task.title}</strong>
                  <span>{task.time}</span>
                </div>

                <span
                  className={`kitchen-task-status ${
                    task.status.toLowerCase().replace(' ', '-')
                  }`}
                >
                  {task.status}
                </span>

              </div>

            ))}

          </div>

          <button
            type="button"
            className="kitchen-panel-link"
            onClick={() => navigateKitchen('Meal Preparation')}
          >
            View All Tasks
            <ArrowRight size={16} />
          </button>

        </div>

      </div>

      {/* BOTTOM INFORMATION */}

      <div className="kitchen-bottom-grid">

        {/* DIETARY ALERT */}

        <div className="kitchen-info-card dietary">

          <div className="kitchen-info-icon">
            <AlertTriangle size={23} />
          </div>

          <div>
            <h3>Dietary Attention</h3>

            <p>
              8 residents have special dietary
              requirements. Check their meal plans
              before food distribution.
            </p>

            <button
              type="button"
              onClick={() => navigateKitchen('Dietary Requirements')}
            >
              Review Requirements
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

        {/* INVENTORY ALERT */}

        <div className="kitchen-info-card inventory">

          <div className="kitchen-info-icon">
            <Package size={23} />
          </div>

          <div>
            <h3>Inventory Reminder</h3>

            <p>
              Check current food stock and identify
              items that need restocking.
            </p>

            <button
              type="button"
              onClick={() => navigateKitchen('Kitchen Inventory')}
            >
              Check Inventory
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </div>

      {/* FOOTNOTE */}

      <div className="kitchen-overview-note">

        <ChefHat size={17} />

        <span>
          Good nutrition, proper care and healthy meals
          make every resident's day better.
        </span>

      </div>

    </div>
  )
}
