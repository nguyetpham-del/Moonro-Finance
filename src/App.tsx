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
import {
  PHILOSOPHY_PRINCIPLES,
  type PhilosophyPrinciple,
} from './data/philosophyPrinciples';
import { DEFAULT_JOURNAL_ENTRIES } from './utils/accountingEngine';
import {
  evaluatePriceAlerts,
  generateInitialSeries,
  generateNextTick,
} from './utils/financeEngine';
import {
  buildAppViewUrl,
  getAppViewFromSearch,
  type AppViewMode,
} from './utils/viewRouter';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PhilosophySection } from './components/PhilosophySection';
import { PhilosophySharePage } from './components/PhilosophySharePage';
import { MarketToolsPage } from './components/MarketToolsPage';
import { MarketToolsGateway } from './components/MarketToolsGateway';
import { CorporateSolutions } from './components/CorporateSolutions';
import { FinancialAccountingSection } from './components/FinancialAccountingSection';
import { FinancialHealthCheckupSection } from './components/FinancialHealthCheckupSection';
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
  customPrinciples: 'moonro_philosophy_custom_v1',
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
  const [viewMode, setViewMode] = useState<AppViewMode>(() =>
    typeof window !== 'undefined' ? getAppViewFromSearch(window.location.search) : 'home',
  );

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
  const [customPrinciples, setCustomPrinciples] = useState<PhilosophyPrinciple[]>(() =>
    loadJson<PhilosophyPrinciple[]>(STORAGE_KEYS.customPrinciples, []),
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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customPrinciples, JSON.stringify(customPrinciples));
    } catch {
      // ignore
    }
  }, [customPrinciples]);

  useEffect(() => {
    const onPopState = () => {
      setViewMode(getAppViewFromSearch(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  // Run real-time streaming timer only when inside the dedicated Tools view
  useEffect(() => {
    if (viewMode !== 'tools' || !isLive) return;
    const timer = window.setInterval(stepMarket, speedMs);
    return () => window.clearInterval(timer);
  }, [viewMode, isLive, speedMs, stepMarket]);

  // Evaluate price alerts when tools view updates prices
  useEffect(() => {
    if (viewMode !== 'tools' || alerts.length === 0) return;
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
  }, [viewMode, marketStates, alerts, showToast]);

  const navigateToView = (nextView: AppViewMode, hash?: string) => {
    const url = buildAppViewUrl(window.location.href, nextView, hash);
    window.history.pushState({}, '', url);
    setViewMode(nextView);

    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash.replace(/^#/, ''));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const openToolsView = (tab: 'dcf' | 'liquidity' = 'dcf', hash?: string) => {
    setValuationTab(tab);
    navigateToView('tools', hash);
  };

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

  const allPrinciples: PhilosophyPrinciple[] = [
    ...PHILOSOPHY_PRINCIPLES,
    ...customPrinciples.map((item, idx) => ({
      ...item,
      code: String(PHILOSOPHY_PRINCIPLES.length + idx + 1).padStart(2, '0'),
    })),
  ];

  const handleAddPrinciple = (entry: Omit<PhilosophyPrinciple, 'id' | 'code' | 'isDefault'>) => {
    const nextItem: PhilosophyPrinciple = {
      ...entry,
      id: `custom-${Date.now()}`,
      code: String(allPrinciples.length + 1).padStart(2, '0'),
      isDefault: false,
    };
    setCustomPrinciples((prev) => [...prev, nextItem]);
  };

  const handleDeletePrinciple = (id: string) => {
    setCustomPrinciples((prev) => prev.filter((item) => item.id !== id));
    showToast('Đã xóa ý bổ sung.');
  };

  const liveRiskFreeRate = marketStates['VN10Y']?.lastPrice ?? 2.865;

  const sharedOverlay = (
    <>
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
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#0F2942] text-white text-sm font-medium px-4 py-3 rounded-lg border border-white/15 shadow-lg print:hidden"
        >
          {toastMessage}
        </div>
      )}
    </>
  );

  // Separate client-shareable Philosophy page (?view=phuong-huong)
  if (viewMode === 'philosophy') {
    return (
      <>
        <PhilosophySharePage
          principles={allPrinciples}
          onAddPrinciple={handleAddPrinciple}
          onDeletePrinciple={handleDeletePrinciple}
          onBackHome={() => navigateToView('home')}
          onOpenConsult={() => handleOpenConsult()}
          onNotify={showToast}
        />
        {sharedOverlay}
      </>
    );
  }

  // Separate click-to-open Market Charts, DCF/WACC & Liquidity Tools page (?view=cong-cu)
  if (viewMode === 'tools') {
    return (
      <>
        <MarketToolsPage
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
          onBackHome={() => navigateToView('home')}
          onOpenConsult={() => handleOpenConsult()}
        />
        {sharedOverlay}
      </>
    );
  }

  // Default Home Page — redesigned around Corporate Finance & CFO Governance
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        onOpenConsult={() => handleOpenConsult()}
        onOpenTools={() => openToolsView('dcf')}
      />

      <main className="flex-1">
        <HeroSection
          onJumpToHealthCheckup={() => scrollToId('kham-suc-khoe')}
          onJumpToAccounting={() => scrollToId('bao-cao-tai-chinh')}
          onJumpToPhilosophy={() => scrollToId('phuong-huong')}
          onOpenTools={() => openToolsView('dcf')}
          onOpenConsult={() => handleOpenConsult()}
        />

        <PhilosophySection
          principles={allPrinciples}
          onJumpToHealthCheckup={() => scrollToId('kham-suc-khoe')}
          onOpenSharePage={() => navigateToView('philosophy')}
        />

        <CorporateSolutions
          onOpenConsult={handleOpenConsult}
          onJumpToValuation={() => openToolsView('dcf', 'dinh-gia')}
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
            openToolsView('liquidity', 'dinh-gia');
          }}
        />

        <FinancialHealthCheckupSection
          entries={journalEntries}
          onOpenConsult={handleOpenConsult}
          onJumpToAccounting={() => scrollToId('bao-cao-tai-chinh')}
        />

        <MarketToolsGateway onOpenTools={openToolsView} />

        <ResearchSection
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={handleToggleBookmark}
        />
      </main>

      <Footer
        onOpenConsult={() => handleOpenConsult()}
        onOpenPhilosophyShare={() => navigateToView('philosophy')}
        onOpenTools={() => openToolsView('dcf')}
      />

      {sharedOverlay}
    </div>
  );
}
