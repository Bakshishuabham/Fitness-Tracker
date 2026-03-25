import React from 'react';

export const GoalRing = ({ percentage = 0, label, color = "#10b981" }) => {
    // SVG Math for the circle stroke
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="relative h-24 w-24">
                {/* Background Circle */}
                <svg className="h-full w-full" viewBox="0 0 100 100">
                    <circle
                        className="text-slate-800 stroke-current"
                        strokeWidth="8"
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                    />
                    {/* Progress Circle */}
                    <circle
                        className="transition-all duration-1000 ease-out"
                        stroke={color}
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        style={{ strokeDashoffset }}
                        strokeLinecap="round"
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold font-mono text-white">{percentage}%</span>
                </div>
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
        </div>
    );
};