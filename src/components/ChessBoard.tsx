import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import { ChessgroundAdapter } from './ChessgroundAdapter';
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
}

function MiniPieceSvg({ piece, capturedColor }: { piece: string; capturedColor: 'w' | 'b' }) {
  const fill = capturedColor === 'w' ? '#e5e7eb' : '#9aa4b2';
  const stroke = capturedColor === 'w' ? '#1f2937' : '#111315';

  switch (piece) {
    case 'q':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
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
    <div className="flex min-h-[28px] min-w-0 items-center justify-between gap-2 px-1 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 shrink-0 rounded-sm border ${
            sideColor === 'w'
              ? 'border-white/40 bg-[#EAECEF]'
              : 'border-white/25 bg-[#1B1F24]'
          }`}
          aria-hidden="true"
        />
        <span className={`shrink-0 font-medium ${isTurn ? 'text-[#EEF1F4]' : 'text-[#8B95A5]'}`}>
          {sideName}
        </span>
        <div className="flex flex-wrap items-center gap-0.5 leading-none" dir="ltr">
          {pieces.map((p, idx) => (
            <MiniPieceSvg key={`${p}-${idx}`} piece={p} capturedColor={capturedColor} />
          ))}
        </div>
      </div>
      {advantage > 0 && (
        <span className="font-mono-tabular shrink-0 text-xs font-medium text-[#2DBE6C]" dir="ltr">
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
}: ChessBoardProps) {
  const themeClass = `cg-theme-${settings.theme}`;
  const coordClass =
    settings.coordinates === 'outside'
      ? 'cg-coords-outside pt-3.5 pr-3.5 pb-7 pl-7'
      : settings.coordinates === 'inside'
        ? 'cg-coords-inside p-2.5'
        : 'p-2.5';

  const statusText = formatStatusText(status.outcome, status.turn, status.winner, t);
  const topColor = orientation === 'white' ? 'b' : 'w';
  const bottomColor = orientation === 'white' ? 'w' : 'b';

  const topPieces = topColor === 'w' ? capturedByWhite : capturedByBlack;
  const bottomPieces = bottomColor === 'w' ? capturedByWhite : capturedByBlack;
  const topAdv = topColor === 'w' ? materialDiff : -materialDiff;
  const bottomAdv = bottomColor === 'w' ? materialDiff : -materialDiff;

  const boardMeasureClass =
    'w-full max-w-[min(94vw,640px)] lg:w-[min(100%,calc(100dvh-164px))] lg:max-w-[740px]';

  return (
    <div dir={dir} className="flex flex-col items-center w-full">
      {/* Compact status bar above the board */}
      <div className={`mb-2 flex ${boardMeasureClass} flex-wrap items-center justify-between gap-2 px-1`}>
        <div
          data-testid="game-status-text"
          className={`flex shrink-0 items-center gap-2 text-sm font-semibold whitespace-nowrap ${
            status.outcome === 'checkmate'
              ? 'text-[#F87171]'
              : status.outcome === 'check'
                ? 'text-[#FBBF24]'
                : status.isGameOver
                  ? 'text-[#FBBF24]'
                  : 'text-[#EEF1F4]'
          }`}
        >
          <span>{statusText}</span>
        </div>
        <CapturedStrip
          pieces={topPieces}
          advantage={topAdv}
          sideColor={topColor}
          sideName={topColor === 'w' ? t.whiteName : t.blackName}
          isTurn={!status.isGameOver && status.turn === topColor}
        />
      </div>

      {/* Main Chessground Square Container */}
      <div
        data-testid="chessboard-shell"
        data-check-square={status.checkedKingSquare ?? ''}
        className={`relative ${boardMeasureClass} aspect-square rounded-xl border border-white/10 bg-[#1A1D22] shadow-[0_18px_48px_rgba(0,0,0,0.48)] ${themeClass} ${coordClass} cg-board-shell`}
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

      {/* Bottom player material & turn strip */}
      <div className={`mt-2 flex ${boardMeasureClass} flex-wrap items-center justify-between gap-2 px-1`}>
        <CapturedStrip
          pieces={bottomPieces}
          advantage={bottomAdv}
          sideColor={bottomColor}
          sideName={bottomColor === 'w' ? t.whiteName : t.blackName}
          isTurn={!status.isGameOver && status.turn === bottomColor}
        />
        <span className="text-xs text-[#7D8796] whitespace-nowrap">
          {orientation === 'white' ? t.settings.whiteBottom : t.settings.blackBottom}
        </span>
      </div>
    </div>
  );
}
