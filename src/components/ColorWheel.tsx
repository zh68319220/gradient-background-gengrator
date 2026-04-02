'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { hexToHsl, hslToHex, getAllColorRecommendations, ColorRecommendation } from '@/lib/utils';
import { MousePointer2, RefreshCw, Sparkles, Palette } from 'lucide-react';

interface ColorWheelProps {
  primaryColor: string;
  secondaryColor: string;
  onChange: (primary: string, secondary: string) => void;
  mode: 'free' | 'recommended';
}

export function ColorWheel({ primaryColor, secondaryColor, onChange, mode }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = useState<'primary' | 'secondary' | null>(null);
  const [recommendations, setRecommendations] = useState<ColorRecommendation[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState(0);

  const wheelSize = 280;
  const centerX = wheelSize / 2;
  const centerY = wheelSize / 2;
  const radius = wheelSize / 2 - 20;

  useEffect(() => {
    if (mode === 'recommended') {
      setRecommendations(getAllColorRecommendations(primaryColor));
    }
  }, [primaryColor, mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawColorWheel(ctx);
    drawMarkers(ctx);
  }, [primaryColor, secondaryColor]);

  const drawColorWheel = (ctx: CanvasRenderingContext2D) => {
    for (let y = 0; y < wheelSize; y++) {
      for (let x = 0; x < wheelSize; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          const angle = Math.atan2(dy, dx);
          const hue = ((angle * 180 / Math.PI) + 360) % 360;
          const saturation = (distance / radius) * 100;
          const lightness = 50;

          ctx.fillStyle = hslToHex(hue, saturation, lightness);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawMarkers = (ctx: CanvasRenderingContext2D) => {
    drawMarker(ctx, primaryColor, '#1a1a2e', '主色');
    drawMarker(ctx, secondaryColor, '#e94560', '辅色');
  };

  const drawMarker = (ctx: CanvasRenderingContext2D, color: string, borderColor: string, label: string) => {
    const hsl = hexToHsl(color);
    const angle = (hsl.h * Math.PI) / 180;
    const distance = (hsl.s / 100) * radius;

    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;

    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
  };

  const getColorAtPosition = (x: number, y: number): string => {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const clampedDistance = Math.min(distance, radius);
    const angle = Math.atan2(dy, dx);
    const hue = ((angle * 180 / Math.PI) + 360) % 360;
    const saturation = (clampedDistance / radius) * 100;
    const lightness = 50;

    return hslToHex(hue, saturation, lightness);
  };

  const getPositionFromEvent = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (mode === 'recommended') return;
    const pos = getPositionFromEvent(e);
    setDragging(getClosestMarker(pos));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (mode === 'recommended') return;
    e.preventDefault();
    const pos = getPositionFromEvent(e);
    setDragging(getClosestMarker(pos));
  };

  const getClosestMarker = (pos: { x: number; y: number }) => {
    const primaryHsl = hexToHsl(primaryColor);
    const secondaryHsl = hexToHsl(secondaryColor);

    const primaryDist = getDistanceFromColor(pos, primaryHsl);
    const secondaryDist = getDistanceFromColor(pos, secondaryHsl);

    return primaryDist < secondaryDist ? 'primary' : 'secondary';
  };

  const getDistanceFromColor = (pos: { x: number; y: number }, hsl: { h: number; s: number; l: number }) => {
    const angle = (hsl.h * Math.PI) / 180;
    const distance = (hsl.s / 100) * radius;
    const markerX = centerX + Math.cos(angle) * distance;
    const markerY = centerY + Math.sin(angle) * distance;

    return Math.sqrt(Math.pow(pos.x - markerX, 2) + Math.pow(pos.y - markerY, 2));
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging || mode === 'recommended') return;

    const pos = getPositionFromEvent(e);
    const newColor = getColorAtPosition(pos.x, pos.y);

    if (dragging === 'primary') {
      onChange(newColor, secondaryColor);
    } else {
      onChange(primaryColor, newColor);
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const handleRecommendationClick = (index: number) => {
    setSelectedRecommendation(index);
    const rec = recommendations[index];
    onChange(rec.primary, rec.secondary);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={wheelSize}
            height={wheelSize}
            className={`rounded-full shadow-lg cursor-${mode === 'free' ? 'crosshair' : 'default'} transition-all`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleMove}
            onTouchEnd={handleMouseUp}
          />
          {mode === 'free' && (
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-muted-foreground flex items-center gap-1">
              <MousePointer2 className="w-3 h-3" />
              拖动选择颜色
            </div>
          )}
        </div>

        <div className="flex gap-4 mt-8">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl border-2 border-gray-800 shadow-md"
              style={{ backgroundColor: primaryColor }}
            />
            <div className="text-sm">
              <div className="font-medium">主色</div>
              <div className="font-mono text-muted-foreground">{primaryColor.toUpperCase()}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl border-2 border-red-500 shadow-md"
              style={{ backgroundColor: secondaryColor }}
            />
            <div className="text-sm">
              <div className="font-medium">辅色</div>
              <div className="font-mono text-muted-foreground">{secondaryColor.toUpperCase()}</div>
            </div>
          </div>
        </div>
      </div>

      {mode === 'recommended' && recommendations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Sparkles className="w-4 h-4" />
            <span>色彩推荐组合</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {recommendations.map((rec, index) => (
              <button
                key={index}
                onClick={() => handleRecommendationClick(index)}
                className={`relative overflow-hidden rounded-xl border-2 p-3 transition-all hover:scale-105 ${
                  selectedRecommendation === index
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="flex h-16 rounded-lg overflow-hidden">
                  <div className="flex-1" style={{ backgroundColor: rec.primary }} />
                  <div className="flex-1" style={{ backgroundColor: rec.secondary }} />
                </div>
                <div className="mt-2 text-xs font-medium text-center text-muted-foreground">
                  {rec.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className="h-16 rounded-xl overflow-hidden border border-border"
        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
      />
    </div>
  );
}
