import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import { ChessgroundAdapter, type BoardClassificationBadge } from './ChessgroundAdapter';
import { PromotionDialog } from './PromotionDialog';
import type {
  AnnotationBrush,
  BoardSettings,
  GameStatusInfo,
  PendingPromotion,
  PromotionPieceSymbol,
} from '../types/chess';
import { formatStatusText, type TranslationBundle } from '../i18n/translations';

export interface ChessBoardProps {
  fen: string;
  orientation: cg.Color;
  status: GameStatusInfo;
  dests: cg.Dests;
  lastMove?: cg.Key[];
  settings: BoardSettings;
  shapes: DrawShape[];
  drawMode: boolean;
  activeBrush: AnnotationBrush;
  pendingPromotion: PendingPromotion | null;
  syncNonce: number;
  t: TranslationBundle;
  onUserMove: (orig: cg.Key, dest: cg.Key) => void;
  onSelectPromotion: (piece: PromotionPieceSymbol) => void;
  onCancelPromotion: () => void;
  onShapesChange: (shapes: DrawShape[]) => void;
  capturedByWhite: string[];
  capturedByBlack: string[];
  materialDiff: number;
  dir?: 'rtl' | 'ltr';
  classificationBadge?: BoardClassificationBadge | null;
}

function MiniPieceSvg({ piece, capturedColor }: { piece: string; capturedColor: 'w' | 'b' }) {
  const fill = capturedColor === 'w' ? '#ECE0D1' : '#18181D';
  const stroke = capturedColor === 'w' ? '#0F1015' : '#ECE0D1';

  switch (piece) {
    case 'q':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M4 18h16v2H4v-2zm1-2L3 7l4.5 4L12 5l4.5 6L21 7l-2 9H5z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'r':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M5 18h14v2H5v-2zm2-2v-7L5 7V4h3v2h2.5V4h3v2H16V4h3v3l-2 2v7H7z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'b':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M6 18h12v2H6v-2zm6-14a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-4 12c0-4 2-7 4-8 2 1 4 4 4 8H8z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'n':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M6 18h12v2H6v-2zm2-2c0-3 2-5 4-6l-3-1 2-4 3-1 2 2c2 2 2 6 1 10H8z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
          <path
            d="M7 18h10v2H7v-2zm5-13a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm-3.5 11c.5-2.8 1.8-4.5 3.5-5 1.7.5 3 2.2 3.5 5h-7z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function CapturedStrip({
  pieces,
  advantage,
  sideColor,
  sideName,
  isTurn,
}: {
  pieces: string[];
  advantage: number;
  sideColor: 'w' | 'b';
  sideName: string;
  isTurn: boolean;
}) {
  const capturedColor: 'w' | 'b' = sideColor === 'w' ? 'b' : 'w';

  return (
    <div className="flex h-7 min-w-0 flex-1 items-center justify-between gap-2 px-1 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-shadow ${
            sideColor === 'w'
              ? 'border-white/40 bg-[#ECE0D1] text-[#0F1015]'
              : 'border-white/25 bg-[#6B5B73] text-white'
          } ${isTurn ? 'ring-2 ring-[#E53034]' : ''}`}
          aria-hidden="true"
        >
          {sideColor === 'w' ? 'أ' : 'س'}
        </span>
        <span className={`shrink-0 font-medium ${isTurn ? 'text-white' : 'text-white/60'}`}>
          {sideName}
        </span>
        <div className="flex min-w-0 flex-nowrap items-center gap-0.5 overflow-hidden leading-none" dir="ltr">
          {pieces.map((p, idx) => (
            <MiniPieceSvg key={`${p}-${idx}`} piece={p} capturedColor={capturedColor} />
          ))}
        </div>
      </div>
      {advantage > 0 && (
        <span
          className="font-mono-tabular shrink-0 rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold text-[#ECE0D1]"
          dir="ltr"
        >
          +{advantage}
        </span>
      )}
    </div>
  );
}

export function ChessBoard({
  fen,
  orientation,
  status,
  dests,
  lastMove,
  settings,
  shapes,
  drawMode,
  activeBrush,
  pendingPromotion,
  syncNonce,
  t,
  onUserMove,
  onSelectPromotion,
  onCancelPromotion,
  onShapesChange,
  capturedByWhite,
  capturedByBlack,
  materialDiff,
  dir = 'rtl',
  classificationBadge,
}: ChessBoardProps) {
  const themeClass = `cg-theme-${settings.theme}`;
  const coordClass =
    settings.coordinates === 'outside'
      ? 'cg-coords-outside pt-1.5 pr-1.5 pb-5 pl-5'
      : settings.coordinates === 'inside'
        ? 'cg-coords-inside p-0'
        : 'p-0';

  const statusText = formatStatusText(status.outcome, status.turn, status.winner, t);
  const topColor = orientation === 'white' ? 'b' : 'w';
  const bottomColor = orientation === 'white' ? 'w' : 'b';

  const topPieces = topColor === 'w' ? capturedByWhite : capturedByBlack;
  const bottomPieces = bottomColor === 'w' ? capturedByWhite : capturedByBlack;
  const topAdv = topColor === 'w' ? materialDiff : -materialDiff;
  const bottomAdv = bottomColor === 'w' ? materialDiff : -materialDiff;

  const boardMeasureClass =
    'w-full lg:w-[min(100%,calc(100dvh-84px))] lg:max-w-none';

  return (
    <div dir={dir} className="flex flex-col items-center w-full">
      {/* Slim top player & status strip */}
      <div className={`mb-1 flex ${boardMeasureClass} h-7 items-center justify-between gap-2 px-0.5`}>
        <CapturedStrip
          pieces={topPieces}
          advantage={topAdv}
          sideColor={topColor}
          sideName={topColor === 'w' ? t.whiteName : t.blackName}
          isTurn={!status.isGameOver && status.turn === topColor}
        />
        <div
          data-testid="game-status-text"
          className={`flex min-w-0 shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
            status.outcome === 'checkmate' || status.outcome === 'check'
              ? 'bg-[#E53034] text-white'
              : status.isGameOver
                ? 'bg-white/[0.1] text-[#ECE0D1]'
                : 'bg-[#E53034]/20 text-white border border-[#E53034]/40'
          }`}
        >
          <span className="truncate">{statusText}</span>
        </div>
      </div>

      {/* Main Chessground Square Container */}
      <div
        data-testid="chessboard-shell"
        data-check-square={status.checkedKingSquare ?? ''}
        className={`relative ${boardMeasureClass} aspect-square rounded-[12px] border border-white/[0.08] bg-[#0F1015] shadow-[0_24px_60px_rgba(0,0,0,0.6)] ${themeClass} ${coordClass} cg-board-shell`}
      >
        <ChessgroundAdapter
          fen={fen}
          orientation={orientation}
          turnColor={status.turnColor}
          dests={dests}
          lastMove={lastMove}
          check={status.checkColor}
          coordinatesMode={settings.coordinates}
          showLegalDests={settings.showLegalDests}
          highlightLastMove={settings.highlightLastMove}
          animationEnabled={settings.animationEnabled}
          interactive={!status.isGameOver && !pendingPromotion}
          shapes={shapes}
          drawMode={drawMode}
          activeBrush={activeBrush}
          syncNonce={syncNonce}
          onUserMove={onUserMove}
          onShapesChange={onShapesChange}
          ariaLabel={t.boardAria}
          classificationBadge={classificationBadge}
        />

        {pendingPromotion && (
          <PromotionDialog
            color={pendingPromotion.color}
            t={t}
            onSelect={onSelectPromotion}
            onCancel={onCancelPromotion}
          />
        )}
      </div>

      {/* Slim bottom player material & turn strip */}
      <div className={`mt-1 flex ${boardMeasureClass} h-7 items-center justify-between gap-2 px-0.5`}>
        <CapturedStrip
          pieces={bottomPieces}
          advantage={bottomAdv}
          sideColor={bottomColor}
          sideName={bottomColor === 'w' ? t.whiteName : t.blackName}
          isTurn={!status.isGameOver && status.turn === bottomColor}
        />
      </div>
    </div>
  );
}
