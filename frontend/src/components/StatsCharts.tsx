'use client';
import React from 'react';
import { Radar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    ArcElement,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(
    RadialLinearScale,
    ArcElement,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

interface StatsChartsProps {
    qualityMetrics: {
        blur_score: number;
        brightness: number;
        contrast: number;
    };
    confidence: number;
}

export const QualityRadarChart: React.FC<{ metrics: StatsChartsProps['qualityMetrics'] }> = ({ metrics }) => {
    // Normalize metrics for visualization (approximate scales)
    // Blur: <100 is bad, >100 good. Cap at 500?
    // Brightness: 0-255. 
    // Contrast: >10 good.

    // transform to 0-100 scale for radar roughly
    const blur = Math.min(Math.max(metrics.blur_score, 0), 500) / 5; // 500 -> 100
    const brightness = Math.min(Math.max(metrics.brightness, 0), 255) / 2.55; // 255 -> 100
    const contrast = Math.min(Math.max(metrics.contrast, 0), 100); // 100 cap

    const data = {
        labels: ['Sharpness', 'Brightness', 'Contrast'],
        datasets: [
            {
                label: 'Image Quality',
                data: [blur, brightness, contrast],
                backgroundColor: 'rgba(34, 197, 94, 0.2)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        scales: {
            r: {
                min: 0,
                max: 100,
                ticks: { display: false }
            }
        },
        plugins: {
            legend: { display: false }
        }
    };

    return <Radar data={data} options={options} />;
};

export const ConfidenceDonut: React.FC<{ confidence: number }> = ({ confidence }) => {
    const data = {
        labels: ['Confidence', 'Uncertainty'],
        datasets: [
            {
                data: [confidence, 100 - confidence],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(226, 232, 240, 0.8)'
                ],
                borderWidth: 0,
                cutout: '75%'
            }
        ]
    };

    return (
        <div className="relative w-32 h-32 mx-auto">
            <Doughnut data={data} options={{ plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
            <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-xl font-bold text-blue-600">{confidence.toFixed(0)}%</span>
            </div>
        </div>
    );
};
