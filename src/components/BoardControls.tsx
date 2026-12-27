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
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3.5 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
      >
        <Plus className="h-3.5 w-3.5 text-[#2DBE6C]" />
        <span>{t.controls.newGame}</span>
      </button>

      <button
        type="button"
        onClick={onResetPosition}
        disabled={!hasMoves}
        data-testid="btn-reset-position"
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3.5 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5 text-[#9AA4B2]" />
        <span>{t.controls.resetPosition}</span>
      </button>

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        data-testid="btn-undo"
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3.5 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
      >
        <Undo2 className="h-3.5 w-3.5 text-[#9AA4B2]" />
        <span>{t.controls.undo}</span>
      </button>

      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        data-testid="btn-redo"
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3.5 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
      >
        <Redo2 className="h-3.5 w-3.5 text-[#9AA4B2]" />
        <span>{t.controls.redo}</span>
      </button>

      <button
        type="button"
        onClick={onFlipBoard}
        data-testid="btn-flip-board"
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#22A559]/40 bg-[#22A559]/15 px-3.5 text-xs font-semibold text-[#5EE094] transition-colors hover:bg-[#22A559]/25 focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
      >
        <ArrowUpDown className="h-3.5 w-3.5" />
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
    <div className="space-y-4">
      <div className="space-y-2">
        <button
          type="button"
          onClick={onToggleDrawMode}
          data-testid="btn-toggle-draw-mode"
          aria-pressed={drawMode}
          className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors min-h-[42px] ${
            drawMode
              ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#F6C86E]'
              : 'border-white/10 bg-[#21252C] text-[#EEF1F4] hover:bg-[#2A2F38]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <PenTool className="h-4 w-4" />
            <span>{drawMode ? t.annotations.drawModeActive : t.annotations.drawMode}</span>
          </span>
          <span className="text-[11px] font-normal opacity-80">
            {drawMode ? 'ON' : 'OFF'}
          </span>
        </button>
        <p className="text-xs leading-relaxed text-[#8B95A5]">
          {drawMode ? t.annotations.drawModeHint : t.annotations.desktopHint}
        </p>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-[#B8C1CE]">
          {t.annotations.brushColor}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {brushes.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => onSelectBrush(b)}
              data-testid={`brush-${b}`}
              aria-pressed={activeBrush === b}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 px-2 text-xs font-medium transition-colors min-h-[38px] ${
                activeBrush === b
                  ? 'border-white/60 bg-white/12 text-white'
                  : 'border-white/8 bg-[#21252C] text-[#9AA4B2] hover:bg-[#2A2F38]'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${BRUSH_SWATCH[b]}`} aria-hidden="true" />
              <span>{t.annotations.brushes[b]}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#B8C1CE]">
            {t.annotations.activeShapes} ({shapes.length})
          </span>
          <button
            type="button"
            onClick={onClearShapes}
            disabled={shapes.length === 0}
            data-testid="btn-clear-annotations"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#F87171] transition-colors hover:bg-[#F87171]/10 disabled:opacity-35 disabled:pointer-events-none"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>{t.annotations.clearAll}</span>
          </button>
        </div>

        {shapes.length === 0 ? (
          <p className="rounded-lg border border-white/6 bg-[#16191D] px-3 py-3 text-xs text-[#7D8796]">
            {t.annotations.noShapes}
          </p>
        ) : (
          <ul className="space-y-1.5 max-h-[180px] overflow-y-auto chess-scroll">
            {shapes.map((s, idx) => {
              const brushKey = (s.brush as AnnotationBrush) || 'green';
              const swatch = BRUSH_SWATCH[brushKey] || 'bg-[#15781B]';
              return (
                <li
                  key={`${s.orig}-${s.dest || 'circle'}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/8 bg-[#21252C] px-3 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${swatch}`} aria-hidden="true" />
                    <span className="text-[#CBD2DC]">
                      {s.dest ? t.annotations.arrowLabel : t.annotations.circleLabel}
                    </span>
                    <span className="font-mono-tabular text-[#EEF1F4]" dir="ltr">
                      {s.dest ? `${s.orig} → ${s.dest}` : s.orig}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveShape(idx)}
                    aria-label={`${t.annotations.removeShape} ${s.orig}${s.dest ? `-${s.dest}` : ''}`}
                    data-testid={`remove-shape-${idx}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9AA4B2] transition-colors hover:bg-white/10 hover:text-[#F87171]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
    <div className="space-y-4">
      <div>
        <div className="mb-2 text-xs font-medium text-[#B8C1CE]">{t.settings.boardTheme}</div>
        <div className="grid grid-cols-1 gap-1.5">
          {themes.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => onUpdateSettings({ theme })}
              data-testid={`theme-${theme}`}
              aria-pressed={settings.theme === theme}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[38px] ${
                settings.theme === theme
                  ? 'border-[#22A559] bg-[#22A559]/15 text-[#5EE094]'
                  : 'border-white/8 bg-[#21252C] text-[#CBD2DC] hover:bg-[#2A2F38]'
              }`}
            >
              <span>{t.settings.themes[theme]}</span>
              <span className="flex overflow-hidden rounded-sm border border-white/20" aria-hidden="true">
                <span
                  className="h-3.5 w-3.5"
                  style={{
                    backgroundColor:
                      theme === 'walnut' ? '#ecd6b2' : theme === 'emerald' ? '#eaecd0' : '#d6dde3',
                  }}
                />
                <span
                  className="h-3.5 w-3.5"
                  style={{
                    backgroundColor:
                      theme === 'walnut' ? '#b58863' : theme === 'emerald' ? '#598556' : '#6c7e8c',
                  }}
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-[#B8C1CE]">{t.settings.coordinates}</div>
        <div className="grid grid-cols-3 gap-1.5">
          {coordModes.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateSettings({ coordinates: mode })}
              data-testid={`coords-${mode}`}
              aria-pressed={settings.coordinates === mode}
              className={`rounded-lg border py-2 px-2 text-xs font-medium transition-colors min-h-[38px] ${
                settings.coordinates === mode
                  ? 'border-[#22A559] bg-[#22A559]/15 text-[#5EE094]'
                  : 'border-white/8 bg-[#21252C] text-[#CBD2DC] hover:bg-[#2A2F38]'
              }`}
            >
              {t.settings.coordModes[mode]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 pt-1 border-t border-white/8">
        <label className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-[#D1D7E0] hover:bg-white/5 cursor-pointer">
          <span>{t.settings.showDests}</span>
          <input
            type="checkbox"
            checked={settings.showLegalDests}
            onChange={(e) => onUpdateSettings({ showLegalDests: e.target.checked })}
            className="h-4 w-4 accent-[#22A559] rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-[#D1D7E0] hover:bg-white/5 cursor-pointer">
          <span>{t.settings.highlightLastMove}</span>
          <input
            type="checkbox"
            checked={settings.highlightLastMove}
            onChange={(e) => onUpdateSettings({ highlightLastMove: e.target.checked })}
            className="h-4 w-4 accent-[#22A559] rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-[#D1D7E0] hover:bg-white/5 cursor-pointer">
          <span>{t.settings.animations}</span>
          <input
            type="checkbox"
            checked={settings.animationEnabled}
            onChange={(e) => onUpdateSettings({ animationEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#22A559] rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-[#D1D7E0] hover:bg-white/5 cursor-pointer">
          <span className="inline-flex items-center gap-1.5">
            {settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#2DBE6C]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#7D8796]" />
            )}
            <span>{t.settings.sounds}</span>
          </span>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#22A559] rounded"
          />
        </label>
      </div>
    </div>
  );
}
