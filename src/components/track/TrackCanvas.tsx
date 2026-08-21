'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Train, TrackBlock, Station, DisruptionType } from '@/types/railway';

interface TrackCanvasProps {
  trains: Train[];
  blocks: TrackBlock[];
  stations: Station[];
  activeDisruption: DisruptionType;
  disruptionLocationKm: number;
  showHeatmap: boolean;
  showEcoBanding: boolean;
  onSelectTrain: (train: Train) => void;
  selectedTrainId: string | null;
}

export const TrackCanvas: React.FC<TrackCanvasProps> = ({
  trains,
  blocks,
  stations,
  activeDisruption,
  disruptionLocationKm,
  showHeatmap,
  showEcoBanding,
  onSelectTrain,
  selectedTrainId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredTrain, setHoveredTrain] = useState<Train | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // Responsive sizing
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      const width = rect.width;
      const height = rect.height;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // Draw Grid / Radar Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Convert KM to Canvas X Position (Padding left: 60px, right: 60px)
      const paddingX = 70;
      const trackWidth = width - paddingX * 2;
      const kmToX = (km: number) => paddingX + (km / 100) * trackWidth;

      const mainLineY = height * 0.5;
      const loopLineY = height * 0.32;

      // 1. DRAW BOTTLENECK HEATMAP OVERLAY (IF TOGGLED)
      if (showHeatmap) {
        blocks.forEach((block) => {
          const startX = kmToX(block.startKm);
          const endX = kmToX(block.endKm);
          const blockW = endX - startX;

          if (block.heatLevel > 0.3) {
            const gradient = ctx.createLinearGradient(startX, 0, endX, 0);
            const alpha = block.heatLevel * 0.45;
            gradient.addColorStop(0, `rgba(225, 29, 72, ${alpha * 0.4})`);
            gradient.addColorStop(0.5, `rgba(225, 29, 72, ${alpha})`);
            gradient.addColorStop(1, `rgba(225, 29, 72, ${alpha * 0.4})`);

            ctx.fillStyle = gradient;
            ctx.fillRect(startX, mainLineY - 45, blockW, 90);

            // Glow border
            ctx.strokeStyle = `rgba(225, 29, 72, ${block.heatLevel * 0.8})`;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(startX, mainLineY - 45, blockW, 90);

            // Label
            ctx.fillStyle = '#EF4444';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(
              `BOTTLENECK RISK: ${(block.heatLevel * 100).toFixed(0)}% (3-HR LOOKAHEAD)`,
              startX + 10,
              mainLineY - 52
            );
          }
        });
      }

      // 2. DRAW TRACKS (MAIN LINE & LOOP LINES)
      // Steel Rail Background
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(paddingX, mainLineY);
      ctx.lineTo(width - paddingX, mainLineY);
      ctx.stroke();

      // Main Track Inner Line
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#06B6D4';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(paddingX, mainLineY);
      ctx.lineTo(width - paddingX, mainLineY);
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Draw Stations & Loop Lines
      stations.forEach((stn) => {
        const stnX = kmToX(stn.positionKm);

        // Station Pin & Pillar
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(stnX, 40);
        ctx.lineTo(stnX, height - 30);
        ctx.stroke();
        ctx.setLineDash([]);

        // Loop line curve
        if (stn.hasLoopLine && stn.positionKm > 0 && stn.positionKm < 100) {
          const loopStartKm = Math.max(0, stn.positionKm - 5);
          const loopEndKm = Math.min(100, stn.positionKm + 5);
          const loopStartX = kmToX(loopStartKm);
          const loopEndX = kmToX(loopEndKm);

          // Loop track rail
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(loopStartX, mainLineY);
          ctx.bezierCurveTo(
            loopStartX + 20,
            loopLineY,
            stnX - 20,
            loopLineY,
            stnX,
            loopLineY
          );
          ctx.bezierCurveTo(
            stnX + 20,
            loopLineY,
            loopEndX - 20,
            loopLineY,
            loopEndX,
            mainLineY
          );
          ctx.stroke();

          // Loop Line Label
          ctx.fillStyle = '#38BDF8';
          ctx.font = '9px system-ui';
          ctx.fillText(`LOOP 1`, stnX - 14, loopLineY - 8);
        }

        // Station Icon & Name Card
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(stnX - 36, mainLineY + 28, 72, 24, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(stn.code, stnX, mainLineY + 44);
        ctx.textAlign = 'left';
      });

      // 3. DRAW BLOCK BOUNDARIES & SIGNALS
      blocks.forEach((block) => {
        const signalX = kmToX(block.endKm);
        const signalColorMap = {
          green: '#10B981',
          double_yellow: '#F59E0B',
          yellow: '#F59E0B',
          red: '#EF4444',
        };
        const color = signalColorMap[block.signalState];

        // Signal Post
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(signalX, mainLineY - 22);
        ctx.lineTo(signalX, mainLineY - 4);
        ctx.stroke();

        // Signal Head Glow Light
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(signalX, mainLineY - 26, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 4. DRAW CHAOS DISRUPTION MARKER (IF ACTIVE)
      if (activeDisruption !== 'none') {
        const disX = kmToX(disruptionLocationKm);

        // Flashing Alert Circle
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#EF4444';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(disX, mainLineY, 20 + Math.sin(Date.now() / 150) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Disruption Badge
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(`⚡ DISRUPTION: ${activeDisruption.toUpperCase()}`, disX, mainLineY - 40);
        ctx.textAlign = 'left';
      }

      // 5. DRAW ECO-BANDING TRAJECTORY ADVISORIES (IF TOGGLED)
      if (showEcoBanding) {
        trains.forEach((train) => {
          if (train.ecoSpeedAdvisory && train.status === 'moving') {
            const trainX = kmToX(train.positionKm);
            const advisoryX = kmToX(Math.min(100, train.positionKm + train.nextSignalDistanceKm));

            ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(trainX + 25, mainLineY);
            ctx.lineTo(advisoryX, mainLineY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Green Band Badge
            ctx.fillStyle = '#065F46';
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(trainX + 30, mainLineY - 32, 110, 18, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#34D399';
            ctx.font = 'bold 9px system-ui';
            ctx.fillText(`🍃 COAST: ${train.ecoSpeedAdvisory} km/h`, trainX + 35, mainLineY - 20);
          }
        });
      }

      // 6. DRAW TRAINS
      trains.forEach((train) => {
        const isSelected = selectedTrainId === train.id;
        const trainX = kmToX(train.positionKm);
        const trainY = train.currentTrack === 'loop_a' ? loopLineY : mainLineY;

        const typeColorMap = {
          high_speed: '#06B6D4',
          express: '#F59E0B',
          freight: '#8B5CF6',
          kisan_rail: '#10B981',
          rescue: '#EF4444',
        };
        const color = typeColorMap[train.type];

        // Train Body
        const trainW = train.type === 'freight' ? 65 : 48;
        const trainH = 16;
        const trainRectX = trainX - trainW / 2;
        const trainRectY = trainY - trainH / 2;

        // Glow selection highlight
        if (isSelected) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#FFFFFF';
          ctx.shadowBlur = 15;
          ctx.strokeRect(trainRectX - 4, trainRectY - 4, trainW + 8, trainH + 8);
          ctx.shadowBlur = 0;
        }

        // Engine Body Fill
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(trainRectX, trainRectY, trainW, trainH, 4);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Front Headlight Beam (facing right)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.moveTo(trainRectX + trainW, trainRectY + 2);
        ctx.lineTo(trainRectX + trainW + 35, trainRectY - 8);
        ctx.lineTo(trainRectX + trainW + 35, trainRectY + trainH + 8);
        ctx.lineTo(trainRectX + trainW, trainRectY + trainH - 2);
        ctx.closePath();
        ctx.fill();

        // Train ID & Speed Text Above
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px system-ui';
        ctx.fillText(`${train.id}`, trainRectX, trainY - 14);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '9px monospace';
        ctx.fillText(`${Math.round(train.speed)} km/h`, trainRectX, trainY + 22);

        // Status Badge (if holding in loop or SOS)
        if (train.status === 'holding_loop') {
          ctx.fillStyle = '#F59E0B';
          ctx.font = 'bold 9px system-ui';
          ctx.fillText(`🛑 HOLDING LOOP`, trainRectX, trainY + 33);
        } else if (train.status === 'sos_halted') {
          ctx.fillStyle = '#EF4444';
          ctx.font = 'bold 9px system-ui';
          ctx.fillText(`🚨 SOS STANDBY`, trainRectX, trainY + 33);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [trains, blocks, stations, activeDisruption, disruptionLocationKm, showHeatmap, showEcoBanding, selectedTrainId]);

  // Click & Hover Handler for Trains
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const paddingX = 70;
    const trackWidth = rect.width - paddingX * 2;

    const clickedKm = ((clickX - paddingX) / trackWidth) * 100;

    // Find nearest train within 5km distance
    const matched = trains.find((t) => Math.abs(t.positionKm - clickedKm) < 6);
    if (matched) {
      onSelectTrain(matched);
    }
  };

  return (
    <div className="relative w-full h-[320px] rounded-xl overflow-hidden glass-panel border border-slate-800 p-2">
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="w-full h-full cursor-pointer block"
      />

      {/* Legend Overlay */}
      <div className="absolute bottom-3 left-4 flex items-center gap-4 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
          <span>Vande Bharat</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
          <span>Rajdhani</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
          <span>Kisan Rail</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
          <span>Freight Rake</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>NDRF Rescue</span>
        </div>
      </div>
    </div>
  );
};
