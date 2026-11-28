import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
  type ChartData,
  type ScriptableContext
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface DatasetConfig {
  data: number[];
  label?: string;
  color?: string;
  fillColor?: string;
  borderRadius?: number;
  barThickness?: number;
  gradient?: { start: string; end: string };
}

interface BarChartProps {
  data?: number[];
  datasets?: DatasetConfig[];
  labels?: string[];
  color?: string;
  height?: number;
  scalesx?: boolean;
  scalesy?: boolean;
}

const BarChart: React.FC<BarChartProps> = ({
  data = [10, 20, 15, 25, 18, 30, 22],
  datasets,
  labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  color = '#0d6efd',
  height = 100,
  scalesx = false,
  scalesy = false,
}) => {
  const chartDatasets = datasets ? datasets.map((dataset) => ({
    label: dataset.label || 'Data',
    data: dataset.data,
    backgroundColor: (context: ScriptableContext<'bar'>) => {
      if (dataset.gradient) {
        const { ctx, chartArea } = context.chart;
        if (!chartArea) return dataset.color || color;
        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
        gradient.addColorStop(0, dataset.gradient.start);
        gradient.addColorStop(1, dataset.gradient.end);
        return gradient;
      }
      return dataset.color || color;
    },
    borderRadius: dataset.borderRadius ?? 4,
    barThickness: dataset.barThickness ?? 8,
  })) : [
    {
      label: 'Data',
      data,
      backgroundColor: color,
      borderRadius: 4,
      barThickness: 8,
    },
  ];

  const chartData: ChartData<'bar'> = {
    labels,
    datasets: chartDatasets,
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    elements: {
      bar: {
        borderWidth: {
          left: 1,
          right: 1,
        },
        borderColor: 'transparent',
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      x: {
        display: scalesx,
        grid: {
          display: false,
        },
      },
      y: {
        display: scalesy,
        grid: {
          display: false,
        },
      },
    },
  };

  return <div style={{ height: height, width: '100%' }}><Bar options={options} data={chartData} /></div>;
};

export default BarChart;
