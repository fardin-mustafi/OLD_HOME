import {
  CalendarDays,
  Bell,
  MessageCircle,
  Clock,
} from "lucide-react";

import {
  appointments,
  notifications,
} from "./familyData";

export default function VisitsAppointments() {
  return (
    <section className="family-card" id="visits">
      <div className="section-heading">
        <div>
          <h2>Visits & Appointments</h2>
          <p>Stay connected with your loved ones</p>
        </div>
        <CalendarDays size={23} />
      </div>

      <h3 className="sub-heading">
        <CalendarDays size={19} /> Upcoming Appointments
      </h3>

      {appointments.map((appointment) => (
        <div className="list-row" key={appointment.title}>
          <div>
            <strong>{appointment.title}</strong>
            <p>
              {appointment.date} · {appointment.time}
            </p>
          </div>
          <span className="status-badge">Scheduled</span>
        </div>
      ))}

      <h3 className="sub-heading">
        <Clock size={19} /> Visit Schedule
      </h3>

      <div className="visit-box">
        <strong>Family Visiting Hours</strong>
        <p>Saturday – Thursday</p>
        <p>10:00 AM – 06:00 PM</p>
        <p>Friday: 02:00 PM – 06:00 PM</p>
      </div>

      <h3 className="sub-heading">
        <Bell size={19} /> Notifications
      </h3>

      {notifications.map((notification, index) => (
        <div className="notification-row" key={index}>
          <Bell size={17} />
          <span>{notification}</span>
        </div>
      ))}

      <h3 className="sub-heading">
        <MessageCircle size={19} /> Messages
      </h3>

      <div className="message-box">
        <p>
          <strong>OLD_HOME Administration</strong>
        </p>
        <p>
          Welcome to the Family Portal. Stay updated about
          your resident's daily activities and wellbeing.
        </p>
      </div>
    </section>
  );
}