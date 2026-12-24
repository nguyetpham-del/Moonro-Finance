import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Pause,
  Play,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  AssetCategory,
  ChartMode,
  LiveInstrumentState,
  PriceAlert,
  TimeframeKey,
} from '../types/finance';
import {
  buildSmaSeries,
  computeChangeMetrics,
  formatCompactVolume,
  formatNumber,
  formatSignedPercent,
  formatTimeLabel,
} from '../utils/financeEngine';

interface LiveMarketStudioProps {
  states: Record<string, LiveInstrumentState>;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  timeframe: TimeframeKey;
  onChangeTimeframe: (tf: TimeframeKey) => void;
  isLive: boolean;
  onToggleLive: () => void;
  speedMs: number;
  onToggleSpeed: () => void;
  onManualTick: () => void;
  starredSymbols: string[];
  onToggleStar: (symbol: string) => void;
  alerts: PriceAlert[];
  onAddAlert: (symbol: string, condition: 'gte' | 'lte', targetPrice: number) => void;
  onDeleteAlert: (id: string) => void;
}

const TIMEFRAMES: TimeframeKey[] = ['1P', '5P', '15P', '1G', '1N'];

const FILTER_TABS: Array<{ key: 'all' | 'starred' | AssetCategory; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'index', label: 'Chỉ số' },
  { key: 'stock', label: 'CP' },
  { key: 'fx', label: 'FX' },
  { key: 'bond', label: 'Trái phiếu' },
  { key: 'starred', label: 'Đã lưu' },
];

const CHART_WIDTH = 780;
const PRICE_TOP = 18;
const PRICE_HEIGHT = 250;
const VOL_TOP = 286;
const VOL_HEIGHT = 56;
const PAD_LEFT = 8;
const PAD_RIGHT = 68;
const PLOT_WIDTH = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
const SVG_HEIGHT = 368;

function Sparkline({ values, isUp }: { values: number[]; isUp: boolean }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 64;
  const h = 22;
  const points = values
    .map((v, idx) => {
      const x = (idx / (values.length - 1)) * w;
      const y = h - 2 - ((v - min) / span) * (h - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0">
      <polyline
        fill="none"
        stroke={isUp ? '#047857' : '#B91C1C'}
        strokeWidth="1.5"
        points={points}
      />
    </svg>
  );
}

export function LiveMarketStudio({
  states,
  selectedSymbol,
  onSelectSymbol,
  timeframe,
  onChangeTimeframe,
  isLive,
  onToggleLive,
  speedMs,
  onToggleSpeed,
  onManualTick,
  starredSymbols,
  onToggleStar,
  alerts,
  onAddAlert,
  onDeleteAlert,
}: LiveMarketStudioProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('area');
  const [showSma7, setShowSma7] = useState(true);
  const [showSma20, setShowSma20] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [filterCat, setFilterCat] = useState<'all' | 'starred' | AssetCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [alertCondition, setAlertCondition] = useState<'gte' | 'lte'>('gte');
  const [alertInput, setAlertInput] = useState('');
  const [alertError, setAlertError] = useState('');

  const active = states[selectedSymbol] ?? Object.values(states)[0];
  const activeSeries = active?.series ?? [];
  const activeInstrument = active?.instrument;

  const { diff, pct, direction } = active
    ? computeChangeMetrics(active.lastPrice, active.prevClose)
    : { diff: 0, pct: 0, direction: 'flat' as const };
  const isPositive = direction !== 'down';

  const sma7 = useMemo(() => buildSmaSeries(activeSeries, 7), [activeSeries]);
  const sma20 = useMemo(() => buildSmaSeries(activeSeries, 20), [activeSeries]);

  const activeAlerts = useMemo(
    () => alerts.filter((a) => a.symbol === activeInstrument?.symbol),
    [alerts, activeInstrument?.symbol],
  );

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Object.values(states).filter((st) => {
      if (filterCat === 'starred' && !starredSymbols.includes(st.instrument.symbol)) {
        return false;
      }
      if (filterCat !== 'all' && filterCat !== 'starred' && st.instrument.category !== filterCat) {
        return false;
      }
      if (!q) return true;
      return (
        st.instrument.symbol.toLowerCase().includes(q) ||
        st.instrument.name.toLowerCase().includes(q) ||
        st.instrument.exchange.toLowerCase().includes(q)
      );
    });
  }, [states, filterCat, searchQuery, starredSymbols]);

  const chartMath = useMemo(() => {
    if (activeSeries.length === 0) return null;
    let minVal = Infinity;
    let maxVal = -Infinity;
    let maxVol = 1;

    for (const pt of activeSeries) {
      if (pt.low < minVal) minVal = pt.low;
      if (pt.high > maxVal) maxVal = pt.high;
      if (pt.volume > maxVol) maxVol = pt.volume;
    }

    // Include untriggered alert target prices if reasonably close to current range
    const rangeRef = maxVal - minVal || Math.abs(maxVal) * 0.01 || 1;
    for (const al of activeAlerts) {
      if (!al.triggered && al.targetPrice >= minVal - rangeRef * 0.6 && al.targetPrice <= maxVal + rangeRef * 0.6) {
        if (al.targetPrice < minVal) minVal = al.targetPrice;
        if (al.targetPrice > maxVal) maxVal = al.targetPrice;
      }
    }

    const pad = (maxVal - minVal || Math.abs(maxVal) * 0.005 || 1) * 0.14;
    const yMin = minVal - pad;
    const yMax = maxVal + pad;
    const ySpan = yMax - yMin || 1;

    const xAt = (idx: number) =>
      PAD_LEFT + (idx / Math.max(activeSeries.length - 1, 1)) * PLOT_WIDTH;
    const yAt = (price: number) => PRICE_TOP + ((yMax - price) / ySpan) * PRICE_HEIGHT;
    const volHeightAt = (v: number) => Math.max(2, (v / maxVol) * VOL_HEIGHT);

    const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const val = yMax - ratio * ySpan;
      return { val, y: PRICE_TOP + ratio * PRICE_HEIGHT };
    });

    const linePath = activeSeries
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xAt(idx).toFixed(2)} ${yAt(pt.close).toFixed(2)}`)
      .join(' ');

    const areaPath = `${linePath} L ${xAt(activeSeries.length - 1).toFixed(2)} ${(
      PRICE_TOP + PRICE_HEIGHT
    ).toFixed(2)} L ${xAt(0).toFixed(2)} ${(PRICE_TOP + PRICE_HEIGHT).toFixed(2)} Z`;

    const buildLinePath = (vals: Array<number | null>) => {
      let d = '';
      let started = false;
      vals.forEach((v, idx) => {
        if (v === null) {
          started = false;
          return;
        }
        d += `${started ? 'L' : 'M'} ${xAt(idx).toFixed(2)} ${yAt(v).toFixed(2)} `;
        started = true;
      });
      return d.trim();
    };

    return {
      yMin,
      yMax,
      xAt,
      yAt,
      volHeightAt,
      gridTicks,
      linePath,
      areaPath,
      sma7Path: buildLinePath(sma7),
      sma20Path: buildLinePath(sma20),
    };
  }, [activeSeries, activeAlerts, sma7, sma20]);

  const hoveredPoint =
    hoverIdx !== null && activeSeries[hoverIdx]
      ? activeSeries[hoverIdx]
      : activeSeries[activeSeries.length - 1];

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstrument) return;
    const normalized = alertInput.replace(/\s+/g, '').replace(',', '.');
    const numeric = Number(normalized);
    if (!normalized || !Number.isFinite(numeric) || numeric <= 0) {
      setAlertError('Vui lòng nhập mức giá mục tiêu hợp lệ lớn hơn 0.');
      return;
    }
    setAlertError('');
    onAddAlert(activeInstrument.symbol, alertCondition, numeric);
    setAlertInput('');
  };

  if (!active || !activeInstrument || !chartMath) return null;

  const isStarred = starredSymbols.includes(activeInstrument.symbol);
  const strokeColor = isPositive ? '#047857' : '#B91C1C';
  const candleWidth = Math.max(4, Math.min(11, (PLOT_WIDTH / activeSeries.length) * 0.62));
  const latestTimestamp = activeSeries[activeSeries.length - 1]?.timestamp ?? Date.now();
  const triggeredCount = alerts.filter((a) => a.triggered).length;

  return (
    <section id="bieu-do" className="scroll-mt-16 mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h2 className="font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
            Biểu đồ theo dõi thị trường thời gian thực
          </h2>
          <p className="mt-1.5 text-sm text-[#475569]">
            Cập nhật giá mô phỏng liên tục theo phiên, hỗ trợ nến Nhật, đường trung bình động và
            cảnh báo ngưỡng giá tự động.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            data-testid="live-stream-status"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] pr-2"
          >
            <span
              className={`w-2 h-2 rounded-full ${isLive ? 'bg-[#047857] animate-pulse' : 'bg-[#94A3B8]'}`}
              aria-hidden="true"
            />
            <span>{isLive ? 'Đang truyền trực tiếp' : 'Đang tạm dừng'}</span>
          </span>

          <button
            type="button"
            onClick={onToggleLive}
            aria-label={isLive ? 'Tạm dừng cập nhật trực tiếp' : 'Tiếp tục cập nhật trực tiếp'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isLive ? 'Tạm dừng' : 'Tiếp tục'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSpeed}
            className="inline-flex items-center px-3 py-1.5 text-xs font-mono font-medium rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tốc độ {speedMs === 1200 ? '2x' : '1x'}
          </button>

          <button
            type="button"
            onClick={onManualTick}
            aria-label="Cập nhật một nhịp giá mới ngay lập tức"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Real-time Chart Canvas */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          {/* Active Ticker Summary Bar */}
          <div className="px-5 pt-5 pb-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h3
                  data-testid="active-symbol-heading"
                  className="text-xl font-bold text-[#0F172A] tracking-tight"
                >
                  {activeInstrument.name}
                </h3>
                <span className="font-mono text-xs text-[#475569]">
                  {activeInstrument.symbol} · {activeInstrument.exchange}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleStar(activeInstrument.symbol)}
                  aria-label={
                    isStarred
                      ? `Bỏ lưu ${activeInstrument.symbol} khỏi danh sách theo dõi`
                      : `Lưu ${activeInstrument.symbol} vào danh sách theo dõi`
                  }
                  className={`p-1 rounded hover:bg-[#F1F5F9] transition-colors cursor-pointer ${
                    isStarred ? 'text-[#B45309]' : 'text-[#94A3B8]'
                  }`}
                >
                  <Star className="w-4 h-4" fill={isStarred ? 'currentColor' : 'none'} />
                </button>
              </div>
              <p className="mt-1 text-xs text-[#64748B] max-w-xl">{activeInstrument.sectorNote}</p>
            </div>

            <div className="sm:text-right shrink-0">
              <div
                data-testid="active-last-price"
                className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums leading-none"
              >
                {formatNumber(active.lastPrice, activeInstrument.decimals)}
                <span className="ml-1.5 text-xs font-sans font-medium text-[#64748B]">
                  {activeInstrument.unit}
                </span>
              </div>
              <div
                className={`mt-1.5 inline-flex items-center gap-1 font-mono text-sm font-medium tabular-nums ${
                  isPositive ? 'text-[#047857]' : 'text-[#B91C1C]'
                }`}
              >
                {isPositive ? (
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {diff >= 0 ? '+' : ''}
                  {formatNumber(diff, activeInstrument.decimals)} ({formatSignedPercent(pct)})
                </span>
              </div>
            </div>
          </div>

          {/* Chart Toolbar */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-0.5 bg-[#E2E8F0]/70 rounded-lg" role="group" aria-label="Khung thời gian">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onChangeTimeframe(tf)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeframe === tf
                      ? 'bg-white text-[#0F2942] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-0.5 bg-[#E2E8F0]/70 rounded-lg" role="group" aria-label="Kiểu biểu đồ">
                <button
                  type="button"
                  onClick={() => setChartMode('area')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chartMode === 'area'
                      ? 'bg-white text-[#0F2942] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Đường
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('candle')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chartMode === 'candle'
                      ? 'bg-white text-[#0F2942] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Nến
                </button>
              </div>

              <button
                type="button"
                aria-pressed={showSma7}
                onClick={() => setShowSma7((v) => !v)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showSma7
                    ? 'bg-[#0F2942] text-white border-[#0F2942]'
                    : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                }`}
              >
                SMA 7
              </button>

              <button
                type="button"
                aria-pressed={showSma20}
                onClick={() => setShowSma20((v) => !v)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showSma20
                    ? 'bg-[#B45309] text-white border-[#B45309]'
                    : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                }`}
              >
                SMA 20
              </button>
            </div>
          </div>

          {/* OHLC Readout Row */}
          {hoveredPoint && (
            <div className="px-5 py-2.5 border-b border-[#F1F5F9] flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono tabular-nums text-[#475569]">
              <span>
                Giờ: <strong className="text-[#0F172A]">{hoveredPoint.label}</strong>
              </span>
              <span>
                Mở:{' '}
                <strong className="text-[#0F172A]">
                  {formatNumber(hoveredPoint.open, activeInstrument.decimals)}
                </strong>
              </span>
              <span>
                Cao:{' '}
                <strong className="text-[#047857]">
                  {formatNumber(hoveredPoint.high, activeInstrument.decimals)}
                </strong>
              </span>
              <span>
                Thấp:{' '}
                <strong className="text-[#B91C1C]">
                  {formatNumber(hoveredPoint.low, activeInstrument.decimals)}
                </strong>
              </span>
              <span>
                Đóng:{' '}
                <strong className="text-[#0F172A]">
                  {formatNumber(hoveredPoint.close, activeInstrument.decimals)}
                </strong>
              </span>
              <span>
                KL: <strong className="text-[#0F172A]">{formatCompactVolume(hoveredPoint.volume)}</strong>
              </span>
            </div>
          )}

          {/* SVG Chart Surface */}
          <div className="px-3 py-3">
            <svg
              data-testid="live-price-chart"
              viewBox={`0 0 ${CHART_WIDTH} ${SVG_HEIGHT}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`Biểu đồ giá thời gian thực của ${activeInstrument.name}`}
              onMouseLeave={() => setHoverIdx(null)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const relX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
                const clamped = Math.max(PAD_LEFT, Math.min(PAD_LEFT + PLOT_WIDTH, relX));
                const ratio = (clamped - PAD_LEFT) / PLOT_WIDTH;
                const idx = Math.round(ratio * (activeSeries.length - 1));
                setHoverIdx(Math.max(0, Math.min(activeSeries.length - 1, idx)));
              }}
            >
              <defs>
                <linearGradient id="moonroAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.16" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid + Right Price Axis */}
              {chartMath.gridTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={PAD_LEFT}
                    y1={tick.y}
                    x2={PAD_LEFT + PLOT_WIDTH}
                    y2={tick.y}
                    stroke="#E2E8F0"
                    strokeDasharray={idx === 4 ? undefined : '3 3'}
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_LEFT + PLOT_WIDTH + 8}
                    y={tick.y + 4}
                    fontSize="11"
                    fill="#64748B"
                    className="font-mono tabular-nums"
                  >
                    {formatNumber(tick.val, activeInstrument.decimals)}
                  </text>
                </g>
              ))}

              {/* Active Alert Reference Lines */}
              {activeAlerts
                .filter((a) => !a.triggered)
                .map((al) => {
                  const y = chartMath.yAt(al.targetPrice);
                  if (y < PRICE_TOP || y > PRICE_TOP + PRICE_HEIGHT) return null;
                  return (
                    <g key={al.id}>
                      <line
                        x1={PAD_LEFT}
                        y1={y}
                        x2={PAD_LEFT + PLOT_WIDTH}
                        y2={y}
                        stroke="#B45309"
                        strokeDasharray="5 4"
                        strokeWidth="1.25"
                      />
                      <rect
                        x={PAD_LEFT + 6}
                        y={y - 11}
                        width={96}
                        height={18}
                        rx={4}
                        fill="#FEF3C7"
                        stroke="#D97706"
                        strokeWidth="0.75"
                      />
                      <text
                        x={PAD_LEFT + 12}
                        y={y + 2}
                        fontSize="10"
                        fill="#92400E"
                        className="font-mono font-medium"
                      >
                        Mốc {formatNumber(al.targetPrice, activeInstrument.decimals)}
                      </text>
                    </g>
                  );
                })}

              {/* Main Series: Area or Candlestick */}
              {chartMode === 'area' ? (
                <>
                  <path d={chartMath.areaPath} fill="url(#moonroAreaFill)" />
                  <path
                    d={chartMath.linePath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </>
              ) : (
                activeSeries.map((pt, idx) => {
                  const cx = chartMath.xAt(idx);
                  const up = pt.close >= pt.open;
                  const cColor = up ? '#047857' : '#B91C1C';
                  const bodyTop = chartMath.yAt(Math.max(pt.open, pt.close));
                  const bodyBot = chartMath.yAt(Math.min(pt.open, pt.close));
                  const bodyH = Math.max(2, bodyBot - bodyTop);
                  return (
                    <g key={pt.timestamp}>
                      <line
                        x1={cx}
                        y1={chartMath.yAt(pt.high)}
                        x2={cx}
                        y2={chartMath.yAt(pt.low)}
                        stroke={cColor}
                        strokeWidth="1.25"
                      />
                      <rect
                        x={cx - candleWidth / 2}
                        y={bodyTop}
                        width={candleWidth}
                        height={bodyH}
                        fill={up ? '#FFFFFF' : cColor}
                        stroke={cColor}
                        strokeWidth="1.2"
                      />
                    </g>
                  );
                })
              )}

              {/* Moving Average Overlays */}
              {showSma7 && chartMath.sma7Path && (
                <path
                  d={chartMath.sma7Path}
                  fill="none"
                  stroke="#0F2942"
                  strokeWidth="1.4"
                  strokeDasharray="4 2"
                />
              )}
              {showSma20 && chartMath.sma20Path && (
                <path
                  d={chartMath.sma20Path}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="1.4"
                />
              )}

              {/* Live Last Price Marker */}
              {(() => {
                const lastIdx = activeSeries.length - 1;
                const lastX = chartMath.xAt(lastIdx);
                const lastY = chartMath.yAt(active.lastPrice);
                return (
                  <g>
                    <circle cx={lastX} cy={lastY} r="4.5" fill={strokeColor} stroke="#FFFFFF" strokeWidth="1.5" />
                    <rect
                      x={PAD_LEFT + PLOT_WIDTH + 3}
                      y={lastY - 10}
                      width={63}
                      height={20}
                      rx={4}
                      fill={strokeColor}
                    />
                    <text
                      x={PAD_LEFT + PLOT_WIDTH + 8}
                      y={lastY + 4}
                      fontSize="10.5"
                      fontWeight="600"
                      fill="#FFFFFF"
                      className="font-mono tabular-nums"
                    >
                      {formatNumber(active.lastPrice, activeInstrument.decimals)}
                    </text>
                  </g>
                );
              })()}

              {/* Volume Subplot */}
              <line
                x1={PAD_LEFT}
                y1={VOL_TOP}
                x2={PAD_LEFT + PLOT_WIDTH}
                y2={VOL_TOP}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              {activeSeries.map((pt, idx) => {
                const cx = chartMath.xAt(idx);
                const h = chartMath.volHeightAt(pt.volume);
                const up = pt.close >= pt.open;
                return (
                  <rect
                    key={`vol-${pt.timestamp}`}
                    x={cx - candleWidth / 2}
                    y={VOL_TOP + VOL_HEIGHT - h}
                    width={candleWidth}
                    height={h}
                    fill={up ? '#047857' : '#B91C1C'}
                    opacity={hoverIdx === idx ? 0.85 : 0.28}
                  />
                );
              })}

              {/* Crosshair */}
              {hoverIdx !== null && activeSeries[hoverIdx] && (
                <g pointerEvents="none">
                  <line
                    x1={chartMath.xAt(hoverIdx)}
                    y1={PRICE_TOP}
                    x2={chartMath.xAt(hoverIdx)}
                    y2={VOL_TOP + VOL_HEIGHT}
                    stroke="#475569"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <circle
                    cx={chartMath.xAt(hoverIdx)}
                    cy={chartMath.yAt(activeSeries[hoverIdx].close)}
                    r="4"
                    fill="#0F2942"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* X-Axis Timestamps */}
              {[0, Math.floor(activeSeries.length * 0.25), Math.floor(activeSeries.length * 0.5), Math.floor(activeSeries.length * 0.75), activeSeries.length - 1]
                .filter((v, i, arr) => arr.indexOf(v) === i && activeSeries[v])
                .map((idx) => (
                  <text
                    key={`x-${idx}`}
                    x={chartMath.xAt(idx)}
                    y={SVG_HEIGHT - 8}
                    textAnchor={idx === 0 ? 'start' : idx === activeSeries.length - 1 ? 'end' : 'middle'}
                    fontSize="10.5"
                    fill="#64748B"
                    className="font-mono tabular-nums"
                  >
                    {activeSeries[idx].label}
                  </text>
                ))}
            </svg>
          </div>

          {/* Intraday Summary Metrics */}
          <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[#64748B]">Tham chiếu</span>
              <p className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatNumber(active.prevClose, activeInstrument.decimals)}
              </p>
            </div>
            <div>
              <span className="text-[#64748B]">Cao / Thấp phiên</span>
              <p className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatNumber(active.dayHigh, activeInstrument.decimals)} /{' '}
                {formatNumber(active.dayLow, activeInstrument.decimals)}
              </p>
            </div>
            <div>
              <span className="text-[#64748B]">Tổng khối lượng</span>
              <p className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatCompactVolume(active.totalVolume)}
              </p>
            </div>
            <div>
              <span className="text-[#64748B]">Cập nhật gần nhất</span>
              <p className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatTimeLabel(latestTimestamp, '1P')}
              </p>
            </div>
          </div>

          {/* Inline Price Alert Form */}
          <div className="px-5 py-4 border-t border-[#E2E8F0] bg-white">
            <form onSubmit={handleAlertSubmit} className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="alert-condition"
                  className="block text-xs font-semibold text-[#0F172A] mb-1"
                >
                  Đặt cảnh báo giá cho {activeInstrument.symbol}
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="alert-condition"
                    value={alertCondition}
                    onChange={(e) => setAlertCondition(e.target.value as 'gte' | 'lte')}
                    className="h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                  >
                    <option value="gte">Vượt lên trên (≥)</option>
                    <option value="lte">Giảm xuống dưới (≤)</option>
                  </select>

                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label="Mức giá mục tiêu"
                    placeholder={`Ví dụ: ${formatNumber(
                      active.lastPrice * (alertCondition === 'gte' ? 1.005 : 0.995),
                      activeInstrument.decimals,
                    )}`}
                    value={alertInput}
                    onChange={(e) => {
                      setAlertInput(e.target.value);
                      if (alertError) setAlertError('');
                    }}
                    className="h-10 flex-1 min-w-[120px] px-3 text-sm font-mono tabular-nums rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] placeholder:text-[#94A3B8]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-10 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span>Tạo cảnh báo</span>
              </button>
            </form>
            {alertError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                {alertError}
              </p>
            )}
          </div>
        </div>

        {/* Right Rail: Watchlist & Active Alerts */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-4 pt-4 pb-3 border-b border-[#E2E8F0] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A]">Danh mục theo dõi</h3>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  {filteredList.length} mã
                </span>
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Tìm kiếm mã tài sản"
                  placeholder="Tìm VN30, FPT, USD/VND..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5" role="tablist" aria-label="Lọc nhóm tài sản">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={filterCat === tab.key}
                    onClick={() => setFilterCat(tab.key)}
                    className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterCat === tab.key
                        ? 'bg-[#0F2942] text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#F1F5F9] max-h-[380px] overflow-y-auto">
              {filteredList.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm font-medium text-[#0F172A]">Không tìm thấy mã phù hợp</p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Thử đổi từ khóa hoặc chọn lại bộ lọc nhóm tài sản.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterCat('all');
                    }}
                    className="mt-3 px-3 py-1.5 text-xs font-semibold text-[#0F2942] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    Hiện tất cả mã
                  </button>
                </div>
              ) : (
                filteredList.map((st) => {
                  const { pct: rowPct, direction: rowDir } = computeChangeMetrics(
                    st.lastPrice,
                    st.prevClose,
                  );
                  const rowUp = rowDir !== 'down';
                  const isSelected = st.instrument.symbol === activeInstrument.symbol;
                  const pinned = starredSymbols.includes(st.instrument.symbol);

                  return (
                    <div
                      key={st.instrument.symbol}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                        isSelected ? 'bg-[#F1F5F9]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSymbol(st.instrument.symbol)}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold text-[#0F172A]">
                              {st.instrument.symbol}
                            </span>
                            <span className="text-xs text-[#64748B] truncate">
                              {st.instrument.exchange}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] truncate">{st.instrument.name}</p>
                        </div>

                        <div className="hidden sm:block">
                          <Sparkline
                            values={st.series.slice(-18).map((p) => p.close)}
                            isUp={rowUp}
                          />
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                            {formatNumber(st.lastPrice, st.instrument.decimals)}
                          </div>
                          <div
                            className={`font-mono text-[11px] font-medium tabular-nums ${
                              rowUp ? 'text-[#047857]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {formatSignedPercent(rowPct)}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStar(st.instrument.symbol)}
                        aria-label={
                          pinned
                            ? `Bỏ đánh dấu ${st.instrument.symbol}`
                            : `Đánh dấu ${st.instrument.symbol}`
                        }
                        className={`p-1.5 rounded hover:bg-[#E2E8F0]/60 transition-colors shrink-0 cursor-pointer ${
                          pinned ? 'text-[#B45309]' : 'text-[#CBD5E1] hover:text-[#64748B]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={pinned ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Price Alerts List */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Cảnh báo ngưỡng giá</h3>
              <span className="text-xs text-[#475569] font-mono tabular-nums">
                {alerts.length} mốc {triggeredCount > 0 ? `· ${triggeredCount} đã chạm` : ''}
              </span>
            </div>

            {alerts.length === 0 ? (
              <p className="px-4 py-5 text-xs text-[#64748B]">
                Chưa có cảnh báo nào. Hãy chọn mã trên biểu đồ và nhập mức giá mục tiêu bên dưới
                khung đồ thị.
              </p>
            ) : (
              <ul className="divide-y divide-[#F1F5F9] max-h-[220px] overflow-y-auto">
                {alerts.map((al) => {
                  const inst = states[al.symbol]?.instrument;
                  const dec = inst?.decimals ?? 2;
                  return (
                    <li
                      key={al.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSymbol(al.symbol)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="font-mono font-semibold text-[#0F172A] tabular-nums">
                          {al.symbol} {al.condition === 'gte' ? '≥' : '≤'}{' '}
                          {formatNumber(al.targetPrice, dec)}
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] font-medium ${
                            al.triggered ? 'text-[#047857]' : 'text-[#64748B]'
                          }`}
                        >
                          {al.triggered
                            ? `Đã kích hoạt tại ${formatNumber(al.triggeredPrice ?? al.targetPrice, dec)}`
                            : 'Đang theo dõi trực tiếp'}
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-label={`Xóa cảnh báo ${al.symbol} mức ${al.targetPrice}`}
                        onClick={() => onDeleteAlert(al.id)}
                        className="p-1.5 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 rounded transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
