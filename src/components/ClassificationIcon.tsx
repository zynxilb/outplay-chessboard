import brilliantIcon from '../../assets/classification-icons/outplay-brilliant.svg';
import greatIcon from '../../assets/classification-icons/outplay-great.svg';
import bestIcon from '../../assets/classification-icons/outplay-best.svg';
import excellentIcon from '../../assets/classification-icons/outplay-excellent.svg';
import goodIcon from '../../assets/classification-icons/outplay-good.svg';
import bookIcon from '../../assets/classification-icons/outplay-book.svg';
import inaccuracyIcon from '../../assets/classification-icons/outplay-inaccuracy.svg';
import mistakeIcon from '../../assets/classification-icons/outplay-mistake.svg';
import blunderIcon from '../../assets/classification-icons/outplay-blunder.svg';
import missIcon from '../../assets/classification-icons/outplay-miss.svg';
import type { MoveClassification } from '../types/chess';

export const CLASSIFICATION_ICON_SRC: Record<MoveClassification, string> = {
  brilliant: brilliantIcon,
  great: greatIcon,
  best: bestIcon,
  excellent: excellentIcon,
  good: goodIcon,
  book: bookIcon,
  inaccuracy: inaccuracyIcon,
  mistake: mistakeIcon,
  blunder: blunderIcon,
  miss: missIcon,
};

interface ClassificationIconProps {
  classification: MoveClassification;
  size?: number;
  alt?: string;
  className?: string;
}

export function ClassificationIcon({
  classification,
  size,
  alt = '',
  className = '',
}: ClassificationIconProps) {
  const dimensionStyle =
    size !== undefined ? { width: `${size}px`, height: `${size}px` } : undefined;

  return (
    <img
      src={CLASSIFICATION_ICON_SRC[classification]}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      width={size}
      height={size}
      draggable={false}
      style={dimensionStyle}
      className={`block aspect-square shrink-0 rounded-full object-contain select-none ${className}`}
    />
  );
}
