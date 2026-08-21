'use client';

import React, { useState } from 'react';
import { Train, Station } from '@/types/railway';
import { TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface TimeDistanceGraphProps {
  trains: Train[];
  stations: Station[];
}

export const TimeDistanceGraph: React.FC<TimeDistanceGraphProps> = ({ trains, stations }) => {
  const [activeTab, setActiveTab] = useState<'optimized' | 'raw_conflict'>('optimized');

  // Chart dimensions
  const chartHeight = 240;
  const chartWidth = 720;
  const paddingLeft = 50;
  const paddingBottom = 30;
  const paddingTop = 20;
  const paddingRight = 30;

  const innerW = chartWidth - paddingLeft - paddingRight;
  const innerH = chartHeight - paddingTop - paddingBottom;

  // Convert (Km 0-100) to SVG X
  const kmToSvgX = (km: number) => paddingLeft + (km / 100) * innerW;

  // Convert (Time 0-60 min) to SVG Y (0 min at top, 60 min at bottom)
  const minToSvgY = (min: number) => paddingTop + (min / 60) * innerH;

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            Time-Distance Trajectory Graph (String Diagram)
          </h3>
          <p className="text-xs text-slate-400">
            Spatial-temporal movement chart. Intersecting lines indicate collision / conflict risks.
          </p>
        </div>

        {/* Toggle Raw vs AI-Optimized */}
        <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('optimized')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition font-medium ${
              activeTab === 'optimized'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            AI Optimized (0 Conflicts)
          </button>
          <button
            onClick={() => setActiveTab('raw_conflict')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition font-medium ${
              activeTab === 'raw_conflict'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            Unoptimized Baseline (3 Conflicts)
          </button>
        </div>
      </div>

      {/* SVG String Diagram Visualizer */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-[240px] block font-sans"
        >
          {/* Background Grid Lines */}
          {[0, 15, 30, 45, 60].map((tMin) => {
            const y = minToSvgY(tMin);
            return (
              <g key={`t-${tMin}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartWidth - paddingRight}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.06)"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3}
                  fill="#94A3B8"
                  fontSize="9"
                  textAnchor="end"
                >
                  +{tMin}m
                </text>
              </g>
            );
          })}

          {/* Station Vertical Lines */}
          {stations.map((stn) => {
            const x = kmToSvgX(stn.positionKm);
            return (
              <g key={stn.id}>
                <line
                  x1={x}
                  y1={paddingTop}
                  x2={x}
                  y2={chartHeight - paddingBottom}
                  stroke="rgba(245, 158, 11, 0.25)"
                  strokeDasharray="2 2"
                />
                <text
                  x={x}
                  y={chartHeight - 10}
                  fill="#F59E0B"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {stn.code} ({stn.positionKm}k)
                </text>
              </g>
            );
          })}

          {/* TRAJECTORY LINES */}
          {activeTab === 'optimized' ? (
            // AI-OPTIMIZED PATHS (Separated safely, no intersections!)
            <>
              {/* Vande Bharat Trajectory */}
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="3"
                points={`${kmToSvgX(15)},${minToSvgY(0)} ${kmToSvgX(50)},${minToSvgY(16)} ${kmToSvgX(100)},${minToSvgY(38)}`}
              />
              <text x={kmToSvgX(17)} y={minToSvgY(2)} fill="#06B6D4" fontSize="9" fontWeight="bold">
                VB-20901 (130 km/h)
              </text>

              {/* Rajdhani Trajectory */}
              <polyline
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                points={`${kmToSvgX(5)},${minToSvgY(0)} ${kmToSvgX(50)},${minToSvgY(22)} ${kmToSvgX(100)},${minToSvgY(46)}`}
              />
              <text x={kmToSvgX(7)} y={minToSvgY(2)} fill="#F59E0B" fontSize="9" fontWeight="bold">
                RAJ-12951
              </text>

              {/* Kisan Rail Trajectory */}
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                points={`${kmToSvgX(35)},${minToSvgY(0)} ${kmToSvgX(75)},${minToSvgY(28)} ${kmToSvgX(100)},${minToSvgY(45)}`}
              />

              {/* Freight FRT-8802 (With Loop Line Flat Hold at NDSR) */}
              <polyline
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="2.5"
                strokeDasharray="none"
                points={`${kmToSvgX(45)},${minToSvgY(0)} ${kmToSvgX(50)},${minToSvgY(5)} ${kmToSvgX(50)},${minToSvgY(18)} ${kmToSvgX(100)},${minToSvgY(55)}`}
              />
              <text x={kmToSvgX(52)} y={minToSvgY(12)} fill="#C084FC" fontSize="9" fontWeight="bold">
                NDSR Loop Hold (5.2 min)
              </text>
            </>
          ) : (
            // RAW CONFLICT BASALINE (Lines cross dangerously!)
            <>
              {/* Vande Bharat */}
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2.5"
                points={`${kmToSvgX(15)},${minToSvgY(0)} ${kmToSvgX(50)},${minToSvgY(16)} ${kmToSvgX(100)},${minToSvgY(38)}`}
              />

              {/* Freight FRT-8802 (No hold, stays on main line) */}
              <polyline
                fill="none"
                stroke="#EF4444"
                strokeWidth="2.5"
                points={`${kmToSvgX(45)},${minToSvgY(0)} ${kmToSvgX(50)},${minToSvgY(14)} ${kmToSvgX(100)},${minToSvgY(50)}`}
              />

              {/* CONFLICT INTERSECTION MARKER */}
              <g transform={`translate(${kmToSvgX(50)}, ${minToSvgY(15)})`}>
                <circle r="12" fill="rgba(225, 29, 72, 0.3)" stroke="#EF4444" strokeWidth="2">
                  <animate attributeName="r" values="8;16;8" dur="1.5s" repeatCount="indefinite" />
                </circle>
                <text fill="#EF4444" fontSize="11" fontWeight="bold" x="16" y="4">
                  ❌ CONFLICT AT KM 50 (NDSR Junction)
                </text>
              </g>
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
