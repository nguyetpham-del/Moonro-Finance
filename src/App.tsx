/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import type {
  DcfInputs,
  LiquidityInputs,
  LiveInstrumentState,
  PriceAlert,
  SavedScenario,
  SubmittedConsultation,
  TimeframeKey,
} from './types/finance';
import type { JournalEntry } from './types/accounting';
import {
  DEFAULT_DCF_INPUTS,
  DEFAULT_LIQUIDITY_INPUTS,
  MARKET_INSTRUMENTS,
} from './data/marketSeed';
import { DEFAULT_JOURNAL_ENTRIES } from './utils/accountingEngine';
import {
  evaluatePriceAlerts,
  generateInitialSeries,
  generateNextTick,
} from './utils/financeEngine';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiveMarketStudio } from './components/LiveMarketStudio';
import { PhilosophySection } from './components/PhilosophySection';
import { CorporateSolutions } from './components/CorporateSolutions';
import { FinancialAccountingSection } from './components/FinancialAccountingSection';
import { FinancialHealthCheckupSection } from './components/FinancialHealthCheckupSection';
import { ValuationWorkbench } from './components/ValuationWorkbench';
import { ResearchSection } from './components/ResearchSection';
import { ConsultationModal } from './components/ConsultationModal';
import { Footer } from './components/Footer';

const STORAGE_KEYS = {
  starred: 'moonro_starred_v1',
  alerts: 'moonro_alerts_v1',
  scenarios: 'moonro_scenarios_v1',
  bookmarks: 'moonro_bookmarks_v1',
  lastConsult: 'moonro_last_consult_v1',
  journal: 'moonro_journal_v1',
};

const SERIES_POINTS = 48;

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function buildInitialMarketState(timeframe: TimeframeKey): Record<string, LiveInstrumentState> {
  const now = Date.now();
  const map: Record<string, LiveInstrumentState> = {};

  for (const instrument of MARKET_INSTRUMENTS) {
    const series = generateInitialSeries(instrument, SERIES_POINTS, now, timeframe, 0);
    const prevClose = series[0]?.open ?? instrument.basePrice;
    const lastPrice = series[series.length - 1]?.close ?? instrument.basePrice;
    const dayHigh = Math.max(...series.map((p) => p.high));
    const dayLow = Math.min(...series.map((p) => p.low));
    const totalVolume = series.reduce((sum, p) => sum + p.volume, 0);

    map[instrument.symbol] = {
      instrument,
      series,
      lastPrice,
      prevClose,
      dayHigh,
      dayLow,
      totalVolume,
      lastDirection: lastPrice >= prevClose ? 'up' : 'down',
    };
  }
  return map;
}

export default function App() {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('1P');
  const [marketStates, setMarketStates] = useState<Record<string, LiveInstrumentState>>(() =>
    buildInitialMarketState('1P'),
  );
  const [selectedSymbol, setSelectedSymbol] = useState<string>('VNINDEX');
  const [isLive, setIsLive] = useState<boolean>(true);
  const [speedMs, setSpeedMs] = useState<number>(2200);

  const [starredSymbols, setStarredSymbols] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.starred, ['VNINDEX', 'FPT', 'VCB', 'VN10Y']),
  );
  const [alerts, setAlerts] = useState<PriceAlert[]>(() =>
    loadJson<PriceAlert[]>(STORAGE_KEYS.alerts, []),
  );
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() =>
    loadJson<SavedScenario[]>(STORAGE_KEYS.scenarios, []),
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.bookmarks, []),
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadJson<JournalEntry[]>(STORAGE_KEYS.journal, DEFAULT_JOURNAL_ENTRIES),
  );

  const [dcfInputs, setDcfInputs] = useState<DcfInputs>(DEFAULT_DCF_INPUTS);
  const [liquidityInputs, setLiquidityInputs] = useState<LiquidityInputs>(DEFAULT_LIQUIDITY_INPUTS);
  const [valuationTab, setValuationTab] = useState<'dcf' | 'liquidity'>('dcf');

  const [consultOpen, setConsultOpen] = useState(false);
  const [consultPresetService, setConsultPresetService] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.starred, JSON.stringify(starredSymbols));
    } catch {
      // ignore storage quota errors
    }
  }, [starredSymbols]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.scenarios, JSON.stringify(savedScenarios));
    } catch {
      // ignore
    }
  }, [savedScenarios]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(journalEntries));
    } catch {
      // ignore
    }
  }, [journalEntries]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 4500);
  }, []);

  const stepMarket = useCallback(() => {
    const now = Date.now();
    setMarketStates((prev) => {
      const next: Record<string, LiveInstrumentState> = {};
      for (const [symbol, state] of Object.entries(prev)) {
        const nextSeries = generateNextTick(state.instrument, state.series, now, timeframe);
        const lastCandle = nextSeries[nextSeries.length - 1];
        const nextLast = lastCandle.close;
        const dir =
          nextLast > state.lastPrice ? 'up' : nextLast < state.lastPrice ? 'down' : 'flat';

        next[symbol] = {
          ...state,
          series: nextSeries,
          lastPrice: nextLast,
          dayHigh: Math.max(state.dayHigh, lastCandle.high),
          dayLow: Math.min(state.dayLow, lastCandle.low),
          totalVolume: state.totalVolume + lastCandle.volume,
          lastDirection: dir,
        };
      }
      return next;
    });
  }, [timeframe]);

  // Real-time streaming timer
  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(stepMarket, speedMs);
    return () => window.clearInterval(timer);
  }, [isLive, speedMs, stepMarket]);

  // Evaluate price alerts whenever market prices update
  useEffect(() => {
    if (alerts.length === 0) return;
    const priceMap: Record<string, number> = {};
    for (const [sym, st] of Object.entries(marketStates)) {
      priceMap[sym] = st.lastPrice;
    }
    const { alerts: updated, newlyTriggered } = evaluatePriceAlerts(alerts, priceMap, Date.now());
    if (newlyTriggered.length > 0) {
      setAlerts(updated);
      const first = newlyTriggered[0];
      showToast(
        `Đã chạm cảnh báo: ${first.symbol} ${first.condition === 'gte' ? '≥' : '≤'} ${first.targetPrice}`,
      );
    }
  }, [marketStates, alerts, showToast]);

  const handleChangeTimeframe = (nextTf: TimeframeKey) => {
    setTimeframe(nextTf);
    setMarketStates(buildInitialMarketState(nextTf));
  };

  const handleToggleStar = (symbol: string) => {
    setStarredSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol],
    );
  };

  const handleAddAlert = (symbol: string, condition: 'gte' | 'lte', targetPrice: number) => {
    const alert: PriceAlert = {
      id: `al-${Date.now()}-${symbol}`,
      symbol,
      condition,
      targetPrice,
      createdAt: Date.now(),
      triggered: false,
    };
    setAlerts((prev) => [alert, ...prev]);
    showToast(`Đã tạo cảnh báo giá cho ${symbol}.`);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleOpenConsult = (preset?: string) => {
    setConsultPresetService(preset);
    setConsultOpen(true);
  };

  const handleConsultSubmitted = (record: SubmittedConsultation) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lastConsult, JSON.stringify(record));
    } catch {
      // ignore
    }
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const liveRiskFreeRate = marketStates['VN10Y']?.lastPrice ?? 2.865;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header onOpenConsult={() => handleOpenConsult()} />

      <main className="flex-1">
        <HeroSection
          states={marketStates}
          onSelectSymbol={setSelectedSymbol}
          onJumpToChart={() => scrollToId('bieu-do')}
          onOpenConsult={() => handleOpenConsult()}
        />

        <LiveMarketStudio
          states={marketStates}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={setSelectedSymbol}
          timeframe={timeframe}
          onChangeTimeframe={handleChangeTimeframe}
          isLive={isLive}
          onToggleLive={() => setIsLive((v) => !v)}
          speedMs={speedMs}
          onToggleSpeed={() => setSpeedMs((ms) => (ms === 2200 ? 1200 : 2200))}
          onManualTick={stepMarket}
          starredSymbols={starredSymbols}
          onToggleStar={handleToggleStar}
          alerts={alerts}
          onAddAlert={handleAddAlert}
          onDeleteAlert={handleDeleteAlert}
        />

        <PhilosophySection onJumpToHealthCheckup={() => scrollToId('kham-suc-khoe')} />

        <CorporateSolutions
          onOpenConsult={handleOpenConsult}
          onJumpToValuation={() => {
            setValuationTab('dcf');
            scrollToId('dinh-gia');
          }}
          onJumpToAccounting={() => scrollToId('bao-cao-tai-chinh')}
          onJumpToHealthCheckup={() => scrollToId('kham-suc-khoe')}
        />

        <FinancialAccountingSection
          entries={journalEntries}
          onAddEntry={(entry) => setJournalEntries((prev) => [...prev, entry])}
          onDeleteEntry={(id) =>
            setJournalEntries((prev) => prev.filter((item) => item.id !== id))
          }
          onResetDefault={() => {
            setJournalEntries(DEFAULT_JOURNAL_ENTRIES);
            showToast('Đã khôi phục sổ nhật ký mẫu FY 2026.');
          }}
          onSyncToLiquidity={(payload) => {
            setLiquidityInputs((prev) => ({
              ...prev,
              ...payload,
            }));
            setValuationTab('liquidity');
            scrollToId('dinh-gia');
          }}
        />

        <FinancialHealthCheckupSection
          entries={journalEntries}
          onOpenConsult={handleOpenConsult}
          onJumpToAccounting={() => scrollToId('bao-cao-tai-chinh')}
        />

        <ValuationWorkbench
          dcfInputs={dcfInputs}
          onChangeDcf={setDcfInputs}
          liquidityInputs={liquidityInputs}
          onChangeLiquidity={setLiquidityInputs}
          liveRiskFreeRate={liveRiskFreeRate}
          savedScenarios={savedScenarios}
          onSaveScenario={(sc) => setSavedScenarios((prev) => [sc, ...prev])}
          onLoadScenario={(inputs) => setDcfInputs(inputs)}
          onDeleteScenario={(id) =>
            setSavedScenarios((prev) => prev.filter((item) => item.id !== id))
          }
          activeTab={valuationTab}
          onChangeTab={setValuationTab}
        />

        <ResearchSection
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={handleToggleBookmark}
        />
      </main>

      <Footer onOpenConsult={() => handleOpenConsult()} />

      <ConsultationModal
        open={consultOpen}
        presetService={consultPresetService}
        onClose={() => setConsultOpen(false)}
        onSubmitted={handleConsultSubmitted}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#0F2942] text-white text-sm font-medium px-4 py-3 rounded-lg border border-white/15 shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
