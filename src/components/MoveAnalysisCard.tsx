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
  isViewingPast: boolean;
  language: Language;
  t: TranslationBundle;
  onReturnToLatest: () => void;
}

const CATEGORY_STYLE: Record<MoveCategory, string> = {
  initial: 'bg-[#1D2029] text-white',
  standard: 'bg-[#0097A7] text-white',
  castle: 'bg-[#0097A7] text-white',
  capture: 'bg-[#0097A7] text-white',
  promotion: 'bg-[#0097A7] text-white',
  check: 'bg-[#E53034] text-white',
  checkmate: 'bg-[#B91C1C] text-white',
  stalemate: 'bg-[#374151] text-white',
  draw: 'bg-[#374151] text-white',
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
      className="shrink-0 rounded-[20px] bg-white px-5 py-4 text-[#14151A] shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
    >
      {/* Top Pill Row: Colored Category Pill + Dark Move Title Pill */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          data-testid="analysis-move-category"
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold whitespace-nowrap ${CATEGORY_STYLE[category]}`}
        >
          {category === 'checkmate' ? (
            <Crown className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          ) : category === 'check' ? (
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          ) : category === 'promotion' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          ) : (
            <Info className="h-3.5 w-3.5 shrink-0 opacity-90" strokeWidth={2} />
          )}
          <span>{categoryLabel}</span>
        </span>

        <h1
          data-testid="analysis-move-title"
          dir={activeMove ? 'ltr' : undefined}
          className="font-mono-tabular inline-flex items-center rounded-full bg-[#14151A] px-3.5 py-1 text-xs font-bold text-white whitespace-nowrap [unicode-bidi:isolate]"
        >
          {moveTitle}
        </h1>

        <span className="text-xs font-medium text-[#14151A]/55 whitespace-nowrap">
          {sideLabel}
        </span>
      </div>

      {/* Natural Arabic Explanation: 15px with 1.8 line-height */}
      <p
        data-testid="analysis-move-summary"
        className="mt-3 text-[15px] font-medium leading-[1.8] text-[#14151A]"
      >
        {summary}
      </p>

      {/* Secondary Context: Tactical warning or quiet outline return-to-latest button */}
      {(tacticalWarning || isViewingPast) && (
        <div className="mt-3 space-y-2 border-t border-black/10 pt-2.5">
          {tacticalWarning ? (
            <div
              className={`flex min-w-0 items-center gap-1.5 text-xs font-semibold ${
                status.outcome === 'checkmate' || status.outcome === 'check'
                  ? 'text-[#C81E23]'
                  : 'text-[#14151A]/75'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{tacticalWarning}</span>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-[#14151A]/60">
              {t.viewingHistoryNotice}
            </p>
          )}

          {isViewingPast && (
            <button
              type="button"
              onClick={onReturnToLatest}
              data-testid="return-to-latest"
              className="inline-flex w-full min-h-[38px] lg:min-h-[34px] items-center justify-center gap-1.5 rounded-full border border-black/15 bg-transparent px-3.5 py-1.5 text-xs font-semibold text-[#14151A]/85 transition-colors hover:bg-black/[0.05] hover:text-[#14151A] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E53034]"
            >
              <CornerDownLeft className="h-3.5 w-3.5 text-[#14151A]/60" strokeWidth={1.75} />
              <span>{t.returnToLatest}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
