'use client';
import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

interface ProbabilitiesChartProps {
    probabilities: Record<string, number>;
}

const ProbabilitiesChart: React.FC<ProbabilitiesChartProps> = ({ probabilities }) => {
    const labels = Object.keys(probabilities);
    const dataValues = Object.values(probabilities);

    const data = {
        labels,
        datasets: [
            {
                label: 'Confidence (%)',
                data: dataValues,
                backgroundColor: dataValues.map(val => val > 50 ? 'rgba(59, 130, 246, 0.8)' : 'rgba(148, 163, 184, 0.5)'),
                borderColor: dataValues.map(val => val > 50 ? 'rgb(37, 99, 235)' : 'rgb(100, 116, 139)'),
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                display: false,
            },
            title: {
                display: true,
                text: 'Class Probabilities Breakdown',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
            },
        },
    };

    return <Bar data={data} options={options} />;
};

export default ProbabilitiesChart;
