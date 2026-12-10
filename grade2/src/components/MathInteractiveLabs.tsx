import React, { useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { MathLesson } from '../types';
import { playFeedbackSound, speakText } from '../lib/audio';

interface LabProps {
  type: MathLesson['interactiveLab'];
}

export function MathInteractiveLab({ type }: LabProps) {
  const [numVal, setNumVal] = useState(48);
  const [tenA, setTenA] = useState(8);
  const [tenB, setTenB] = useState(5);
  const [scaleWeights, setScaleWeights] = useState(3);
  const [jugLitres, setJugLitres] = useState(4);
  const [regA, setRegA] = useState(36);
  const [regB, setRegB] = useState(27);
  const [segCm, setSegCm] = useState(6);
  const [clockHour, setClockHour] = useState(8);
  const [clockMin, setClockMin] = useState(30);

  if (type === 'number-line') {
    const tens = Math.floor(numVal / 10);
    const ones = numVal % 10;
    return (
      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-slate-900">Phòng thực hành Tia số &amp; Cấu tạo số</h4>
            <p className="text-xs italic text-sky-800">Interactive Number Line &amp; Place Value Lab</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(`${numVal}. ${tens} tens and ${ones} ones.`, 'en-US')}
            className="px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Listen</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <label htmlFor="numline-slider" className="text-sm font-semibold text-slate-700 whitespace-nowrap">
            Chọn số / Number: <span className="font-mono text-sky-700 text-lg">{numVal}</span>
          </label>
          <input
            id="numline-slider"
            type="range"
            min={10}
            max={98}
            value={numVal}
            onChange={(e) => setNumVal(Number(e.target.value))}
            className="flex-1 accent-sky-600 cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <span className="block text-xs text-slate-500">Số liền trước · Before</span>
            <span className="font-mono text-2xl font-bold text-slate-700 tabular-nums">{numVal - 1}</span>
          </div>
          <div className="bg-sky-600 text-white rounded-xl p-3">
            <span className="block text-xs text-sky-100">Số đang chọn · Selected</span>
            <span className="font-mono text-2xl font-bold tabular-nums">{numVal}</span>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <span className="block text-xs text-slate-500">Số liền sau · After</span>
            <span className="font-mono text-2xl font-bold text-slate-700 tabular-nums">{numVal + 1}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3 text-sm text-slate-800 flex flex-wrap justify-between gap-2">
          <span>
            Phân tích: <strong className="font-mono text-sky-800">{numVal} = {tens * 10} + {ones}</strong> ({tens} chục và {ones} đơn vị)
          </span>
          <span className="italic text-sky-800">
            {tens} tens and {ones} ones
          </span>
        </div>
      </div>
    );
  }

  if (type === 'ten-frame') {
    const sum = tenA + tenB;
    const needToTen = 10 - tenA;
    const rest = Math.max(0, tenB - needToTen);
    return (
      <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-slate-900">Bảng tách gộp qua 10 (Phạm vi 20)</h4>
            <p className="text-xs italic text-amber-900">Interactive Make-Ten Visual Board</p>
          </div>
          <span className="font-mono font-bold text-lg text-amber-900 tabular-nums">
            {tenA} + {tenB} = {sum}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium text-slate-700 flex flex-col gap-1">
            <span>Số thứ nhất / First number: <strong className="font-mono">{tenA}</strong></span>
            <input type="range" min={6} max={9} value={tenA} onChange={(e) => setTenA(Number(e.target.value))} className="accent-amber-600" />
          </label>
          <label className="text-sm font-medium text-slate-700 flex flex-col gap-1">
            <span>Số thứ hai / Second number: <strong className="font-mono">{tenB}</strong></span>
            <input type="range" min={2} max={9} value={tenB} onChange={(e) => setTenB(Number(e.target.value))} className="accent-sky-600" />
          </label>
        </div>

        <div className="grid grid-cols-10 gap-1.5 bg-white p-3 rounded-xl border border-amber-200">
          {Array.from({ length: 20 }, (_, i) => {
            const isFirst = i < tenA;
            const isSecond = i >= tenA && i < sum;
            return (
              <div
                key={i}
                className={`aspect-square rounded-lg border flex items-center justify-center ${
                  isFirst
                    ? 'bg-amber-400 border-amber-500'
                    : isSecond
                    ? 'bg-sky-500 border-sky-600'
                    : 'bg-slate-50 border-slate-200'
                }`}
              />
            );
          })}
        </div>

        <p className="text-sm text-slate-800 bg-white rounded-xl border border-slate-200 p-3">
          Cách gộp 10: <strong>{tenA} + {needToTen} = 10</strong>, rồi <strong>10 + {rest} = {sum}</strong>.
          <span className="block text-xs italic text-sky-800 mt-0.5">
            Make 10 first: {tenA} + {needToTen} = 10, then 10 + {rest} = {sum}.
          </span>
        </p>
      </div>
    );
  }

  if (type === 'balance-scale') {
    const target = 5;
    const isBalanced = scaleWeights === target;
    const tilt = scaleWeights < target ? -8 : scaleWeights > target ? 8 : 0;
    return (
      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-slate-900">Thực hành Cân thăng bằng (kg)</h4>
            <p className="text-xs italic text-emerald-900">Interactive Kilogram Balance Scale</p>
          </div>
          <span className="text-sm font-semibold text-emerald-900">
            {isBalanced ? 'Cân đã thăng bằng! (5 kg) · Balanced!' : scaleWeights < target ? 'Bên phải nhẹ hơn · Lighter' : 'Bên phải nặng hơn · Heavier'}
          </span>
        </div>

        <svg viewBox="0 0 300 120" className="w-full max-w-sm mx-auto h-32">
          <rect x="125" y="102" width="50" height="12" rx="4" fill="#64748B" />
          <rect x="145" y="42" width="10" height="62" fill="#475569" />
          <g transform={`rotate(${tilt} 150 44)`}>
            <line x1="45" y1="44" x2="255" y2="44" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
            <circle cx="65" cy="70" r="18" fill="#FB923C" stroke="#EA580C" strokeWidth="2" />
            <text x="65" y="74" textAnchor="middle" className="fill-white text-[11px] font-bold">5 kg</text>
            <rect x="215" y="54" width="42" height="28" rx="6" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
            <text x="236" y="72" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">{scaleWeights} kg</text>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {[1, 2, 5].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setScaleWeights((prev) => Math.min(10, prev + w));
                playFeedbackSound('click');
              }}
              className="px-4 py-2 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-950 text-sm font-semibold cursor-pointer"
            >
              + {w} kg
            </button>
          ))}
          <button
            type="button"
            onClick={() => setScaleWeights(0)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại / Reset</span>
          </button>
        </div>
      </div>
    );
  }

  if (type === 'litre-jug') {
    const capacity = 10;
    const pct = Math.round((jugLitres / capacity) * 100);
    return (
      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-900">Bình đong nước (Lít)</h4>
            <p className="text-xs italic text-sky-800">Interactive Litre Capacity Lab</p>
          </div>
          <span className="font-mono font-bold text-sky-800 text-lg tabular-nums">
            {jugLitres} l / {capacity} l ({jugLitres === 0 ? 'Empty / Rỗng' : jugLitres === capacity ? 'Full / Đầy' : `${pct}%`})
          </span>
        </div>

        <div className="flex items-center justify-center gap-6">
          <div className="w-28 h-36 rounded-b-2xl border-4 border-sky-600 bg-white relative overflow-hidden">
            <div
              className="absolute bottom-0 inset-x-0 bg-sky-300/80 transition-all duration-300"
              style={{ height: `${pct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-mono font-bold text-sky-950 text-lg">
              {jugLitres} l
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setJugLitres((v) => Math.min(capacity, v + 1));
                playFeedbackSound('click');
              }}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
            >
              Rót thêm 1 l / Pour +1 l
            </button>
            <button
              type="button"
              onClick={() => {
                setJugLitres((v) => Math.max(0, v - 1));
                playFeedbackSound('click');
              }}
              className="px-4 py-2 rounded-xl bg-white border border-sky-300 hover:bg-sky-100 text-sky-900 text-sm font-semibold cursor-pointer"
            >
              Rót bớt 1 l / Pour −1 l
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'regrouping-board') {
    const sum = regA + regB;
    const onesSum = (regA % 10) + (regB % 10);
    const carry = onesSum >= 10 ? 1 : 0;
    return (
      <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-5 space-y-4">
        <div>
          <h4 className="font-bold text-slate-900">Bảng Đặt tính &amp; Nhớ 1 chục</h4>
          <p className="text-xs italic text-orange-900">Interactive Column Addition with Regrouping</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Số hạng 1: <strong className="font-mono">{regA}</strong>
              <input type="range" min={15} max={59} value={regA} onChange={(e) => setRegA(Number(e.target.value))} className="w-full accent-orange-600" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Số hạng 2: <strong className="font-mono">{regB}</strong>
              <input type="range" min={5} max={39} value={regB} onChange={(e) => setRegB(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-4 font-mono text-center">
            <div className="text-xs text-slate-500 mb-1">Chục · Đơn vị</div>
            {carry === 1 && <div className="text-xs font-bold text-orange-600">Nhớ +1 chục (Carry 1)</div>}
            <div className="text-2xl font-bold text-slate-900 tracking-widest">{regA}</div>
            <div className="text-2xl font-bold text-slate-900 tracking-widest border-b-2 border-slate-800 pb-1">
              + {regB}
            </div>
            <div className="text-3xl font-extrabold text-sky-700 pt-1 tracking-widest">{sum}</div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'shape-builder') {
    return (
      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-900">Thước vẽ đoạn thẳng (cm)</h4>
            <p className="text-xs italic text-sky-800">Interactive Ruler &amp; Line Segment Drawer</p>
          </div>
          <span className="font-mono font-bold text-sky-800 text-lg">AB = {segCm} cm</span>
        </div>
        <input
          type="range"
          min={2}
          max={10}
          value={segCm}
          onChange={(e) => setSegCm(Number(e.target.value))}
          className="w-full accent-sky-600"
        />
        <svg viewBox="0 0 340 84" className="w-full max-w-lg mx-auto h-20 bg-white rounded-xl border border-sky-200 p-2">
          <line x1="20" y1="22" x2={20 + segCm * 30} y2="22" stroke="#EA580C" strokeWidth="4" />
          <circle cx="20" cy="22" r="4.5" fill="#0F172A" />
          <circle cx={20 + segCm * 30} cy="22" r="4.5" fill="#0F172A" />
          <text x="16" y="13" className="fill-slate-800 font-bold text-[11px]">A</text>
          <text x={16 + segCm * 30} y="13" className="fill-slate-800 font-bold text-[11px]">B</text>
          {/* Ruler */}
          <rect x="20" y="38" width="300" height="32" rx="4" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" />
          {Array.from({ length: 11 }, (_, cm) => (
            <g key={cm}>
              <line x1={20 + cm * 30} y1="38" x2={20 + cm * 30} y2="50" stroke="#713F12" strokeWidth="1.5" />
              <text x={20 + cm * 30} y="64" textAnchor="middle" className="fill-amber-950 font-mono text-[10px]">
                {cm}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // clock-calendar
  const minuteAngle = clockMin * 6;
  const hourAngle = (clockHour % 12) * 30 + clockMin * 0.5;
  const formattedTime = `${clockHour}:${clockMin === 0 ? '00' : clockMin}`;
  return (
    <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-slate-900">Đồng hồ tương tác</h4>
          <p className="text-xs italic text-amber-900">Interactive Classroom Clock</p>
        </div>
        <button
          type="button"
          onClick={() => speakText(`It is ${clockHour} ${clockMin === 0 ? "o'clock" : clockMin}.`, 'en-US')}
          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Listen ({formattedTime})</span>
        </button>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
        <svg viewBox="0 0 160 160" className="w-36 h-36 shrink-0">
          <circle cx="80" cy="80" r="74" fill="#FFFFFF" stroke="#0284C7" strokeWidth="5" />
          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
            const rad = (i * 30 - 90) * (Math.PI / 180);
            return (
              <text key={n} x={80 + Math.cos(rad) * 54} y={84 + Math.sin(rad) * 54} textAnchor="middle" className="fill-slate-800 font-bold text-[12px]">
                {n}
              </text>
            );
          })}
          <line x1="80" y1="80" x2={80 + Math.sin((hourAngle * Math.PI) / 180) * 34} y2={80 - Math.cos((hourAngle * Math.PI) / 180) * 34} stroke="#EA580C" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="80" y1="80" x2={80 + Math.sin((minuteAngle * Math.PI) / 180) * 48} y2={80 - Math.cos((minuteAngle * Math.PI) / 180) * 48} stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="80" cy="80" r="4" fill="#0F172A" />
        </svg>
        <div className="space-y-3 w-full max-w-xs">
          <label className="block text-sm font-medium text-slate-700">
            Giờ / Hour: <strong className="font-mono">{clockHour}</strong>
            <input type="range" min={1} max={12} value={clockHour} onChange={(e) => setClockHour(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
          <div className="flex gap-2">
            {[0, 15, 30, 45].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setClockMin(m)}
                className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  clockMin === m ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                :{m === 0 ? '00' : m}
              </button>
            ))}
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {clockHour} giờ {clockMin === 0 ? 'đúng' : `${clockMin} phút`} · <span className="italic text-sky-800">{formattedTime}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
