import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import { ArrowRight, History, PenTool, Settings2, SlidersHorizontal } from 'lucide-react';
import { getClassificationLabel, getMoveClassification } from './chess/classification';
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
  const language: Language = 'ar';
  const [game, setGame] = useState<GameStateSnapshot>(() => createGameState());
  const [orientation, setOrientation] = useState<cg.Color>('white');
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('moves');
  const [drawMode, setDrawMode] = useState(false);
  const [activeBrush, setActiveBrush] = useState<AnnotationBrush>('green');
  const [boardSyncNonce, setBoardSyncNonce] = useState(0);
  const [settings, setSettings] = useState<BoardSettings>({
    theme: 'walnut',
    coordinates: 'inside',
    showLegalDests: true,
    highlightLastMove: true,
    animationEnabled: true,
    soundEnabled: true,
  });

  const t = TRANSLATIONS.ar;

  // Keep <html lang="ar" dir="rtl"> synchronized
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);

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
  const activeClassification = useMemo(
    () =>
      game.viewIndex >= 0
        ? getMoveClassification(game.moves, game.viewIndex, game.initialFen)
        : undefined,
    [game.initialFen, game.moves, game.viewIndex],
  );
  const boardBadge = useMemo(
    () =>
      activeMove && activeClassification
        ? {
            square: activeMove.to,
            classification: activeClassification,
            label: getClassificationLabel(activeClassification, language),
            key: `${activeMove.ply}-${activeMove.to}-${activeClassification}`,
          }
        : null,
    [activeClassification, activeMove, language],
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

  const handleBackToDashboard = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    if (window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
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

  const contentDir = 'rtl' as const;

  return (
    <div className="min-h-dvh lg:h-dvh lg:min-h-0 flex flex-col bg-[#080808] text-white">
      {/* Full-Viewport Analysis Workspace: Left = Dominant Chessboard (~63%), Right = Compact Sidebar (~37%) */}
      <main className="w-full flex-1 min-w-0 lg:h-full lg:min-h-0 px-2.5 sm:px-4 py-2.5 lg:py-2">
        <div
          dir="ltr"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,63fr)_minmax(0,37fr)] lg:h-full lg:min-h-0 items-start lg:items-stretch gap-3.5 lg:gap-4"
        >
          {/* Left Section: Massive Centered Square Chessboard with Subtle Dark Vignette */}
          <section className="board-vignette-stage flex flex-col items-center justify-center min-w-0 lg:h-full lg:min-h-0 rounded-[16px]">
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
              classificationBadge={boardBadge}
            />
          </section>

          {/* Right Section: OUTPLAY Side Panel matching Game Review reference (#0B0C10) */}
          <aside
            dir={contentDir}
            className="w-full min-w-0 lg:h-full lg:min-h-0 flex flex-col gap-4 rounded-[16px] border border-white/[0.06] bg-[#0B0C10] p-5 lg:overflow-hidden"
          >
            {/* Panel Header: Compact Tabs (right) + Quiet Return to Dashboard link (left) */}
            <header className="shrink-0 flex items-center justify-between gap-2">
              {/* Compact Icon-Only Segmented Tabs */}
              <nav
                className="shrink-0 inline-flex w-fit items-center gap-1 rounded-[10px] bg-white/[0.04] p-1"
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
                      aria-label={tab.label}
                      title={tab.label}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                        active
                          ? 'bg-white/[0.12] text-white'
                          : 'text-white/55 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    </button>
                  );
                })}
              </nav>

              <a
                href="/"
                data-testid="btn-back-dashboard"
                onClick={handleBackToDashboard}
                title={t.backToDashboard}
                className="min-w-0 inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E53034]"
              >
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{t.backToDashboard}</span>
              </a>
            </header>

            {/* Main Panel Body: Separated by spacing & hairline dividers only (no nested cards) */}
            {activeTab === 'moves' ? (
              <div className="flex flex-1 min-h-0 flex-col gap-5">
                <MoveAnalysisCard
                  activeMove={activeMove}
                  status={status}
                  isViewingPast={isViewingPast}
                  language={language}
                  t={t}
                  onReturnToLatest={() => setGame((prev) => goToLatest(prev))}
                  classification={activeClassification}
                />

                <div className="flex-1 min-h-0">
                  <MoveHistory
                    moves={game.moves}
                    viewIndex={game.viewIndex}
                    language={language}
                    t={t}
                    onSelectPly={(ply) => setGame((prev) => goToPly(prev, ply))}
                    initialFen={game.initialFen}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto chess-scroll border-t border-white/[0.06] pt-5 pe-1">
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

            {/* Area C (Bottom): Material Evaluation + Segmented Nav + Ghost Actions + Primary CTA */}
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
              onOpenSettings={() => setActiveTab('settings')}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
