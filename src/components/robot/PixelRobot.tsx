'use client';

import React, { useEffect, useState } from 'react';
import { RobotMood } from '@/types';

interface PixelRobotProps {
  mood: RobotMood;
  className?: string;
}

const MOOD_META: Record<
  RobotMood,
  { labelTr: string; accent: string; badgeClass: string }
> = {
  normal: {
    labelTr: 'NORMAL',
    accent: '#E11D48',
    badgeClass: 'border-zinc-700 bg-zinc-900/90 text-zinc-300',
  },
  listening: {
    labelTr: 'DİNLİYOR',
    accent: '#38BDF8',
    badgeClass: 'border-sky-500/50 bg-sky-950/60 text-sky-300',
  },
  thinking: {
    labelTr: 'DÜŞÜNÜYOR',
    accent: '#F59E0B',
    badgeClass: 'border-amber-500/50 bg-amber-950/60 text-amber-300',
  },
  speaking: {
    labelTr: 'KONUŞUYOR',
    accent: '#FB7185',
    badgeClass: 'border-rose-500/50 bg-rose-950/60 text-rose-200',
  },
  angry: {
    labelTr: 'SİNİRLİ',
    accent: '#EF4444',
    badgeClass: 'border-red-500/70 bg-red-950/70 text-red-300',
  },
  furious: {
    labelTr: 'AŞIRI ÖFKELİ',
    accent: '#FF2A4B',
    badgeClass: 'border-rose-500 bg-rose-600/30 text-rose-100 shadow-[0_0_16px_rgba(255,42,75,0.5)]',
  },
};

export function PixelRobot({ mood, className = '' }: PixelRobotProps) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const intervalMs = mood === 'furious' ? 120 : mood === 'speaking' ? 140 : 280;
    const timer = setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [mood]);

  const meta = MOOD_META[mood];
  const isBlinking = mood === 'normal' && frame === 3;
  const showFlames = mood === 'furious' || (mood === 'angry' && frame % 2 === 0);
  const containerShake =
    mood === 'furious'
      ? 'animate-shake-furious'
      : mood === 'angry'
      ? 'animate-shake-mild'
      : 'animate-robot-float';

  const eyeColor =
    mood === 'listening'
      ? '#38BDF8'
      : mood === 'thinking'
      ? '#FBBF24'
      : mood === 'furious'
      ? '#FF2A4B'
      : '#E11D48';

  const eyeCoreColor =
    mood === 'listening'
      ? '#E0F2FE'
      : mood === 'thinking'
      ? '#FEF3C7'
      : '#FFE4E6';

  return (
    <div
      data-testid="pixel-robot"
      data-mood={mood}
      aria-label={`Robot durumu: ${meta.labelTr}`}
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
    >
      {/* Ambient radial aura */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-3xl transition-all duration-300"
        style={{
          background:
            mood === 'furious'
              ? 'radial-gradient(circle, rgba(255,42,75,0.42) 0%, rgba(15,16,20,0) 70%)'
              : mood === 'angry'
              ? 'radial-gradient(circle, rgba(225,29,72,0.28) 0%, rgba(15,16,20,0) 70%)'
              : mood === 'listening'
              ? 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(15,16,20,0) 70%)'
              : 'radial-gradient(circle, rgba(225,29,72,0.16) 0%, rgba(15,16,20,0) 70%)',
        }}
      />

      {/* Pixel Robot SVG (32x32 crisp pixel grid) */}
      <div className={`relative z-10 transition-transform ${containerShake}`}>
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          className="h-44 w-44 sm:h-52 sm:w-52 drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
          role="img"
          aria-hidden="true"
        >
          {/* Furious / Angry Pixel Flames */}
          {showFlames && (
            <g data-testid="robot-flames" className="animate-flame-flicker origin-bottom">
              {/* Left Flame */}
              <rect x="4" y={frame % 2 === 0 ? 3 : 4} width="2" height="3" fill="#F97316" />
              <rect x="5" y={frame % 2 === 0 ? 1 : 2} width="2" height="3" fill="#FF2A4B" />
              <rect x="3" y="5" width="2" height="2" fill="#FACC15" />
              {/* Right Flame */}
              <rect x="26" y={frame % 2 === 0 ? 3 : 4} width="2" height="3" fill="#F97316" />
              <rect x="25" y={frame % 2 === 0 ? 1 : 2} width="2" height="3" fill="#FF2A4B" />
              <rect x="27" y="5" width="2" height="2" fill="#FACC15" />
              {/* Crown Flames when furious */}
              {mood === 'furious' && (
                <>
                  <rect x="11" y={frame % 2 === 0 ? 0 : 1} width="2" height="3" fill="#FF2A4B" />
                  <rect x="12" y="2" width="2" height="2" fill="#FACC15" />
                  <rect x="19" y={frame % 2 === 0 ? 0 : 1} width="2" height="3" fill="#FF2A4B" />
                  <rect x="18" y="2" width="2" height="2" fill="#FACC15" />
                </>
              )}
            </g>
          )}

          {/* Antenna */}
          <rect x="15" y="2" width="2" height="3" fill="#52525B" />
          <rect
            x="14"
            y="1"
            width="4"
            height="2"
            fill={
              mood === 'listening'
                ? '#38BDF8'
                : mood === 'thinking' && frame % 2 === 0
                ? '#FBBF24'
                : '#E11D48'
            }
          />

          {/* Listening Radar Waves */}
          {mood === 'listening' && (
            <g data-testid="robot-radar">
              <rect
                x="1"
                y={12 - (frame % 2)}
                width="1"
                height={6 + (frame % 2) * 2}
                fill="#38BDF8"
                opacity={frame % 2 === 0 ? 0.9 : 0.45}
              />
              <rect
                x="30"
                y={12 - (frame % 2)}
                width="1"
                height={6 + (frame % 2) * 2}
                fill="#38BDF8"
                opacity={frame % 2 === 0 ? 0.9 : 0.45}
              />
            </g>
          )}

          {/* Ear Pods / Side Thrusters */}
          <rect x="3" y="11" width="2" height="8" fill="#27272A" />
          <rect x="3" y="13" width="1" height="4" fill={meta.accent} />
          <rect x="27" y="11" width="2" height="8" fill="#27272A" />
          <rect x="28" y="13" width="1" height="4" fill={meta.accent} />

          {/* Outer Helmet / Chassis */}
          <rect x="6" y="5" width="20" height="19" fill="#181A20" />
          <rect x="5" y="7" width="22" height="15" fill="#181A20" />
          {/* Metallic Top & Side Highlights */}
          <rect x="7" y="5" width="18" height="1" fill="#3F3F46" />
          <rect x="6" y="6" width="1" height="16" fill="#27272A" />
          <rect x="25" y="6" width="1" height="16" fill="#27272A" />
          {/* Crimson Corner Bolts */}
          <rect x="7" y="7" width="1" height="1" fill="#E11D48" />
          <rect x="24" y="7" width="1" height="1" fill="#E11D48" />
          <rect x="7" y="21" width="1" height="1" fill="#E11D48" />
          <rect x="24" y="21" width="1" height="1" fill="#E11D48" />

          {/* CRT Visor / Face Screen */}
          <rect x="8" y="8" width="16" height="13" fill="#070709" />
          <rect x="9" y="9" width="14" height="11" fill="#0B0C10" />

          {/* EYES */}
          <g data-testid="robot-eyes">
            {isBlinking ? (
              <>
                <rect x="10" y="12" width="4" height="1" fill={eyeColor} />
                <rect x="18" y="12" width="4" height="1" fill={eyeColor} />
              </>
            ) : mood === 'thinking' ? (
              <>
                {/* Processing / scanning pixel eyes */}
                <rect x="10" y="11" width="4" height="3" fill="#27272A" />
                <rect x="18" y="11" width="4" height="3" fill="#27272A" />
                <rect x={10 + (frame % 3)} y="12" width="2" height="1" fill="#FBBF24" />
                <rect x={18 + (frame % 3)} y="12" width="2" height="1" fill="#FBBF24" />
              </>
            ) : mood === 'angry' || mood === 'furious' ? (
              <>
                {/* Furrowed V-brow */}
                <rect x="10" y="10" width="2" height="1" fill="#FF2A4B" />
                <rect x="12" y="11" width="2" height="1" fill="#FF2A4B" />
                <rect x="20" y="10" width="2" height="1" fill="#FF2A4B" />
                <rect x="18" y="11" width="2" height="1" fill="#FF2A4B" />
                {/* Glowing intense eyes */}
                <rect x="10" y="12" width="4" height="3" fill={eyeColor} />
                <rect x="18" y="12" width="4" height="3" fill={eyeColor} />
                <rect
                  x={mood === 'furious' && frame % 2 === 0 ? 12 : 11}
                  y="13"
                  width="2"
                  height="1"
                  fill="#FFF1F2"
                />
                <rect
                  x={mood === 'furious' && frame % 2 === 0 ? 20 : 19}
                  y="13"
                  width="2"
                  height="1"
                  fill="#FFF1F2"
                />
              </>
            ) : (
              <>
                {/* Normal / Listening / Speaking pixel eyes */}
                <rect x="10" y="11" width="4" height="3" fill={eyeColor} />
                <rect x="18" y="11" width="4" height="3" fill={eyeColor} />
                <rect x="11" y="12" width="2" height="1" fill={eyeCoreColor} />
                <rect x="19" y="12" width="2" height="1" fill={eyeCoreColor} />
              </>
            )}
          </g>

          {/* MOUTH */}
          <g data-testid="robot-mouth">
            {mood === 'normal' && (
              <rect x="12" y="17" width="8" height="1" fill="#E11D48" />
            )}

            {mood === 'listening' && (
              <>
                <rect x="13" y="16" width="6" height="3" fill="#0F172A" />
                <rect x="14" y="17" width="4" height="1" fill="#38BDF8" />
              </>
            )}

            {mood === 'thinking' && (
              <>
                <rect
                  x="11"
                  y="17"
                  width="2"
                  height="1"
                  fill={frame === 0 ? '#FBBF24' : '#52525B'}
                />
                <rect
                  x="15"
                  y="17"
                  width="2"
                  height="1"
                  fill={frame === 1 ? '#FBBF24' : '#52525B'}
                />
                <rect
                  x="19"
                  y="17"
                  width="2"
                  height="1"
                  fill={frame === 2 ? '#FBBF24' : '#52525B'}
                />
              </>
            )}

            {mood === 'speaking' && (
              <>
                {frame % 2 === 0 ? (
                  <>
                    <rect x="11" y="16" width="10" height="3" fill="#9F1239" />
                    <rect x="12" y="17" width="8" height="1" fill="#FFE4E6" />
                  </>
                ) : (
                  <rect x="12" y="17" width="8" height="1" fill="#FB7185" />
                )}
              </>
            )}

            {mood === 'angry' && (
              <>
                {/* Jagged clenched teeth */}
                <rect x="11" y="16" width="10" height="3" fill="#450A0A" />
                <rect x="11" y="16" width="2" height="1" fill="#FECDD3" />
                <rect x="15" y="16" width="2" height="1" fill="#FECDD3" />
                <rect x="19" y="16" width="2" height="1" fill="#FECDD3" />
                <rect x="13" y="18" width="2" height="1" fill="#FECDD3" />
                <rect x="17" y="18" width="2" height="1" fill="#FECDD3" />
              </>
            )}

            {mood === 'furious' && (
              <>
                {/* Roaring open pixel jaw */}
                <rect x="10" y="16" width="12" height="4" fill="#FF2A4B" />
                <rect x="11" y="17" width="10" height="2" fill="#180408" />
                <rect x="11" y="16" width="2" height="1" fill="#FFFFFF" />
                <rect x="19" y="16" width="2" height="1" fill="#FFFFFF" />
                <rect x="14" y="19" width="4" height="1" fill="#FFFFFF" />
              </>
            )}
          </g>

          {/* Neck & Shoulders */}
          <rect x="13" y="24" width="6" height="2" fill="#27272A" />
          <rect x="7" y="26" width="18" height="5" fill="#181A20" />
          <rect x="8" y="26" width="16" height="1" fill="#3F3F46" />
          {/* Chest Core Reactor */}
          <rect x="13" y="27" width="6" height="3" fill="#070709" />
          <rect
            x="14"
            y="28"
            width="4"
            height="1"
            fill={frame % 2 === 0 ? meta.accent : '#9F1239'}
          />
        </svg>
      </div>

      {/* Status Pill */}
      <div
        className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-mono font-semibold tracking-widest uppercase transition-colors ${meta.badgeClass}`}
      >
        <span
          className="h-2 w-2 rounded-full animate-pulse"
          style={{ backgroundColor: meta.accent }}
        />
        <span>{meta.labelTr}</span>
      </div>
    </div>
  );
}
