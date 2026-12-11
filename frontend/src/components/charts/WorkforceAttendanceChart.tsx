import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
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
  logs?: any[];
  leaves?: any[];
  startDate?: string;
  endDate?: string;
  height?: number;
}

const WorkforceAttendanceChart: React.FC<WorkforceAttendanceChartProps> = ({
  headcount,
  logs = [],
  leaves = [],
  startDate,
  endDate,
  height = 250,
}) => {
  const [chartView, setChartView] = useState<'bars' | 'trend'>('bars');

  const { daysLabels, onTimeData, lateData, onLeaveData, punctualityPercentages } = useMemo(() => {
    const end = endDate ? dayjs(endDate) : dayjs().endOf('year');
    const start = startDate ? dayjs(startDate) : dayjs().startOf('year');
    const totalDays = Math.max(0, end.diff(start, 'day'));

    // Full Year / Multi-Month mode (> 14 days): group cleanly by Month (Jan .. Dec)
    if (totalDays > 14) {
      const monthKeys: string[] = [];
      let cursor = start.startOf('month');
      const endMonth = end.startOf('month');
      while (!cursor.isAfter(endMonth) && monthKeys.length < 12) {
        monthKeys.push(cursor.format('YYYY-MM'));
        cursor = cursor.add(1, 'month');
      }

      const labels = monthKeys.map((m) => dayjs(`${m}-01`).format('MMM YYYY'));
      const onTimeArr: number[] = [];
      const lateArr: number[] = [];
      const leaveArr: number[] = [];
      const pctArr: number[] = [];

      monthKeys.forEach((mKey) => {
        const mLogs = logs.filter((l) => String(l.date || '').startsWith(mKey));
        const onTime = mLogs.filter((l) =>
          ['On Time', 'Present', 'Regularized', 'Holiday Work'].includes(l.status)
        ).length;
        const late = mLogs.filter(
          (l) => l.status === 'Late Mark' || l.status === 'Late' || Number(l.lateMins || 0) > 0
        ).length;
        const onLeave = leaves.filter((lv) => {
          if (lv.status !== 'Approved') return false;
          return String(lv.startDate || '').startsWith(mKey) || String(lv.endDate || '').startsWith(mKey);
        }).length;

        onTimeArr.push(onTime);
        lateArr.push(late);
        leaveArr.push(onLeave);

        const denom = Math.max(1, onTime + late + onLeave);
        pctArr.push(mLogs.length === 0 ? 0 : Math.round((onTime / denom) * 100));
      });

      return {
        daysLabels: labels,
        onTimeData: onTimeArr,
        lateData: lateArr,
        onLeaveData: leaveArr,
        punctualityPercentages: pctArr,
      };
    }

    const diff = Math.min(13, totalDays);
    const dayKeys: string[] = [];
    for (let i = 0; i <= diff; i++) {
      dayKeys.push(start.add(i, 'day').format('YYYY-MM-DD'));
    }

    const labels = dayKeys.map((k) => dayjs(k).format('ddd (MMM D)'));
    const onTimeArr: number[] = [];
    const lateArr: number[] = [];
    const leaveArr: number[] = [];
    const pctArr: number[] = [];

    dayKeys.forEach((dayIso) => {
      const dayLogs = logs.filter((l) => String(l.date || '').startsWith(dayIso));
      const onTime = dayLogs.filter((l) =>
        ['On Time', 'Present', 'Regularized', 'Holiday Work'].includes(l.status)
      ).length;
      const late = dayLogs.filter((l) => l.status === 'Late Mark' || l.status === 'Late' || Number(l.lateMins || 0) > 0).length;
      const onLeave = leaves.filter((lv) => {
        if (lv.status !== 'Approved') return false;
        const s = String(lv.startDate || '').slice(0, 10);
        const e = String(lv.endDate || s).slice(0, 10);
        return dayIso >= s && dayIso <= e;
      }).length;

      onTimeArr.push(onTime);
      lateArr.push(late);
      leaveArr.push(onLeave);

      const denom = Math.max(1, onTime + late + onLeave, headcount > 0 && dayLogs.length > 0 ? dayLogs.length : 0);
      pctArr.push(dayLogs.length === 0 ? 0 : Math.round((onTime / denom) * 100));
    });

    return {
      daysLabels: labels,
      onTimeData: onTimeArr,
      lateData: lateArr,
      onLeaveData: leaveArr,
      punctualityPercentages: pctArr,
    };
  }, [logs, leaves, startDate, endDate, headcount]);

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
        min: 0,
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

  // Compute live summary metrics from actual filtered chart data
  const summaryStats = useMemo(() => {
    const totalOnTime = onTimeData.reduce((a, b) => a + b, 0);
    const totalLate = lateData.reduce((a, b) => a + b, 0);
    const totalLeave = onLeaveData.reduce((a, b) => a + b, 0);
    const totalEvents = totalOnTime + totalLate + totalLeave;

    const onTimePct = totalEvents > 0 ? ((totalOnTime / totalEvents) * 100).toFixed(1) : '0.0';
    const latePct = totalEvents > 0 ? ((totalLate / totalEvents) * 100).toFixed(1) : '0.0';
    const leavePct = totalEvents > 0 ? ((totalLeave / totalEvents) * 100).toFixed(1) : '0.0';

    let peakIdx = -1;
    let peakVal = -1;
    for (let i = 0; i < daysLabels.length; i++) {
      if ((onTimeData[i] + lateData[i]) > 0 && punctualityPercentages[i] > peakVal) {
        peakVal = punctualityPercentages[i];
        peakIdx = i;
      }
    }
    const peakLabel = peakIdx >= 0 ? `${daysLabels[peakIdx]} (${peakVal}%)` : 'No Logs Yet';

    // Average arrival time from logs in range
    const startStr = startDate ? dayjs(startDate).format('YYYY-MM-DD') : '';
    const endStr = endDate ? dayjs(endDate).format('YYYY-MM-DD') : '';
    const scopedLogs = logs.filter((l) => {
      const d = String(l.date || '').slice(0, 10);
      if (startStr && d && d < startStr) return false;
      if (endStr && d && d > endStr) return false;
      return Boolean(l.firstIn);
    });

    let totalMins = 0;
    let validArrivals = 0;
    for (const l of scopedLogs) {
      const m = String(l.firstIn || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
      if (m) {
        let hh = parseInt(m[1], 10);
        const mm = parseInt(m[2], 10);
        const mer = m[3].toUpperCase();
        if (mer === 'PM' && hh !== 12) hh += 12;
        if (mer === 'AM' && hh === 12) hh = 0;
        totalMins += hh * 60 + mm;
        validArrivals += 1;
      }
    }
    let avgArrival = '--:--';
    if (validArrivals > 0) {
      const avg = Math.round(totalMins / validArrivals);
      const h24 = Math.floor(avg / 60);
      const m24 = avg % 60;
      const mer = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      avgArrival = `${String(h12).padStart(2, '0')}:${String(m24).padStart(2, '0')} ${mer}`;
    }

    const totalAtt = totalOnTime + totalLate;
    const punctualityRate = totalAtt > 0 ? Math.round((totalOnTime / totalAtt) * 100) : 0;

    return {
      onTimePct,
      latePct,
      leavePct,
      peakLabel,
      avgArrival,
      totalAtt,
      punctualityRate,
    };
  }, [onTimeData, lateData, onLeaveData, punctualityPercentages, daysLabels, logs, startDate, endDate]);

  return (
    <div className="w-100">
      {/* Top Controls & Legend Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        {/* Live Metric Badges */}
        <div className="d-flex align-items-center gap-2 flex-wrap strict-nowrap">
          <span className="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-success me-1.5" style={{ width: 7, height: 7 }}></span>
            On Time ({summaryStats.onTimePct}%)
          </span>
          <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-warning me-1.5" style={{ width: 7, height: 7 }}></span>
            Late ({summaryStats.latePct}%)
          </span>
          <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2.5 py-1 small strict-nowrap">
            <span className="d-inline-block rounded-circle bg-danger me-1.5" style={{ width: 7, height: 7 }}></span>
            On Leave ({summaryStats.leavePct}%)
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
          <span className="text-secondary">Peak Period:</span>{' '}
          <strong className="text-body">{summaryStats.peakLabel}</strong>
        </div>
        <div className="strict-nowrap">
          <span className="text-secondary">Average Arrival:</span>{' '}
          <strong className="text-body">{summaryStats.avgArrival}</strong>
        </div>
        <div className="strict-nowrap">
          <span className="text-secondary">Punctuality Rate:</span>{' '}
          {summaryStats.totalAtt === 0 ? (
            <strong className="text-secondary">No Data</strong>
          ) : summaryStats.punctualityRate >= 80 ? (
            <strong className="text-success"><i className="bi bi-check-circle-fill me-1"></i>On Target ({summaryStats.punctualityRate}%)</strong>
          ) : (
            <strong className="text-warning"><i className="bi bi-exclamation-circle-fill me-1"></i>Needs Focus ({summaryStats.punctualityRate}%)</strong>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkforceAttendanceChart;

