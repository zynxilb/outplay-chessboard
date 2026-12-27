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
  t: TranslationBundle;
  onUserMove: (orig: cg.Key, dest: cg.Key) => void;
  onSelectPromotion: (piece: PromotionPieceSymbol) => void;
  onCancelPromotion: () => void;
  onShapesChange: (shapes: DrawShape[]) => void;
  capturedByWhite: string[];
  capturedByBlack: string[];
  materialDiff: number;
}

const PIECE_UNICODE_GLYPH: Record<string, string> = {
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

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
        <div className="flex flex-wrap items-center gap-0.5 text-sm leading-none text-[#9BA5B4]" dir="ltr">
          {pieces.map((p, idx) => (
            <span key={`${p}-${idx}`} aria-hidden="true">
              {PIECE_UNICODE_GLYPH[p] || ''}
            </span>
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
  t,
  onUserMove,
  onSelectPromotion,
  onCancelPromotion,
  onShapesChange,
  capturedByWhite,
  capturedByBlack,
  materialDiff,
}: ChessBoardProps) {
  const themeClass = `cg-theme-${settings.theme}`;
  const coordClass =
    settings.coordinates === 'outside'
      ? 'cg-coords-outside p-6'
      : settings.coordinates === 'inside'
        ? 'cg-coords-inside p-2'
        : 'p-2';

  const statusText = formatStatusText(status.outcome, status.turn, status.winner, t);
  const topColor = orientation === 'white' ? 'b' : 'w';
  const bottomColor = orientation === 'white' ? 'w' : 'b';

  const topPieces = topColor === 'w' ? capturedByWhite : capturedByBlack;
  const bottomPieces = bottomColor === 'w' ? capturedByWhite : capturedByBlack;
  const topAdv = topColor === 'w' ? materialDiff : -materialDiff;
  const bottomAdv = bottomColor === 'w' ? materialDiff : -materialDiff;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Compact status bar above the board */}
      <div className="mb-2.5 flex w-full max-w-[min(94vw,640px)] lg:max-w-[min(72vh,640px)] flex-wrap items-center justify-between gap-2 px-1">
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
        className={`relative w-full max-w-[min(94vw,640px)] lg:max-w-[min(72vh,640px)] aspect-square rounded-xl border border-white/10 bg-[#1A1D22] shadow-[0_16px_44px_rgba(0,0,0,0.45)] ${themeClass} ${coordClass} cg-board-shell`}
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
      <div className="mt-2.5 flex w-full max-w-[min(94vw,640px)] lg:max-w-[min(72vh,640px)] flex-wrap items-center justify-between gap-2 px-1">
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
