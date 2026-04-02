'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { hexToHSL, hslToHex } from '@/lib/colorUtils';

interface ColorWheelProps {
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  className?: string;
}

/**
 * 色轮组件
 * 支持在色轮上选择两种颜色
 */
export function ColorWheel({
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  className,
}: ColorWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'primary' | 'secondary' | null>(null);

  // 计算颜色选择器的位置
  const getPositionFromColor = useCallback((color: string) => {
    const hsl = hexToHSL(color);
    const angle = (hsl.h - 90) * (Math.PI / 180); // 从12点钟方向开始
    const radius = (hsl.s / 100) * 0.85; // 使用饱和度作为半径比例
    const x = 50 + radius * 50 * Math.cos(angle);
    const y = 50 + radius * 50 * Math.sin(angle);
    return { x, y };
  }, []);

  // 从位置计算颜色
  const getColorFromPosition = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return null;
    
    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    
    // 计算角度(0-360,从12点钟方向开始)
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;
    
    // 计算半径比例(0-1)
    const maxRadius = rect.width / 2;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = Math.min(1, distance / maxRadius);
    
    // 根据半径计算饱和度(中心低,边缘高)
    const saturation = Math.round(radius * 100);
    
    // 固定亮度为50%
    const lightness = 50;
    
    return hslToHex({ h: Math.round(angle), s: saturation, l: lightness });
  }, []);

  // 处理鼠标/触摸事件
  const handleStart = useCallback((type: 'primary' | 'secondary', e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setDragging(type);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!dragging) return;
    
    const color = getColorFromPosition(clientX, clientY);
    if (color) {
      if (dragging === 'primary') {
        onPrimaryChange(color);
      } else {
        onSecondaryChange(color);
      }
    }
  }, [dragging, getColorFromPosition, onPrimaryChange, onSecondaryChange]);

  const handleEnd = useCallback(() => {
    setDragging(null);
  }, []);

  // 添加全局鼠标/触摸事件监听
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleMouseUp = () => handleEnd();
    const handleTouchEnd = () => handleEnd();

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [dragging, handleMove, handleEnd]);

  const primaryPos = getPositionFromColor(primaryColor);
  const secondaryPos = getPositionFromColor(secondaryColor);

  return (
    <div className={cn('relative', className)}>
      {/* 色轮 */}
      <div
        ref={wheelRef}
        className="relative w-full aspect-square rounded-full cursor-crosshair"
        style={{
          background: `
            radial-gradient(circle, white 0%, transparent 15%),
            conic-gradient(
              from 90deg,
              hsl(0, 100%, 50%),
              hsl(30, 100%, 50%),
              hsl(60, 100%, 50%),
              hsl(90, 100%, 50%),
              hsl(120, 100%, 50%),
              hsl(150, 100%, 50%),
              hsl(180, 100%, 50%),
              hsl(210, 100%, 50%),
              hsl(240, 100%, 50%),
              hsl(270, 100%, 50%),
              hsl(300, 100%, 50%),
              hsl(330, 100%, 50%),
              hsl(360, 100%, 50%)
            )
          `,
          boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1), 0 4px 20px rgba(0,0,0,0.15)',
        }}
        onClick={(e) => {
          const color = getColorFromPosition(e.clientX, e.clientY);
          if (color) {
            // 点击时,根据距离选择更新哪个颜色
            const rect = wheelRef.current?.getBoundingClientRect();
            if (rect) {
              const primaryDist = Math.hypot(
                e.clientX - (rect.left + primaryPos.x * rect.width / 100),
                e.clientY - (rect.top + primaryPos.y * rect.height / 100)
              );
              const secondaryDist = Math.hypot(
                e.clientX - (rect.left + secondaryPos.x * rect.width / 100),
                e.clientY - (rect.top + secondaryPos.y * rect.height / 100)
              );
              
              if (primaryDist < secondaryDist) {
                onPrimaryChange(color);
              } else {
                onSecondaryChange(color);
              }
            }
          }
        }}
      >
        {/* 主色选择器 */}
        <div
          className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110 z-10"
          style={{
            left: `${primaryPos.x}%`,
            top: `${primaryPos.y}%`,
            backgroundColor: primaryColor,
            boxShadow: `0 2px 8px rgba(0,0,0,0.3), 0 0 0 2px ${primaryColor}`,
          }}
          onMouseDown={(e) => handleStart('primary', e)}
          onTouchStart={(e) => handleStart('primary', e)}
        >
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-foreground bg-background/90 px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm">
            主色
          </span>
        </div>

        {/* 次色选择器 */}
        <div
          className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110 z-10"
          style={{
            left: `${secondaryPos.x}%`,
            top: `${secondaryPos.y}%`,
            backgroundColor: secondaryColor,
            boxShadow: `0 2px 8px rgba(0,0,0,0.3), 0 0 0 2px ${secondaryColor}`,
          }}
          onMouseDown={(e) => handleStart('secondary', e)}
          onTouchStart={(e) => handleStart('secondary', e)}
        >
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-foreground bg-background/90 px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm">
            次色
          </span>
        </div>
      </div>

      {/* 颜色信息 */}
      <div className="flex justify-between mt-4 px-2">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg border-2 border-border shadow-sm"
            style={{ backgroundColor: primaryColor }}
          />
          <div className="text-sm">
            <div className="font-medium text-foreground">主色</div>
            <div className="font-mono text-xs text-muted-foreground">{primaryColor.toUpperCase()}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-right">
            <div className="font-medium text-foreground">次色</div>
            <div className="font-mono text-xs text-muted-foreground">{secondaryColor.toUpperCase()}</div>
          </div>
          <div
            className="w-8 h-8 rounded-lg border-2 border-border shadow-sm"
            style={{ backgroundColor: secondaryColor }}
          />
        </div>
      </div>
    </div>
  );
}
