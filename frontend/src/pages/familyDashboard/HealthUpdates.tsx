import {
  HeartPulse,
  Thermometer,
  Pill,
  FileText,
  Clock,
} from "lucide-react";
import { healthData } from "./familyData";

export default function HealthUpdates() {
  return (
    <section className="family-card" id="health">
      <div className="section-heading">
        <div>
          <h2>Health Updates</h2>
          <p>Resident's latest health information</p>
        </div>
        <HeartPulse size={23} />
      </div>

      <div className="health-grid">
        <div className="health-box">
          <HeartPulse />
          <small>Blood Pressure</small>
          <h3>{healthData.bloodPressure}</h3>
          <span>mmHg</span>
        </div>

        <div className="health-box">
          <Thermometer />
          <small>Temperature</small>
          <h3>{healthData.temperature}</h3>
          <span>Body Temperature</span>
        </div>
      </div>

      <h3 className="sub-heading">
        <Pill size={19} /> Medicine Schedule
      </h3>

      {healthData.medicines.map((medicine) => (
        <div className="list-row" key={medicine.name}>
          <div>
            <strong>{medicine.name}</strong>
            <p><Clock size={13} /> {medicine.time}</p>
          </div>
          <span className="status-badge">{medicine.status}</span>
        </div>
      ))}

      <h3 className="sub-heading">
        <FileText size={19} /> Medical Reports
      </h3>

      {healthData.reports.map((report) => (
        <div className="list-row" key={report.name}>
          <div>
            <strong>{report.name}</strong>
            <p>{report.date}</p>
          </div>
          <span className="status-badge">{report.status}</span>
        </div>
      ))}
    </section>
  );
}