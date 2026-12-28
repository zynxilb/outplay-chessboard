import { useEffect } from 'react';
import type * as cg from '@lichess-org/chessground/types';
import { X } from 'lucide-react';
import type { PromotionPieceSymbol } from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';

interface PromotionDialogProps {
  color: cg.Color;
  t: TranslationBundle;
  onSelect: (piece: PromotionPieceSymbol) => void;
  onCancel: () => void;
}

const PROMOTION_ORDER: PromotionPieceSymbol[] = ['q', 'r', 'b', 'n'];

function PieceSvg({ piece, color }: { piece: PromotionPieceSymbol; color: cg.Color }) {
  const isWhite = color === 'white';
  const fill = isWhite ? '#ffffff' : '#141619';
  const stroke = isWhite ? '#111315' : '#000000';
  const detailStroke = isWhite ? '#111315' : '#e5e7eb';

  switch (piece) {
    case 'q':
      return (
        <svg viewBox="0 0 45 45" className="w-11 h-11" aria-hidden="true">
          <g fill={fill} fillRule="evenodd" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.75" />
            <circle cx="14" cy="9" r="2.75" />
            <circle cx="22.5" cy="8" r="2.75" />
            <circle cx="31" cy="9" r="2.75" />
            <circle cx="39" cy="12" r="2.75" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" strokeLinecap="butt" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" strokeLinecap="butt" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detailStroke} />
          </g>
        </svg>
      );
    case 'r':
      return (
        <svg viewBox="0 0 45 45" className="w-11 h-11" aria-hidden="true">
          <g fill={fill} fillRule="evenodd" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5" strokeLinecap="butt" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" strokeLinecap="butt" strokeLinejoin="miter" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M11 14h23" fill="none" stroke={detailStroke} strokeLinejoin="miter" />
          </g>
        </svg>
      );
    case 'b':
      return (
        <svg viewBox="0 0 45 45" className="w-11 h-11" aria-hidden="true">
          <g fill="none" fillRule="evenodd" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <g fill={fill} strokeLinecap="butt">
              <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
              <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
              <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
            </g>
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke={detailStroke} strokeLinejoin="miter" />
          </g>
        </svg>
      );
    case 'n':
      return (
        <svg viewBox="0 0 45 45" className="w-11 h-11" aria-hidden="true">
          <g fill="none" fillRule="evenodd" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill={fill} />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill={fill} />
            <circle cx="9.2" cy="25.5" r="0.6" fill={detailStroke} stroke={detailStroke} />
          </g>
        </svg>
      );
  }
}

export function PromotionDialog({ color, t, onSelect, onCancel }: PromotionDialogProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.promotion.title}
      data-testid="promotion-dialog"
      className="absolute inset-0 z-30 flex items-center justify-center rounded-[12px] bg-[#080808]/80 p-4"
    >
      <div className="w-full max-w-xs rounded-[16px] border border-white/[0.08] bg-[#0F1015] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">{t.promotion.title}</h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.promotion.cancel}
            title={t.promotion.cancel}
            className="inline-flex h-11 w-11 lg:h-8 lg:w-8 items-center justify-center rounded-[12px] text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {PROMOTION_ORDER.map((piece) => (
            <button
              key={piece}
              type="button"
              data-testid={`promote-${piece}`}
              onClick={() => onSelect(piece)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.08] bg-white/[0.04] py-3 px-3 text-xs font-medium text-white transition-colors hover:border-[#E53034]/75 hover:bg-[#E53034]/15 focus-visible:outline-2 focus-visible:outline-[#E53034] min-h-[44px]"
            >
              <PieceSvg piece={piece} color={color} />
              <span>{t.promotion.pieces[piece]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
