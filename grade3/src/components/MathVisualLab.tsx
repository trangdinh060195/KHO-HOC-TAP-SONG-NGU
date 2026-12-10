import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { MathVisualModelType } from '../types';
import { speakText } from '../utils/audio';

interface MathVisualLabProps {
  model: MathVisualModelType;
  defaultParam?: number;
}

export const MathVisualLab: React.FC<MathVisualLabProps> = ({ model, defaultParam }) => {
  // 1. Place value state (0 - 999)
  const [pvNumber, setPvNumber] = useState(defaultParam && defaultParam >= 100 ? Math.min(999, defaultParam) : 346);
  // 2. Multiplication / Division grid
  const [mulRows, setMulRows] = useState(defaultParam && defaultParam >= 2 && defaultParam <= 9 ? defaultParam : 6);
  const [mulCols, setMulCols] = useState(4);
  // 3. Geometry interactive
  const [geoTab, setGeoTab] = useState<'circle' | 'midpoint' | 'cube'>('circle');
  const [radiusCm, setRadiusCm] = useState(defaultParam && defaultParam <= 10 ? Math.max(2, defaultParam) : 4);
  const [segLength, setSegLength] = useState(12);
  // 4. Measurement lab
  const [measTab, setMeasTab] = useState<'mm' | 'g' | 'ml' | 'temp'>('mm');
  const [measVal, setMeasVal] = useState(45);
  // 5. Fraction parts
  const [fracDenom, setFracDenom] = useState(defaultParam && defaultParam >= 2 && defaultParam <= 9 ? defaultParam : 4);
  const [fracTotal, setFracTotal] = useState(24);
  // 6. Expression stepper
  const [exprA, setExprA] = useState(25);
  const [exprB, setExprB] = useState(6);
  const [exprC, setExprC] = useState(4);
  const [useParens, setUseParens] = useState(false);

  const hundreds = Math.floor(pvNumber / 100);
  const tens = Math.floor((pvNumber % 100) / 10);
  const ones = pvNumber % 10;

  return (
    <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-amber-50/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-base font-bold text-slate-900">
            Mô hình Toán học trực quan tương tác
          </h4>
          <p className="text-xs italic text-sky-700">
            Interactive Visual Math Lab — drag the sliders to discover the rule!
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            speakText(
              model === 'place-value'
                ? `${pvNumber} equals ${hundreds} hundreds, ${tens} tens, and ${ones} ones.`
                : model === 'multiplication-grid'
                ? `${mulRows} times ${mulCols} equals ${mulRows * mulCols}.`
                : model === 'fraction-parts'
                ? `One over ${fracDenom} of ${fracTotal} is ${Math.floor(fracTotal / fracDenom)}.`
                : 'Explore the math visual model step by step!',
              'en-US'
            )
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Listen EN</span>
        </button>
      </div>

      {/* 1. PLACE VALUE */}
      {model === 'place-value' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-sm font-semibold text-slate-700">
              Chọn số (Choose number): <span className="text-xl font-bold text-sky-700 font-mono-num">{pvNumber}</span>
            </label>
            <input
              type="range"
              min={101}
              max={999}
              value={pvNumber}
              onChange={(e) => setPvNumber(Number(e.target.value))}
              className="flex-1 min-w-[180px] accent-sky-600 cursor-pointer"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white border border-sky-200 p-3.5">
              <div className="text-xs font-semibold text-slate-500">Hàng trăm · Hundreds</div>
              <div className="text-2xl font-bold text-sky-700 font-mono-num mt-0.5">{hundreds} × 100 = {hundreds * 100}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Array.from({ length: hundreds }).map((_, i) => (
                  <div key={i} className="h-7 w-7 rounded-md bg-sky-500/85 border border-sky-700/30 text-[10px] font-bold text-white flex items-center justify-center font-mono-num">
                    100
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-amber-200 p-3.5">
              <div className="text-xs font-semibold text-slate-500">Hàng chục · Tens</div>
              <div className="text-2xl font-bold text-amber-600 font-mono-num mt-0.5">{tens} × 10 = {tens * 10}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {Array.from({ length: tens }).map((_, i) => (
                  <div key={i} className="h-7 w-2.5 rounded-xs bg-amber-400 border border-amber-600/30" />
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-emerald-200 p-3.5">
              <div className="text-xs font-semibold text-slate-500">Hàng đơn vị · Ones</div>
              <div className="text-2xl font-bold text-emerald-600 font-mono-num mt-0.5">{ones}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Array.from({ length: ones }).map((_, i) => (
                  <div key={i} className="h-3.5 w-3.5 rounded-xs bg-emerald-500" />
                ))}
              </div>
            </div>
          </div>
          <p className="text-sm font-medium text-slate-700 font-mono-num">
            {pvNumber} = {hundreds * 100} + {tens * 10} + {ones}
          </p>
        </div>
      )}

      {/* 2. MULTIPLICATION / DIVISION GRID */}
      {model === 'multiplication-grid' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium text-slate-700">
              Số hàng / Bảng nhân (Rows): <b className="font-mono-num text-sky-700">{mulRows}</b>
              <input
                type="range"
                min={2}
                max={9}
                value={mulRows}
                onChange={(e) => setMulRows(Number(e.target.value))}
                className="mt-1 w-full accent-sky-600 cursor-pointer"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Số cột mỗi hàng (Columns): <b className="font-mono-num text-amber-600">{mulCols}</b>
              <input
                type="range"
                min={1}
                max={10}
                value={mulCols}
                onChange={(e) => setMulCols(Number(e.target.value))}
                className="mt-1 w-full accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 overflow-x-auto">
            <div className="inline-flex flex-col gap-1.5">
              {Array.from({ length: mulRows }).map((_, r) => (
                <div key={r} className="flex items-center gap-1.5">
                  <span className="w-5 text-xs font-mono-num text-slate-400">{r + 1}</span>
                  {Array.from({ length: mulCols }).map((__, c) => (
                    <span
                      key={c}
                      className="h-6 w-6 rounded-md bg-sky-500/85 text-[10px] font-bold text-white flex items-center justify-center font-mono-num"
                    >
                      {r * mulCols + c + 1}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-800 font-mono-num">
            <span>Phép nhân: {mulRows} × {mulCols} = <b className="text-sky-700 text-base">{mulRows * mulCols}</b></span>
            <span>·</span>
            <span>Phép chia ngược: {mulRows * mulCols} : {mulRows} = <b className="text-emerald-700 text-base">{mulCols}</b></span>
          </div>
        </div>
      )}

      {/* 3. GEOMETRY CANVAS */}
      {model === 'geometry-canvas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'circle' as const, vi: 'Hình tròn (Bán kính & Đường kính)', en: 'Circle' },
              { id: 'midpoint' as const, vi: 'Trung điểm đoạn thẳng', en: 'Midpoint' },
              { id: 'cube' as const, vi: 'Khối lập phương & Hộp chữ nhật', en: '3D Solids' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGeoTab(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  geoTab === t.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.vi}
              </button>
            ))}
          </div>

          {geoTab === 'circle' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex justify-center">
                <svg viewBox="0 0 220 220" className="h-44 w-44">
                  <circle cx="110" cy="110" r={16 + radiusCm * 9} fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
                  <line x1={110 - (16 + radiusCm * 9)} y1="110" x2={110 + (16 + radiusCm * 9)} y2="110" stroke="#f97316" strokeWidth="2.5" strokeDasharray="5 3" />
                  <line x1="110" y1="110" x2="110" y2={110 - (16 + radiusCm * 9)} stroke="#0369a1" strokeWidth="3" />
                  <circle cx="110" cy="110" r="4" fill="#0f172a" />
                  <text x="115" y="106" fontSize="12" fontWeight="bold" fill="#0f172a">O</text>
                  <text x="115" y={110 - (16 + radiusCm * 9) / 2} fontSize="11" fontWeight="bold" fill="#0369a1">r = {radiusCm} cm</text>
                </svg>
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Bán kính (Radius r): <b className="font-mono-num text-sky-700">{radiusCm} cm</b>
                  <input
                    type="range"
                    min={2}
                    max={9}
                    value={radiusCm}
                    onChange={(e) => setRadiusCm(Number(e.target.value))}
                    className="mt-1 w-full accent-sky-600 cursor-pointer"
                  />
                </label>
                <div className="rounded-xl bg-sky-50 p-3 text-sm space-y-1 font-mono-num">
                  <p>Bán kính (Radius): <b>{radiusCm} cm</b></p>
                  <p>Đường kính (Diameter): <b>{radiusCm} × 2 = {radiusCm * 2} cm</b></p>
                </div>
              </div>
            </div>
          )}

          {geoTab === 'midpoint' && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Độ dài đoạn thẳng AB (Length AB): <b className="font-mono-num text-sky-700">{segLength} cm</b>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={2}
                  value={segLength}
                  onChange={(e) => setSegLength(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-600 cursor-pointer"
                />
              </label>
              <svg viewBox="0 0 360 80" className="w-full h-20">
                <line x1="30" y1="40" x2="330" y2="40" stroke="#0284c7" strokeWidth="4" />
                <circle cx="30" cy="40" r="6" fill="#0f172a" />
                <circle cx="180" cy="40" r="7" fill="#f97316" />
                <circle cx="330" cy="40" r="6" fill="#0f172a" />
                <text x="25" y="25" fontSize="13" fontWeight="bold" fill="#0f172a">A</text>
                <text x="174" y="24" fontSize="13" fontWeight="bold" fill="#ea580c">M</text>
                <text x="325" y="25" fontSize="13" fontWeight="bold" fill="#0f172a">B</text>
                <text x="85" y="65" fontSize="12" fill="#0369a1" fontWeight="bold">AM = {segLength / 2} cm</text>
                <text x="230" y="65" fontSize="12" fill="#0369a1" fontWeight="bold">MB = {segLength / 2} cm</text>
              </svg>
              <p className="text-sm text-slate-700">
                M là trung điểm của AB vì A, M, B thẳng hàng và <b className="font-mono-num">AM = MB = {segLength} : 2 = {segLength / 2} cm</b>.
              </p>
            </div>
          )}

          {geoTab === 'cube' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-white border border-slate-200 p-4">
              <div className="rounded-xl bg-sky-50/70 p-4 text-sm space-y-1">
                <div className="font-bold text-slate-900">Khối lập phương · Cube</div>
                <p className="font-mono-num">8 đỉnh (vertices) · 12 cạnh (edges) · 6 mặt (faces)</p>
                <p className="text-slate-600">Cả 6 mặt đều là hình vuông bằng nhau.</p>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-4 text-sm space-y-1">
                <div className="font-bold text-slate-900">Khối hộp chữ nhật · Cuboid</div>
                <p className="font-mono-num">8 đỉnh (vertices) · 12 cạnh (edges) · 6 mặt (faces)</p>
                <p className="text-slate-600">Các mặt là hình chữ nhật (ví dụ: hộp sữa, quyển sách).</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. MEASUREMENT LAB */}
      {model === 'measurement-lab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'mm' as const, label: 'Độ dài (mm / cm)' },
              { id: 'g' as const, label: 'Khối lượng (g / kg)' },
              { id: 'ml' as const, label: 'Dung tích (ml / l)' },
              { id: 'temp' as const, label: 'Nhiệt độ (°C)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMeasTab(t.id);
                  setMeasVal(t.id === 'mm' ? 45 : t.id === 'g' ? 500 : t.id === 'ml' ? 350 : 28);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  measTab === t.id ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
            <input
              type="range"
              min={measTab === 'temp' ? 0 : 10}
              max={measTab === 'mm' ? 100 : measTab === 'temp' ? 45 : 1000}
              step={measTab === 'mm' || measTab === 'temp' ? 1 : 50}
              value={measVal}
              onChange={(e) => setMeasVal(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            {measTab === 'mm' && (
              <div className="space-y-2">
                <div className="h-8 w-full rounded-lg bg-amber-100 border border-amber-300 relative overflow-hidden">
                  <div className="h-full bg-sky-500/80 transition-all" style={{ width: `${measVal}%` }} />
                </div>
                <p className="text-sm font-semibold font-mono-num">
                  {measVal} mm = {Math.floor(measVal / 10)} cm {measVal % 10} mm (1 cm = 10 mm)
                </p>
              </div>
            )}
            {measTab === 'g' && (
              <p className="text-sm font-semibold font-mono-num">
                Cân nặng (Mass): {measVal} g · Còn thiếu {1000 - measVal} g để đủ 1 kg (1 kg = 1 000 g)
              </p>
            )}
            {measTab === 'ml' && (
              <div className="space-y-2">
                <div className="h-8 w-full rounded-lg bg-slate-100 border border-slate-300 overflow-hidden">
                  <div className="h-full bg-cyan-500/80 transition-all" style={{ width: `${measVal / 10}%` }} />
                </div>
                <p className="text-sm font-semibold font-mono-num">
                  Thể tích nước (Volume): {measVal} ml · Còn thiếu {1000 - measVal} ml để đủ 1 lít (1 l = 1 000 ml)
                </p>
              </div>
            )}
            {measTab === 'temp' && (
              <p className="text-sm font-semibold font-mono-num">
                Nhiệt độ (Temperature): {measVal}°C —{' '}
                {measVal <= 15 ? 'Trời lạnh (Cold)' : measVal <= 28 ? 'Mát mẻ dễ chịu (Pleasant)' : 'Trời nóng (Hot)'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 5. FRACTION PARTS */}
      {model === 'fraction-parts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium text-slate-700">
              Chia thành số phần bằng nhau (Equal parts): <b className="font-mono-num text-sky-700">1/{fracDenom}</b>
              <input
                type="range"
                min={2}
                max={9}
                value={fracDenom}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setFracDenom(d);
                  setFracTotal(d * 6);
                }}
                className="mt-1 w-full accent-sky-600 cursor-pointer"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Tổng số đồ vật (Total items): <b className="font-mono-num text-emerald-700">{fracTotal}</b>
              <input
                type="range"
                min={fracDenom * 2}
                max={fracDenom * 10}
                step={fracDenom}
                value={fracTotal}
                onChange={(e) => setFracTotal(Number(e.target.value))}
                className="mt-1 w-full accent-emerald-600 cursor-pointer"
              />
            </label>
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${fracDenom}, minmax(0, 1fr))` }}>
            {Array.from({ length: fracDenom }).map((_, i) => (
              <div
                key={i}
                className={`rounded-xl border py-4 text-center text-sm font-bold font-mono-num ${
                  i === 0
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {fracTotal / fracDenom}
              </div>
            ))}
          </div>
          <p className="text-sm font-semibold text-slate-800 font-mono-num">
            1/{fracDenom} của {fracTotal} là: {fracTotal} : {fracDenom} = <b className="text-sky-700">{fracTotal / fracDenom}</b>
          </p>
        </div>
      )}

      {/* 6. EXPRESSION STEPPER */}
      {model === 'expression-stepper' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-slate-600">
              A ={' '}
              <input
                type="number"
                value={exprA}
                onChange={(e) => setExprA(Math.max(1, Math.min(200, Number(e.target.value) || 0)))}
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 font-mono-num"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              B ={' '}
              <input
                type="number"
                value={exprB}
                onChange={(e) => setExprB(Math.max(1, Math.min(50, Number(e.target.value) || 0)))}
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 font-mono-num"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              C ={' '}
              <input
                type="number"
                value={exprC}
                onChange={(e) => setExprC(Math.max(1, Math.min(9, Number(e.target.value) || 1)))}
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 font-mono-num"
              />
            </label>
            <button
              type="button"
              onClick={() => setUseParens((v) => !v)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                useParens ? 'bg-amber-500 text-white' : 'bg-white border border-slate-300 text-slate-700'
              }`}
            >
              {useParens ? 'Có ngoặc: (A + B) × C' : 'Không ngoặc: A + B × C'}
            </button>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2 font-mono-num text-sm">
            {useParens ? (
              <>
                <div className="font-bold text-base text-slate-900">({exprA} + {exprB}) × {exprC}</div>
                <div className="text-amber-700">Bước 1 (Trong ngoặc trước): {exprA} + {exprB} = {exprA + exprB}</div>
                <div className="text-sky-700 font-bold">Bước 2 (Tính phép nhân): {exprA + exprB} × {exprC} = {(exprA + exprB) * exprC}</div>
              </>
            ) : (
              <>
                <div className="font-bold text-base text-slate-900">{exprA} + {exprB} × {exprC}</div>
                <div className="text-amber-700">Bước 1 (Nhân chia trước): {exprB} × {exprC} = {exprB * exprC}</div>
                <div className="text-sky-700 font-bold">Bước 2 (Cộng trừ sau): {exprA} + {exprB * exprC} = {exprA + exprB * exprC}</div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
