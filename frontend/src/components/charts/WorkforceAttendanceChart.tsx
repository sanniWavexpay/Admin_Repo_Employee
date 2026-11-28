import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
  type ChartData,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface WorkforceAttendanceChartProps {
  headcount: number;
  height?: number;
}

const WorkforceAttendanceChart: React.FC<WorkforceAttendanceChartProps> = ({
  headcount,
  height = 250,
}) => {
  const [chartView, setChartView] = useState<'bars' | 'trend'>('bars');

  const daysLabels = ['Mon (Oct 26)', 'Tue (Oct 27)', 'Wed (Oct 28)', 'Thu (Oct 29)', 'Fri (Oct 30)'];

  // Proportional metrics calculated from dynamic headcount
  const onTimeData = [
    Math.round(headcount * 0.92),
    Math.round(headcount * 0.95),
    Math.round(headcount * 0.964),
    Math.round(headcount * 0.932),
    Math.round(headcount * 0.942),
  ];

  const lateData = [
    Math.round(headcount * 0.04),
    Math.round(headcount * 0.022),
    Math.round(headcount * 0.016),
    Math.round(headcount * 0.038),
    Math.round(headcount * 0.022),
  ];

  const onLeaveData = [
    Math.round(headcount * 0.04),
    Math.round(headcount * 0.028),
    Math.round(headcount * 0.02),
    Math.round(headcount * 0.03),
    Math.round(headcount * 0.036),
  ];

  const punctualityPercentages = [92.0, 95.0, 96.4, 93.2, 94.2];

  // Grouped Bar Chart Data
  const barChartData: ChartData<'bar'> = {
    labels: daysLabels,
    datasets: [
      {
        label: 'On Time Arrival',
        data: onTimeData,
        backgroundColor: '#10b981',
        borderRadius: 6,
        barThickness: 12,
      },
      {
        label: 'Late Mark',
        data: lateData,
        backgroundColor: '#f59e0b',
        borderRadius: 6,
        barThickness: 12,
      },
      {
        label: 'On Leave',
        data: onLeaveData,
        backgroundColor: '#ef4444',
        borderRadius: 6,
        barThickness: 12,
      },
    ],
  };

  const barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#e5e7eb',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        usePointStyle: true,
        callbacks: {
          label: (context) => {
            const val = context.raw as number;
            const pct = ((val / headcount) * 100).toFixed(1);
            return ` ${context.dataset.label}: ${val} employees (${pct}%)`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'rgba(156, 163, 175, 0.9)',
          font: {
            size: 11,
            weight: 500,
          },
        },
      },
      y: {
        beginAtZero: true,
        max: Math.ceil(headcount * 1.08),
        grid: {
          color: 'rgba(156, 163, 175, 0.12)',
        },
        ticks: {
          color: 'rgba(156, 163, 175, 0.85)',
          font: {
            size: 11,
          },
          stepSize: Math.ceil(headcount / 4),
        },
      },
    },
  };

  // Trend Line Chart Data
  const lineChartData: ChartData<'line'> = {
    labels: daysLabels,
    datasets: [
      {
        label: 'On-Time Attendance %',
        data: punctualityPercentages,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.12)',
        fill: true,
        tension: 0.38,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#8b5cf6',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2.5,
      },
    ],
  };

  const lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#e5e7eb',
        borderColor: 'rgba(139, 92, 246, 0.3)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => ` Punctuality: ${context.raw}%`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'rgba(156, 163, 175, 0.9)',
          font: {
            size: 11,
            weight: 500,
          },
        },
      },
      y: {
        min: 80,
        max: 100,
        grid: {
          color: 'rgba(156, 163, 175, 0.12)',
        },
        ticks: {
          color: 'rgba(156, 163, 175, 0.85)',
          font: {
            size: 11,
          },
          callback: (value) => `${value}%`,
          stepSize: 5,
        },
      },
    },
  };

  return (
    <div className="w-100">
      {/* Top Controls & Legend Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        {/* Metric Badges */}
        <div className="d-flex align-items-center gap-2 flex-wrap strict-nowrap">
          <span className="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-success me-1.5" style={{ width: 7, height: 7 }}></span>
            On Time (94.2%)
          </span>
          <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-warning me-1.5" style={{ width: 7, height: 7 }}></span>
            Late (2.2%)
          </span>
          <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-danger me-1.5" style={{ width: 7, height: 7 }}></span>
            On Leave (3.6%)
          </span>
        </div>

        {/* Chart View Switcher (Bars vs Curve) */}
        <div className="btn-group btn-group-sm rounded-pill p-1 bg-body-tertiary border strict-nowrap">
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-2.5 py-1 strict-nowrap ${chartView === 'bars' ? 'btn-theme shadow-sm' : 'btn-link text-secondary'}`}
            onClick={() => setChartView('bars')}
          >
            <i className="bi bi-bar-chart-fill me-1"></i>
            Daily Breakdown
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-2.5 py-1 strict-nowrap ${chartView === 'trend' ? 'btn-theme shadow-sm' : 'btn-link text-secondary'}`}
            onClick={() => setChartView('trend')}
          >
            <i className="bi bi-graph-up me-1"></i>
            Punctuality Curve
          </button>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div style={{ height: `${height}px`, width: '100%' }} className="position-relative">
        {chartView === 'bars' ? (
          <Bar options={barChartOptions} data={barChartData} />
        ) : (
          <Line options={lineChartOptions} data={lineChartData} />
        )}
      </div>

      {/* Bottom Inset Stat Summary Capsule */}
      <div className="glass-inset-well d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3 px-3 py-2 rounded-3 text-secondary small strict-nowrap">
        <div className="strict-nowrap">
          <span className="text-secondary">Weekly Peak:</span>{' '}
          <strong className="text-body">Wednesday (96.4%)</strong>
        </div>
        <div className="strict-nowrap">
          <span className="text-secondary">Average Arrival:</span>{' '}
          <strong className="text-body">09:31 AM</strong>
        </div>
        <div className="strict-nowrap">
          <span className="text-secondary">Target Met:</span>{' '}
          <strong className="text-success"><i className="bi bi-check-circle-fill me-1"></i>Yes (+4.2%)</strong>
        </div>
      </div>
    </div>
  );
};

export default WorkforceAttendanceChart;

