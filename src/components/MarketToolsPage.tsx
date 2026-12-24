import { ArrowLeft } from 'lucide-react';
import type {
  DcfInputs,
  LiquidityInputs,
  LiveInstrumentState,
  PriceAlert,
  SavedScenario,
  TimeframeKey,
} from '../types/finance';
import { LiveMarketStudio } from './LiveMarketStudio';
import { ValuationWorkbench } from './ValuationWorkbench';

interface MarketToolsPageProps {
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
  dcfInputs: DcfInputs;
  onChangeDcf: (inputs: DcfInputs) => void;
  liquidityInputs: LiquidityInputs;
  onChangeLiquidity: (inputs: LiquidityInputs) => void;
  liveRiskFreeRate: number;
  savedScenarios: SavedScenario[];
  onSaveScenario: (sc: SavedScenario) => void;
  onLoadScenario: (inputs: DcfInputs) => void;
  onDeleteScenario: (id: string) => void;
  activeTab: 'dcf' | 'liquidity';
  onChangeTab: (tab: 'dcf' | 'liquidity') => void;
  onBackHome: () => void;
  onOpenConsult: () => void;
}

export function MarketToolsPage({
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
  dcfInputs,
  onChangeDcf,
  liquidityInputs,
  onChangeLiquidity,
  liveRiskFreeRate,
  savedScenarios,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  activeTab,
  onChangeTab,
  onBackHome,
  onOpenConsult,
}: MarketToolsPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F2942] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Về trang chủ</span>
            </button>
            <span className="text-[#CBD5E1] hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-display text-base sm:text-lg font-bold text-[#0F2942] whitespace-nowrap">
              Moonro Finance
            </span>
          </div>

          <nav aria-label="Điều hướng trong mục công cụ" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <a
              href="#bieu-do"
              className="hover:text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Biểu đồ trực tiếp
            </a>
            <a
              href="#dinh-gia"
              className="hover:text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Định giá DCF &amp; Thanh khoản
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenConsult}
            className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Đăng ký tư vấn
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Focused intro banner for the separate Tools section */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-8 lg:py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2942]">
              Mục chuyên biệt · Dành cho ban điều hành tài chính
            </p>
            <h1 className="mt-2 font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Biểu đồ thị trường, định giá DCF/WACC &amp; thanh khoản
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#475569] max-w-3xl">
              Moonro Finance hợp nhất biểu đồ theo dõi chỉ số, cổ phiếu doanh nghiệp, tỷ giá liên
              ngân hàng và lợi suất trái phiếu cùng bộ công cụ định giá DCF/WACC và kiểm tra sức
              khỏe thanh khoản dành cho ban điều hành tài chính.
            </p>
          </div>
        </section>

        <LiveMarketStudio
          states={states}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={onSelectSymbol}
          timeframe={timeframe}
          onChangeTimeframe={onChangeTimeframe}
          isLive={isLive}
          onToggleLive={onToggleLive}
          speedMs={speedMs}
          onToggleSpeed={onToggleSpeed}
          onManualTick={onManualTick}
          starredSymbols={starredSymbols}
          onToggleStar={onToggleStar}
          alerts={alerts}
          onAddAlert={onAddAlert}
          onDeleteAlert={onDeleteAlert}
        />

        <ValuationWorkbench
          dcfInputs={dcfInputs}
          onChangeDcf={onChangeDcf}
          liquidityInputs={liquidityInputs}
          onChangeLiquidity={onChangeLiquidity}
          liveRiskFreeRate={liveRiskFreeRate}
          savedScenarios={savedScenarios}
          onSaveScenario={onSaveScenario}
          onLoadScenario={onLoadScenario}
          onDeleteScenario={onDeleteScenario}
          activeTab={activeTab}
          onChangeTab={onChangeTab}
        />
      </main>

      <footer className="bg-[#0F2942] text-slate-300">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p>© 2026 Moonro Finance · Mục công cụ thị trường &amp; định giá doanh nghiệp</p>
          <button
            type="button"
            onClick={onBackHome}
            className="text-white font-semibold hover:underline underline-offset-4 w-fit cursor-pointer"
          >
            ← Quay lại trang chủ định hướng CFO
          </button>
        </div>
      </footer>
    </div>
  );
}
