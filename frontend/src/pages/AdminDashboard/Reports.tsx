
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import './Residents.css'
import {
  Users,
  BedDouble,
  UserCog,
  HeartPulse,
  Utensils,
  Siren,
  ClipboardList,
  Download,
  FileText,
  TrendingUp,
  Activity,
  CheckCircle2,
  Clock,
  Filter,
  Search
} from 'lucide-react'

import './Reports.css'

type ReportType =
  | 'All Reports'
  | 'Residents'
  | 'Rooms'
  | 'Staff'
  | 'Medical'
  | 'Meals'
  | 'Emergency'
  | 'Admissions'

type ReportRecord = {
  id: number
  title: string
  category: Exclude<ReportType, 'All Reports'>
  description: string
  date: string
  status: 'Completed' | 'Under Review'
  value: number
}

const reportTypes: ReportType[] = [
  'All Reports',
  'Residents',
  'Rooms',
  'Staff',
  'Medical',
  'Meals',
  'Emergency',
  'Admissions'
]

const initialRecords: ReportRecord[] = [
  {
    id: 1,
    title: 'Monthly Resident Summary',
    category: 'Residents',
    description: 'Resident registration and demographic summary',
    date: '2026-12-01',
    status: 'Completed',
    value: 128
  },
  {
    id: 2,
    title: 'Room Occupancy Report',
    category: 'Rooms',
    description: 'Occupied, available and maintenance rooms',
    date: '2026-12-05',
    status: 'Completed',
    value: 84
  },
  {
    id: 3,
    title: 'Staff Attendance Summary',
    category: 'Staff',
    description: 'Staff attendance and duty overview',
    date: '2026-12-08',
    status: 'Completed',
    value: 36
  },
  {
    id: 4,
    title: 'Medical Care Summary',
    category: 'Medical',
    description: 'Health checkups and medical records',
    date: '2026-12-10',
    status: 'Completed',
    value: 94
  },
  {
    id: 5,
    title: 'Meal Distribution Report',
    category: 'Meals',
    description: 'Daily meal preparation and distribution',
    date: '2026-12-12',
    status: 'Completed',
    value: 128
  },
  {
    id: 6,
    title: 'Emergency Incident Report',
    category: 'Emergency',
    description: 'Emergency cases and resolution summary',
    date: '2026-12-15',
    status: 'Under Review',
    value: 3
  },
  {
    id: 7,
    title: 'Admission Application Report',
    category: 'Admissions',
    description: 'New applications and approval status',
    date: '2026-12-18',
    status: 'Completed',
    value: 12
  }
]

const monthlyData = [
  { month: 'Jan', residents: 85 },
  { month: 'Feb', residents: 90 },
  { month: 'Mar', residents: 94 },
  { month: 'Apr', residents: 98 },
  { month: 'May', residents: 103 },
  { month: 'Jun', residents: 108 },
  { month: 'Jul', residents: 112 },
  { month: 'Aug', residents: 115 },
  { month: 'Sep', residents: 119 },
  { month: 'Oct', residents: 122 },
  { month: 'Nov', residents: 125 },
  { month: 'Dec', residents: 128 }
]

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(value: string) {
  if (!value) return '—'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export default function Reports() {
  const [records] = useState<ReportRecord[]>(initialRecords)
  const [category, setCategory] = useState<ReportType>('All Reports')
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('Yearly')
  const [startDate, setStartDate] = useState('2026-01-01')
  const [endDate, setEndDate] = useState('2026-12-31')
  const [selectedReport, setSelectedReport] =
    useState<ReportRecord | null>(null)

  const filteredRecords = useMemo(() => {
    return records.filter(item => {
      const matchesCategory =
        category === 'All Reports' || item.category === category

      const searchableText = [
        item.title,
        item.category,
        item.description
      ].join(' ').toLowerCase()

      const matchesSearch =
        searchableText.includes(search.toLowerCase())

      const matchesDate =
        item.date >= startDate && item.date <= endDate

      return matchesCategory && matchesSearch && matchesDate
    })
  }, [records, category, search, startDate, endDate])

  const completedCount = filteredRecords.filter(
    item => item.status === 'Completed'
  ).length

  const reviewCount = filteredRecords.filter(
    item => item.status === 'Under Review'
  ).length

  const totalValue = filteredRecords.reduce(
    (sum, item) => sum + item.value,
    0
  )

  const maxResidents = Math.max(
    ...monthlyData.map(item => item.residents),
    1
  )

  function changePeriod(value: string) {
    setPeriod(value)

    if (value === 'Yearly') {
      setStartDate('2026-01-01')
      setEndDate('2026-12-31')
    } else if (value === 'Monthly') {
      setStartDate('2026-12-01')
      setEndDate('2026-12-31')
    } else if (value === 'Daily') {
      const today = todayDate()
      setStartDate(today)
      setEndDate(today)
    }
  }

  function exportCSV() {
    const headers = [
      'Report ID',
      'Report Title',
      'Category',
      'Description',
      'Date',
      'Status',
      'Value'
    ]

    const rows = filteredRecords.map(item => [
      item.id,
      item.title,
      item.category,
      item.description,
      item.date,
      item.status,
      item.value
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\r\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'old-home-reports.csv'

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="reports-page">

      <div className="reports-heading">
        <div>
          <span className="reports-kicker">
            PERFORMANCE & MANAGEMENT INSIGHTS
          </span>
          <h2>Reports & Analytics</h2>
          <p>
            Monitor care home performance, operational activities and reports.
          </p>
        </div>

        <div className="reports-heading-actions">
          <button
            className="reports-outline-button"
            onClick={() => window.print()}
          >
            <FileText size={16} />
            Print Report
          </button>

          <button
            className="reports-primary-button"
            onClick={exportCSV}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <section className="reports-filter-panel">
        <div className="reports-filter-title">
          <Filter size={17} />
          <strong>Report Filters</strong>
        </div>

        <div className="reports-filter-grid">
          <label>
            Report Category
            <select
              value={category}
              onChange={e =>
                setCategory(e.target.value as ReportType)
              }
            >
              {reportTypes.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Report Period
            <select
              value={period}
              onChange={e => changePeriod(e.target.value)}
            >
              <option value="Yearly">Yearly</option>
              <option value="Monthly">Monthly</option>
              <option value="Daily">Today</option>
              <option value="Custom">Custom Date Range</option>
            </select>
          </label>

          <label>
            From Date
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={e => {
                setStartDate(e.target.value)
                setPeriod('Custom')
              }}
            />
          </label>

          <label>
            To Date
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={e => {
                setEndDate(e.target.value)
                setPeriod('Custom')
              }}
            />
          </label>
        </div>

        <div className="reports-search">
          <Search size={16} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search reports by title or category..."
          />
        </div>
      </section>

      <section className="reports-summary-grid">
        <SummaryCard
          icon={<FileText />}
          label="Total Reports"
          value={filteredRecords.length}
          detail="Reports in selected range"
          color="green"
        />

        <SummaryCard
          icon={<CheckCircle2 />}
          label="Completed Reports"
          value={completedCount}
          detail="Successfully completed"
          color="blue"
        />

        <SummaryCard
          icon={<Clock />}
          label="Under Review"
          value={reviewCount}
          detail="Awaiting verification"
          color="orange"
        />

        <SummaryCard
          icon={<TrendingUp />}
          label="Total Recorded Values"
          value={totalValue.toLocaleString()}
          detail="Combined demo metrics"
          color="purple"
        />
      </section>

      <section className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h3>Operational Overview</h3>
            <p>Key care home indicators</p>
          </div>
          <Activity size={20} />
        </div>

        <div className="reports-kpi-grid">
          <Kpi
            icon={<Users />}
            label="Total Residents"
            value="128"
            sub="Registered residents"
          />

          <Kpi
            icon={<BedDouble />}
            label="Room Occupancy"
            value="84%"
            sub="128 of 152 rooms"
          />

          <Kpi
            icon={<UserCog />}
            label="Active Staff"
            value="36"
            sub="Across departments"
          />

          <Kpi
            icon={<HeartPulse />}
            label="Care Activities"
            value="94"
            sub="Completed today"
          />

          <Kpi
            icon={<Utensils />}
            label="Meal Distribution"
            value="128"
            sub="Resident meal servings"
          />

          <Kpi
            icon={<Siren />}
            label="Emergency Cases"
            value="03"
            sub="Demo incident records"
          />
        </div>
      </section>

      <section className="reports-charts-grid">
        <div className="reports-chart-card">
          <div className="reports-section-heading">
            <div>
              <h3>Resident Growth Trend</h3>
              <p>Monthly resident count — sample data</p>
            </div>
            <TrendingUp size={19} />
          </div>

          <div className="reports-bar-chart">
            {monthlyData.map(item => (
              <div
                className="reports-bar-column"
                key={item.month}
              >
                <span className="reports-bar-value">
                  {item.residents}
                </span>

                <div className="reports-bar-track">
                  <div
                    className="reports-bar-fill"
                    style={{
                      height: `${(item.residents / maxResidents) * 100}%`
                    }}
                  />
                </div>

                <span className="reports-bar-label">
                  {item.month}
                </span>
              </div>
            ))}
          </div>

          <div className="reports-chart-legend">
            <span />
            Monthly resident count
          </div>
        </div>

        <div className="reports-chart-card">
          <div className="reports-section-heading">
            <div>
              <h3>Admission Overview</h3>
              <p>Application status — sample data</p>
            </div>
            <ClipboardList size={19} />
          </div>

          <div className="reports-admission-chart">
            <AdmissionMetric
              label="Approved"
              value={12}
              total={20}
              color="approved"
            />

            <AdmissionMetric
              label="Pending"
              value={5}
              total={20}
              color="pending"
            />

            <AdmissionMetric
              label="Under Review"
              value={2}
              total={20}
              color="review"
            />

            <AdmissionMetric
              label="Rejected"
              value={1}
              total={20}
              color="rejected"
            />
          </div>

          <div className="reports-chart-footnote">
            Sample admission statistics for demonstration.
          </div>
        </div>
      </section>

      <section className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h3>Report Categories</h3>
            <p>Explore individual management reports</p>
          </div>
        </div>

        <div className="reports-category-grid">
          <CategoryCard
            icon={<Users />}
            title="Resident Reports"
            description="Resident profile, registration and demographic data."
            count="128 Residents"
            onClick={() => setCategory('Residents')}
          />

          <CategoryCard
            icon={<BedDouble />}
            title="Room Reports"
            description="Room allocation, availability and occupancy."
            count="84% Occupancy"
            onClick={() => setCategory('Rooms')}
          />

          <CategoryCard
            icon={<UserCog />}
            title="Staff Reports"
            description="Staff information, attendance and performance."
            count="36 Staff"
            onClick={() => setCategory('Staff')}
          />

          <CategoryCard
            icon={<HeartPulse />}
            title="Medical Reports"
            description="Health checkups, medical records and care activities."
            count="94 Activities"
            onClick={() => setCategory('Medical')}
          />

          <CategoryCard
            icon={<Utensils />}
            title="Meal Reports"
            description="Meal schedules, preparation and distribution."
            count="128 Servings"
            onClick={() => setCategory('Meals')}
          />

          <CategoryCard
            icon={<Siren />}
            title="Emergency Reports"
            description="Incident records, response and resolution."
            count="3 Demo Records"
            onClick={() => setCategory('Emergency')}
          />

          <CategoryCard
            icon={<ClipboardList />}
            title="Admission Reports"
            description="New applications, approval and rejection status."
            count="12 Demo Applications"
            onClick={() => setCategory('Admissions')}
          />
        </div>
      </section>

      <section className="reports-table-panel">
        <div className="reports-section-heading">
          <div>
            <h3>Generated Report Records</h3>
            <p>{filteredRecords.length} records found</p>
          </div>

          <button
            className="reports-outline-button"
            onClick={exportCSV}
          >
            <Download size={15} />
            Export Results
          </button>
        </div>

        <div className="reports-table-wrap">
          <table className="reports-table">
            <thead>
              <tr>
                <th>REPORT ID</th>
                <th>REPORT TITLE</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map(item => (
                <tr key={item.id}>
                  <td>
                    <strong className="reports-id">
                      RPT-{String(item.id).padStart(3, '0')}
                    </strong>
                  </td>

                  <td>
                    <div className="reports-record-name">
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </div>
                  </td>

                  <td>
                    <span className="reports-category-badge">
                      {item.category}
                    </span>
                  </td>

                  <td>{formatDate(item.date)}</td>

                  <td>
                    <span
                      className={`reports-status ${
                        item.status === 'Completed'
                          ? 'completed'
                          : 'review'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="reports-view-button"
                      onClick={() => setSelectedReport(item)}
                    >
                      <FileText size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRecords.length === 0 && (
            <div className="reports-empty">
              <FileText size={32} />
              <strong>No report records found.</strong>
              <span>Change your search or date filters.</span>
            </div>
          )}
        </div>
      </section>

      <div className="reports-disclaimer">
        <Clock size={15} />
        <span>
          This is currently a frontend demonstration using sample report data.
          Live reports will be connected to PostgreSQL when the backend is developed.
        </span>
      </div>

      {selectedReport && (
        <div
          className="reports-modal-backdrop"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="reports-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="reports-modal-heading">
              <div>
                <span className="reports-kicker">
                  RPT-{String(selectedReport.id).padStart(3, '0')}
                </span>
                <h3>{selectedReport.title}</h3>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                aria-label="Close"
              >
                X
              </button>
            </div>

            <div className="reports-detail-list">
              <Detail
                label="Category"
                value={selectedReport.category}
              />

              <Detail
                label="Report Date"
                value={formatDate(selectedReport.date)}
              />

              <Detail
                label="Status"
                value={selectedReport.status}
              />

              <Detail
                label="Recorded Value"
                value={String(selectedReport.value)}
              />
            </div>

            <div className="reports-description">
              <strong>Description</strong>
              <p>{selectedReport.description}</p>
            </div>

            <div className="reports-modal-actions">
              <button
                className="reports-primary-button"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

/* REUSABLE COMPONENTS */

function SummaryCard({
  icon,
  label,
  value,
  detail,
  color
}: {
  icon: ReactNode
  label: string
  value: number | string
  detail: string
  color: string
}) {
  return (
    <div className={`reports-summary-card ${color}`}>
      <div className="reports-summary-top">
        <span>{label}</span>
        {icon}
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function Kpi({
  icon,
  label,
  value,
  sub
}: {
  icon: ReactNode
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="reports-kpi">
      <div className="reports-kpi-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{sub}</small>
      </div>
    </div>
  )
}

function AdmissionMetric({
  label,
  value,
  total,
  color
}: {
  label: string
  value: number
  total: number
  color: string
}) {
  const percentage = total > 0
    ? Math.min(100, Math.max(0, (value / total) * 100))
    : 0

  return (
    <div className="reports-admission-metric">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="reports-metric-track">
        <span
          className={color}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function CategoryCard({
  icon,
  title,
  description,
  count,
  onClick
}: {
  icon: ReactNode
  title: string
  description: string
  count: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="reports-category-card"
      onClick={onClick}
    >
      <div className="reports-category-icon">{icon}</div>
      <strong>{title}</strong>
      <p>{description}</p>
      <div className="reports-category-footer">
        <span>{count}</span>
        <TrendingUp size={15} />
      </div>
    </button>
  )
}

function Detail({
  label,
  value
}: {
  label: string
  value: string
}) {
  return (
    <div className="reports-detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
