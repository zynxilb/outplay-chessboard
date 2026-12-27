import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import { Globe, History, PenTool, Settings2, SlidersHorizontal } from 'lucide-react';
import {
  clearShapesForCurrentPly,
  createGameState,
  exportPgn,
  getCapturedPieces,
  getCurrentFen,
  getLastMoveKeys,
  getLegalDests,
  getShapesForCurrentPly,
  getStatusInfo,
  goToLatest,
  goToPly,
  importFen,
  importPgn,
  makeMove,
  needsPromotion,
  newGame,
  redoMove,
  removeShapeAt,
  resetToInitial,
  setShapesForCurrentPly,
  stepBackward,
  stepForward,
  undoMove,
} from './chess/gameEngine';
import { ChessBoard } from './components/ChessBoard';
import { AnalysisBottomBar } from './components/AnalysisBottomBar';
import {
  AnnotationControls,
  BoardSettingsPanel,
} from './components/BoardControls';
import { MoveAnalysisCard } from './components/MoveAnalysisCard';
import { MoveHistory } from './components/MoveHistory';
import { PositionControls } from './components/PositionControls';
import { TRANSLATIONS } from './i18n/translations';
import type {
  AnnotationBrush,
  BoardSettings,
  GameStateSnapshot,
  Language,
  PendingPromotion,
  PromotionPieceSymbol,
  SamplePosition,
} from './types/chess';
import { playChessSound } from './utils/sound';

type WorkbenchTab = 'moves' | 'position' | 'annotations' | 'settings';

export default function App() {
  const [language, setLanguage] = useState<Language>('ar');
  const [game, setGame] = useState<GameStateSnapshot>(() => createGameState());
  const [orientation, setOrientation] = useState<cg.Color>('white');
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('moves');
  const [drawMode, setDrawMode] = useState(false);
  const [activeBrush, setActiveBrush] = useState<AnnotationBrush>('green');
  const [boardSyncNonce, setBoardSyncNonce] = useState(0);
  const [settings, setSettings] = useState<BoardSettings>({
    theme: 'walnut',
    coordinates: 'outside',
    showLegalDests: true,
    highlightLastMove: true,
    animationEnabled: true,
    soundEnabled: true,
  });

  const t = TRANSLATIONS[language];

  // Keep <html lang dir> synchronized with active language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const currentFen = useMemo(() => getCurrentFen(game), [game]);
  const lastMove = useMemo(() => getLastMoveKeys(game), [game]);
  const dests = useMemo(() => getLegalDests(currentFen), [currentFen]);
  const status = useMemo(() => getStatusInfo(currentFen), [currentFen]);
  const shapes = useMemo(() => getShapesForCurrentPly(game), [game]);
  const captured = useMemo(() => getCapturedPieces(currentFen), [currentFen]);
  const currentPgn = useMemo(() => exportPgn(game), [game]);
  const activeMove = useMemo(
    () =>
      game.viewIndex >= 0 && game.viewIndex < game.moves.length
        ? game.moves[game.viewIndex]
        : null,
    [game.moves, game.viewIndex],
  );
  const isViewingPast = game.moves.length > 0 && game.viewIndex < game.moves.length - 1;

  const commitMove = useCallback(
    (from: cg.Key, to: cg.Key, promotion?: PromotionPieceSymbol) => {
      const result = makeMove(game, { from, to, promotion });
      if (!result.ok) {
        if (result.error === 'illegal_move') {
          playChessSound('illegal', settings.soundEnabled);
          setBoardSyncNonce((n) => n + 1);
        }
        return;
      }

      setGame(result.state);
      const nextMove = result.move;
      if (nextMove.isCheckmate || nextMove.isStalemate || nextMove.isDraw) {
        playChessSound('gameover', settings.soundEnabled);
      } else if (nextMove.isCheck) {
        playChessSound('check', settings.soundEnabled);
      } else if (nextMove.san === 'O-O' || nextMove.san === 'O-O-O') {
        playChessSound('castle', settings.soundEnabled);
      } else if (nextMove.captured) {
        playChessSound('capture', settings.soundEnabled);
      } else {
        playChessSound('move', settings.soundEnabled);
      }
    },
    [game, settings.soundEnabled],
  );

  const handleUserMove = useCallback(
    (orig: cg.Key, dest: cg.Key) => {
      if (needsPromotion(currentFen, orig, dest)) {
        setPendingPromotion({
          from: orig,
          to: dest,
          color: status.turnColor,
        });
        return;
      }
      commitMove(orig, dest);
    },
    [commitMove, currentFen, status.turnColor],
  );

  const handleSelectPromotion = useCallback(
    (piece: PromotionPieceSymbol) => {
      if (!pendingPromotion) return;
      const { from, to } = pendingPromotion;
      setPendingPromotion(null);
      commitMove(from, to, piece);
    },
    [commitMove, pendingPromotion],
  );

  const handleCancelPromotion = useCallback(() => {
    setPendingPromotion(null);
  }, []);

  const handleShapesChange = useCallback((updatedShapes: DrawShape[]) => {
    setGame((prev) => setShapesForCurrentPly(prev, updatedShapes));
  }, []);

  const handleNewGame = useCallback(() => {
    setPendingPromotion(null);
    setGame(newGame());
  }, []);

  const handleResetPosition = useCallback(() => {
    setPendingPromotion(null);
    setGame((prev) => resetToInitial(prev));
  }, []);

  const handleUndo = useCallback(() => {
    setPendingPromotion(null);
    setGame((prev) => undoMove(prev));
  }, []);

  const handleRedo = useCallback(() => {
    setPendingPromotion(null);
    setGame((prev) => redoMove(prev));
  }, []);

  const handleFlipBoard = useCallback(() => {
    setOrientation((prev) => (prev === 'white' ? 'black' : 'white'));
  }, []);

  const handleImportFen = useCallback((fen: string) => {
    const res = importFen(fen);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    setPendingPromotion(null);
    setGame(res.state);
    return { ok: true };
  }, []);

  const handleImportPgn = useCallback((pgn: string) => {
    const res = importPgn(pgn);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    setPendingPromotion(null);
    setGame(res.state);
    return { ok: true };
  }, []);

  const handleLoadSample = useCallback((sample: SamplePosition) => {
    const res = importFen(sample.fen);
    if (!res.ok) return;
    setPendingPromotion(null);
    setGame(res.state);
    if (sample.orientation) {
      setOrientation(sample.orientation);
    }
  }, []);

  // Keyboard shortcuts for move history navigation & board flip
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (pendingPromotion) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setGame((prev) => (language === 'ar' ? stepForward(prev) : stepBackward(prev)));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setGame((prev) => (language === 'ar' ? stepBackward(prev) : stepForward(prev)));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setGame((prev) => goToPly(prev, -1));
      } else if (e.key === 'End') {
        e.preventDefault();
        setGame((prev) => goToLatest(prev));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFlipBoard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlipBoard, language, pendingPromotion]);

  const tabItems: { id: WorkbenchTab; label: string; icon: typeof History }[] = [
    { id: 'moves', label: t.tabs.moves, icon: History },
    { id: 'position', label: t.tabs.position, icon: SlidersHorizontal },
    { id: 'annotations', label: t.tabs.annotations, icon: PenTool },
    { id: 'settings', label: t.tabs.settings, icon: Settings2 },
  ];

  const contentDir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <div className="min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col bg-[#121417] text-[#EEF1F4]">
      {/* Compact Top Bar */}
      <header className="shrink-0 border-b border-white/8 bg-[#15181C]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 h-14">
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-[#2DBE6C] shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5 3h6v6H5V3zm8 0h6v6h-6V3zM5 11h6v6H5v-6zm8 8v-6h6v6h-6zm-8 0v-2h6v2H5z" opacity="0.25" />
              <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h2a1 1 0 0 1 1 1v2h-2v2.5c2.28 1.07 3.75 3.19 3.96 5.5H19a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h1.04c.21-2.31 1.68-4.43 3.96-5.5V10H8V8a1 1 0 0 1 1-1h2V5.73A2 2 0 0 1 12 2z" />
            </svg>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#EEF1F4] whitespace-nowrap">
              {t.appName}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline font-mono-tabular text-xs text-[#8B95A5]" dir="ltr">
              {game.moves.length > 0
                ? `${Math.min(game.viewIndex + 1, game.moves.length)}/${game.moves.length}`
                : '0/0'}
            </span>
            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              data-testid="btn-language-toggle"
              aria-label={t.langToggleAria}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-[#2DBE6C]" />
              <span>{t.langToggle}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Left = Chessboard (~58%), Right = 3-Zone Analysis Sidebar (~42%) */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 lg:min-h-0 px-3 sm:px-5 py-3 sm:py-4 lg:py-3">
        <div
          dir="ltr"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:h-full lg:min-h-0 items-start lg:items-stretch gap-5"
        >
          {/* Left Section: Dominant Centered Square Chessboard */}
          <section className="flex flex-col items-center justify-center min-w-0 lg:h-full lg:min-h-0">
            <ChessBoard
              fen={currentFen}
              orientation={orientation}
              status={status}
              dests={dests}
              lastMove={lastMove}
              settings={settings}
              shapes={shapes}
              drawMode={drawMode}
              activeBrush={activeBrush}
              pendingPromotion={pendingPromotion}
              syncNonce={boardSyncNonce}
              t={t}
              dir={contentDir}
              onUserMove={handleUserMove}
              onSelectPromotion={handleSelectPromotion}
              onCancelPromotion={handleCancelPromotion}
              onShapesChange={handleShapesChange}
              capturedByWhite={captured.capturedByWhite}
              capturedByBlack={captured.capturedByBlack}
              materialDiff={captured.materialDiff}
            />
          </section>

          {/* Right Section: 3-Area Analysis Sidebar (Explanation -> Move List -> Eval & Navigation) */}
          <aside
            dir={contentDir}
            className="w-full min-w-0 lg:h-full lg:min-h-0 flex flex-col gap-2.5"
          >
            {/* Compact Utility Section Switcher */}
            <nav
              className="shrink-0 grid grid-cols-4 rounded-xl border border-white/10 bg-[#1A1D22] p-1 gap-1"
              aria-label="Workbench sections"
            >
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`tab-${tab.id}`}
                    aria-pressed={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-lg py-1.5 px-1.5 sm:px-2 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                      active
                        ? 'bg-[#252A32] text-[#EEF1F4] shadow-sm'
                        : 'text-[#8B95A5] hover:text-[#CBD2DC] hover:bg-white/5'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#2DBE6C]' : ''}`} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Area A (Top) + Area B (Middle) */}
            {activeTab === 'moves' ? (
              <div className="flex flex-1 min-h-0 flex-col gap-2.5">
                <MoveAnalysisCard
                  activeMove={activeMove}
                  status={status}
                  materialDiff={captured.materialDiff}
                  isViewingPast={isViewingPast}
                  language={language}
                  t={t}
                  onReturnToLatest={() => setGame((prev) => goToLatest(prev))}
                />

                <div className="flex-1 lg:min-h-0">
                  <MoveHistory
                    moves={game.moves}
                    viewIndex={game.viewIndex}
                    language={language}
                    t={t}
                    onSelectPly={(ply) => setGame((prev) => goToPly(prev, ply))}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 lg:min-h-0 lg:overflow-y-auto chess-scroll rounded-xl border border-white/10 bg-[#1A1D22] p-4">
                {activeTab === 'position' && (
                  <PositionControls
                    currentFen={currentFen}
                    currentPgn={currentPgn}
                    t={t}
                    onImportFen={handleImportFen}
                    onImportPgn={handleImportPgn}
                    onLoadSample={handleLoadSample}
                  />
                )}

                {activeTab === 'annotations' && (
                  <AnnotationControls
                    shapes={shapes}
                    drawMode={drawMode}
                    activeBrush={activeBrush}
                    t={t}
                    onToggleDrawMode={() => setDrawMode((prev) => !prev)}
                    onSelectBrush={setActiveBrush}
                    onRemoveShape={(idx) => setGame((prev) => removeShapeAt(prev, idx))}
                    onClearShapes={() => setGame((prev) => clearShapesForCurrentPly(prev))}
                  />
                )}

                {activeTab === 'settings' && (
                  <BoardSettingsPanel
                    settings={settings}
                    t={t}
                    onUpdateSettings={(patch) =>
                      setSettings((prev) => ({ ...prev, ...patch }))
                    }
                  />
                )}
              </div>
            )}

            {/* Area C (Bottom): Material Evaluation + Move Navigation + Board Actions */}
            <AnalysisBottomBar
              materialDiff={captured.materialDiff}
              viewIndex={game.viewIndex}
              totalMoves={game.moves.length}
              canUndo={game.moves.length > 0}
              canRedo={game.redoStack.length > 0}
              hasMoves={game.moves.length > 0}
              language={language}
              t={t}
              onFirst={() => setGame((prev) => goToPly(prev, -1))}
              onPrev={() => setGame((prev) => stepBackward(prev))}
              onNext={() => setGame((prev) => stepForward(prev))}
              onLast={() => setGame((prev) => goToLatest(prev))}
              onNewGame={handleNewGame}
              onResetPosition={handleResetPosition}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onFlipBoard={handleFlipBoard}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
