import type { DrawShape } from '@lichess-org/chessground/draw';
import {
  ArrowUpDown,
  Eraser,
  PenTool,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AnnotationBrush,
  BoardSettings,
  BoardTheme,
  CoordinatesMode,
} from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';

interface QuickActionsBarProps {
  canUndo: boolean;
  canRedo: boolean;
  hasMoves: boolean;
  t: TranslationBundle;
  onNewGame: () => void;
  onResetPosition: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFlipBoard: () => void;
}

export function QuickActionsBar({
  canUndo,
  canRedo,
  hasMoves,
  t,
  onNewGame,
  onResetPosition,
  onUndo,
  onRedo,
  onFlipBoard,
}: QuickActionsBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 w-full">
      <button
        type="button"
        onClick={onNewGame}
        data-testid="btn-new-game"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#E53034] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#cc262a] focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        <span>{t.controls.newGame}</span>
      </button>

      <button
        type="button"
        onClick={onResetPosition}
        disabled={!hasMoves}
        data-testid="btn-reset-position"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5 text-white/60" strokeWidth={1.75} />
        <span>{t.controls.resetPosition}</span>
      </button>

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        data-testid="btn-undo"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap"
      >
        <Undo2 className="h-3.5 w-3.5 text-white/60" strokeWidth={1.75} />
        <span>{t.controls.undo}</span>
      </button>

      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        data-testid="btn-redo"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-white/[0.08] bg-white/[0.04] px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.1] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap"
      >
        <Redo2 className="h-3.5 w-3.5 text-white/60" strokeWidth={1.75} />
        <span>{t.controls.redo}</span>
      </button>

      <button
        type="button"
        onClick={onFlipBoard}
        data-testid="btn-flip-board"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#E53034]/50 bg-[#E53034]/15 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#E53034]/25 focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap"
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-[#E53034]" strokeWidth={1.75} />
        <span>{t.controls.flipBoard}</span>
      </button>
    </div>
  );
}

interface AnnotationControlsProps {
  shapes: DrawShape[];
  drawMode: boolean;
  activeBrush: AnnotationBrush;
  t: TranslationBundle;
  onToggleDrawMode: () => void;
  onSelectBrush: (brush: AnnotationBrush) => void;
  onRemoveShape: (index: number) => void;
  onClearShapes: () => void;
}

const BRUSH_SWATCH: Record<AnnotationBrush, string> = {
  green: 'bg-[#15781B]',
  red: 'bg-[#B92B27]',
  blue: 'bg-[#1E56A0]',
  yellow: 'bg-[#E68F00]',
};

export function AnnotationControls({
  shapes,
  drawMode,
  activeBrush,
  t,
  onToggleDrawMode,
  onSelectBrush,
  onRemoveShape,
  onClearShapes,
}: AnnotationControlsProps) {
  const brushes: AnnotationBrush[] = ['green', 'red', 'blue', 'yellow'];

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onToggleDrawMode}
          data-testid="btn-toggle-draw-mode"
          aria-pressed={drawMode}
          className={`flex w-full items-center justify-between rounded-[10px] px-3.5 py-2.5 text-xs font-semibold transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-[#E53034] ${
            drawMode
              ? 'bg-[#E53034]/16 text-white'
              : 'bg-white/[0.04] text-white hover:bg-white/[0.08]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <PenTool className="h-4 w-4 text-[#E53034]" strokeWidth={1.75} />
            <span>{drawMode ? t.annotations.drawModeActive : t.annotations.drawMode}</span>
          </span>
          <span className="font-mono-tabular text-[11px] font-medium text-white/60">
            {drawMode ? 'ON' : 'OFF'}
          </span>
        </button>
        <p className="text-[13px] leading-relaxed text-white/60">
          {drawMode ? t.annotations.drawModeHint : t.annotations.desktopHint}
        </p>
      </div>

      <div className="border-t border-white/[0.06] pt-5">
        <div className="mb-2.5 text-xs font-semibold text-white/80">
          {t.annotations.brushColor}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {brushes.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => onSelectBrush(b)}
              data-testid={`brush-${b}`}
              aria-pressed={activeBrush === b}
              className={`flex items-center justify-center gap-1.5 rounded-[10px] py-2 px-2 text-xs font-medium transition-colors min-h-[40px] lg:min-h-[36px] focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                activeBrush === b
                  ? 'bg-white/[0.12] text-white font-semibold'
                  : 'bg-white/[0.03] text-white/60 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${BRUSH_SWATCH[b]}`} aria-hidden="true" />
              <span>{t.annotations.brushes[b]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/[0.06] pt-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/80">
            {t.annotations.activeShapes} ({shapes.length})
          </span>
          <button
            type="button"
            onClick={onClearShapes}
            disabled={shapes.length === 0}
            data-testid="btn-clear-annotations"
            className="inline-flex min-h-[36px] lg:min-h-[30px] items-center gap-1 rounded-[8px] px-2.5 py-1 text-xs font-medium text-[#E53034] transition-colors hover:bg-[#E53034]/12 disabled:opacity-35 disabled:pointer-events-none"
          >
            <Eraser className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t.annotations.clearAll}</span>
          </button>
        </div>

        {shapes.length === 0 ? (
          <p className="py-2 text-xs text-white/55">
            {t.annotations.noShapes}
          </p>
        ) : (
          <ul className="space-y-1 max-h-[180px] overflow-y-auto chess-scroll">
            {shapes.map((s, idx) => {
              const brushKey = (s.brush as AnnotationBrush) || 'green';
              const swatch = BRUSH_SWATCH[brushKey] || 'bg-[#15781B]';
              return (
                <li
                  key={`${s.orig}-${s.dest || 'circle'}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-[8px] bg-white/[0.03] px-3 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${swatch}`} aria-hidden="true" />
                    <span className="text-white">
                      {s.dest ? t.annotations.arrowLabel : t.annotations.circleLabel}
                    </span>
                    <span className="font-mono-tabular text-white/60" dir="ltr">
                      {s.dest ? `${s.orig} → ${s.dest}` : s.orig}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveShape(idx)}
                    aria-label={`${t.annotations.removeShape} ${s.orig}${s.dest ? `-${s.dest}` : ''}`}
                    data-testid={`remove-shape-${idx}`}
                    className="inline-flex h-8 w-8 lg:h-7 lg:w-7 items-center justify-center rounded-[8px] text-white/60 transition-colors hover:bg-white/[0.08] hover:text-[#E53034]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

interface BoardSettingsPanelProps {
  settings: BoardSettings;
  t: TranslationBundle;
  onUpdateSettings: (patch: Partial<BoardSettings>) => void;
}

export function BoardSettingsPanel({
  settings,
  t,
  onUpdateSettings,
}: BoardSettingsPanelProps) {
  const themes: BoardTheme[] = ['walnut', 'emerald', 'slate'];
  const coordModes: CoordinatesMode[] = ['outside', 'inside', 'hidden'];

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2.5 text-xs font-semibold text-white/80">{t.settings.boardTheme}</div>
        <div className="grid grid-cols-1 gap-1">
          {themes.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => onUpdateSettings({ theme })}
              data-testid={`theme-${theme}`}
              aria-pressed={settings.theme === theme}
              className={`flex items-center justify-between rounded-[10px] px-3 py-2 text-xs font-medium transition-colors min-h-[42px] lg:min-h-[38px] focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                settings.theme === theme
                  ? 'bg-[#E53034]/16 text-white font-semibold'
                  : 'bg-white/[0.03] text-white/80 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <span>{t.settings.themes[theme]}</span>
              <span className="flex overflow-hidden rounded-[6px] border border-white/[0.12]" aria-hidden="true">
                <span
                  className="h-3.5 w-3.5"
                  style={{
                    backgroundColor: '#ECE0D1',
                  }}
                />
                <span
                  className="h-3.5 w-3.5"
                  style={{
                    backgroundColor:
                      theme === 'walnut' ? '#6B5B73' : theme === 'emerald' ? '#594D62' : '#4F4758',
                  }}
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/[0.06] pt-5">
        <div className="mb-2.5 text-xs font-semibold text-white/80">{t.settings.coordinates}</div>
        <div className="grid grid-cols-3 rounded-[10px] bg-white/[0.04] p-1 gap-1">
          {coordModes.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateSettings({ coordinates: mode })}
              data-testid={`coords-${mode}`}
              aria-pressed={settings.coordinates === mode}
              className={`rounded-[8px] py-1.5 px-2 text-xs font-medium transition-colors min-h-[38px] lg:min-h-[34px] focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                settings.coordinates === mode
                  ? 'bg-white/[0.10] text-white font-semibold'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {t.settings.coordModes[mode]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1 pt-4 border-t border-white/[0.06]">
        <label className="flex min-h-[40px] lg:min-h-[36px] items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-xs text-white/85 hover:bg-white/[0.04] cursor-pointer">
          <span>{t.settings.showDests}</span>
          <input
            type="checkbox"
            checked={settings.showLegalDests}
            onChange={(e) => onUpdateSettings({ showLegalDests: e.target.checked })}
            className="h-4 w-4 accent-[#E53034] rounded"
          />
        </label>

        <label className="flex min-h-[40px] lg:min-h-[36px] items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-xs text-white/85 hover:bg-white/[0.04] cursor-pointer">
          <span>{t.settings.highlightLastMove}</span>
          <input
            type="checkbox"
            checked={settings.highlightLastMove}
            onChange={(e) => onUpdateSettings({ highlightLastMove: e.target.checked })}
            className="h-4 w-4 accent-[#E53034] rounded"
          />
        </label>

        <label className="flex min-h-[40px] lg:min-h-[36px] items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-xs text-white/85 hover:bg-white/[0.04] cursor-pointer">
          <span>{t.settings.animations}</span>
          <input
            type="checkbox"
            checked={settings.animationEnabled}
            onChange={(e) => onUpdateSettings({ animationEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#E53034] rounded"
          />
        </label>

        <label className="flex min-h-[40px] lg:min-h-[36px] items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-xs text-white/85 hover:bg-white/[0.04] cursor-pointer">
          <span className="inline-flex items-center gap-1.5">
            {settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-white/80" strokeWidth={1.75} />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-white/50" strokeWidth={1.75} />
            )}
            <span>{t.settings.sounds}</span>
          </span>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#E53034] rounded"
          />
        </label>
      </div>
    </div>
  );
}
