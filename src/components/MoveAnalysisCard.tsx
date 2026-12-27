import {
  AlertTriangle,
  CheckCircle2,
  CornerDownLeft,
  Crown,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { classifyMove, formatMoveTitle, type MoveCategory } from '../chess/moveAnalysis';
import type { TranslationBundle } from '../i18n/translations';
import type { GameMoveRecord, GameStatusInfo, Language } from '../types/chess';

interface MoveAnalysisCardProps {
  activeMove: GameMoveRecord | null;
  status: GameStatusInfo;
  materialDiff: number;
  isViewingPast: boolean;
  language: Language;
  t: TranslationBundle;
  onReturnToLatest: () => void;
}

const CATEGORY_STYLE: Record<MoveCategory, string> = {
  initial: 'text-[#8B95A5]',
  standard: 'text-[#CBD2DC]',
  castle: 'text-[#60A5FA]',
  capture: 'text-[#F5C76B]',
  promotion: 'text-[#34D399]',
  check: 'text-[#FBBF24]',
  checkmate: 'text-[#F87171]',
  stalemate: 'text-[#FBBF24]',
  draw: 'text-[#FBBF24]',
};

function buildExplanationText(
  move: GameMoveRecord | null,
  status: GameStatusInfo,
  language: Language,
  t: TranslationBundle,
): string {
  if (!move) {
    return t.analysis.initialSummary;
  }

  const pieceName =
    t.analysis.pieces[(move.piece as keyof typeof t.analysis.pieces) || 'p'] ??
    t.analysis.pieces.p;
  const actor = move.color === 'w' ? t.whiteName : t.blackName;

  if (move.san === 'O-O') {
    return t.analysis.summaryCastleShort;
  }
  if (move.san === 'O-O-O') {
    return t.analysis.summaryCastleLong;
  }

  const route =
    language === 'ar'
      ? `حرك ${actor} ${pieceName} من ${move.from} إلى ${move.to}.`
      : `${actor} moved ${pieceName} from ${move.from} to ${move.to}.`;

  if (move.promotion) {
    const promoLabel = t.promotion.pieces[move.promotion];
    return language === 'ar'
      ? `${route} تمت الترقية إلى ${promoLabel}. ${t.analysis.summaryPromotion}`
      : `${route} Promoted to ${promoLabel}. ${t.analysis.summaryPromotion}`;
  }

  if (move.captured) {
    const capName =
      t.analysis.pieces[(move.captured as keyof typeof t.analysis.pieces) || 'p'] ??
      t.analysis.pieces.p;
    return language === 'ar'
      ? `${route} التقط ${capName}. ${t.analysis.summaryCapture}`
      : `${route} Captured ${capName}. ${t.analysis.summaryCapture}`;
  }

  if (move.isCheck) {
    return language === 'ar'
      ? `${route} تهديد مباشر للملك (${status.legalMovesCount} ردود قانونية متاحة).`
      : `${route} Direct check (${status.legalMovesCount} legal replies available).`;
  }

  return `${route} ${t.analysis.summaryStandard}`;
}

export function MoveAnalysisCard({
  activeMove,
  status,
  materialDiff,
  isViewingPast,
  language,
  t,
  onReturnToLatest,
}: MoveAnalysisCardProps) {
  const category = classifyMove(activeMove, status);
  const categoryLabel = t.analysis.categories[category];
  const moveTitle = activeMove ? formatMoveTitle(activeMove) : t.analysis.initialTitle;
  const sideLabel = activeMove
    ? activeMove.color === 'w'
      ? t.whiteName
      : t.blackName
    : status.turn === 'w'
      ? t.turnWhite
      : t.turnBlack;

  const materialText =
    materialDiff === 0
      ? '0'
      : materialDiff > 0
        ? `+${materialDiff}`
        : `${materialDiff}`;

  const summary = buildExplanationText(activeMove, status, language, t);

  const tacticalWarning =
    status.outcome === 'checkmate'
      ? t.analysis.tacticalMateWarning
      : status.outcome === 'check'
        ? t.analysis.tacticalCheckWarning
        : status.isGameOver
          ? t.analysis.tacticalDrawWarning
          : null;

  return (
    <section
      data-testid="move-analysis-card"
      aria-label={t.analysis.cardTitle}
      className="shrink-0 rounded-xl border border-white/10 bg-[#1A1D22] px-3.5 py-3 shadow-sm"
    >
      {/* Card Header: Move Title + Metadata + Material Delta */}
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span
            data-testid="analysis-move-title"
            dir={activeMove ? 'ltr' : undefined}
            className="font-mono-tabular inline-block [unicode-bidi:isolate] text-base font-bold text-[#EEF1F4] whitespace-nowrap"
          >
            {moveTitle}
          </span>
          <span className="text-xs text-[#7D8796]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-medium text-[#B8C1CE] whitespace-nowrap">
            {sideLabel}
          </span>
          <span className="text-xs text-[#7D8796]" aria-hidden="true">
            ·
          </span>
          <span
            data-testid="analysis-move-category"
            className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${CATEGORY_STYLE[category]}`}
          >
            {category === 'checkmate' ? (
              <Crown className="h-3.5 w-3.5 shrink-0" />
            ) : category === 'check' ? (
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            ) : category === 'promotion' ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Info className="h-3.5 w-3.5 shrink-0 opacity-75" />
            )}
            <span>{categoryLabel}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#8B95A5]">
          <span className="hidden sm:inline">{t.analysis.materialLabel}:</span>
          <span
            dir="ltr"
            data-testid="analysis-material-score"
            className={`font-mono-tabular font-semibold ${
              materialDiff > 0
                ? 'text-[#5EE094]'
                : materialDiff < 0
                  ? 'text-[#F5C76B]'
                  : 'text-[#CBD2DC]'
            }`}
          >
            {materialText}
          </span>
        </div>
      </div>

      {/* Natural Explanation */}
      <p
        data-testid="analysis-move-summary"
        className="mt-1.5 text-xs leading-relaxed text-[#B8C1CE]"
      >
        {summary}
      </p>

      {/* Secondary Context: Tactical warning or Historical preview action */}
      {(tacticalWarning || isViewingPast) && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2">
          {tacticalWarning ? (
            <div
              className={`flex min-w-0 items-center gap-1.5 text-[11px] font-medium ${
                status.outcome === 'checkmate' ? 'text-[#F87171]' : 'text-[#FBBF24]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tacticalWarning}</span>
            </div>
          ) : (
            <span className="text-[11px] text-[#F5C76B] truncate">
              {t.viewingHistoryNotice}
            </span>
          )}

          {isViewingPast && (
            <button
              type="button"
              onClick={onReturnToLatest}
              data-testid="return-to-latest"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#D99B26] px-2 py-1 text-[11px] font-semibold text-[#121417] transition-colors hover:bg-[#E7AA34] whitespace-nowrap"
            >
              <CornerDownLeft className="h-3 w-3" />
              <span>{t.returnToLatest}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
