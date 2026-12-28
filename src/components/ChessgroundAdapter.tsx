import { useEffect, useRef, useState } from 'react';
import { Chessground } from '@lichess-org/chessground';
import type { Api } from '@lichess-org/chessground/api';
import type { Config } from '@lichess-org/chessground/config';
import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import { getSquareBadgePosition } from '../chess/classification';
import type { AnnotationBrush, CoordinatesMode, MoveClassification } from '../types/chess';
import { ClassificationIcon } from './ClassificationIcon';

export interface BoardClassificationBadge {
  square: cg.Key;
  classification: MoveClassification;
  label: string;
  key: string;
}

export interface ChessgroundAdapterProps {
  fen: string;
  orientation: cg.Color;
  turnColor: cg.Color;
  dests: cg.Dests;
  lastMove?: cg.Key[];
  check: cg.Color | false;
  coordinatesMode: CoordinatesMode;
  showLegalDests: boolean;
  highlightLastMove: boolean;
  animationEnabled: boolean;
  interactive: boolean;
  shapes: DrawShape[];
  drawMode: boolean;
  activeBrush: AnnotationBrush;
  syncNonce: number;
  onUserMove: (orig: cg.Key, dest: cg.Key) => void;
  onShapesChange: (shapes: DrawShape[]) => void;
  ariaLabel: string;
  classificationBadge?: BoardClassificationBadge | null;
}

export function ChessgroundAdapter({
  fen,
  orientation,
  turnColor,
  dests,
  lastMove,
  check,
  coordinatesMode,
  showLegalDests,
  highlightLastMove,
  animationEnabled,
  interactive,
  shapes,
  drawMode,
  activeBrush,
  syncNonce,
  onUserMove,
  onShapesChange,
  ariaLabel,
  classificationBadge,
}: ChessgroundAdapterProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<Api | null>(null);
  const prevCoordModeRef = useRef<CoordinatesMode>(coordinatesMode);

  // Store callbacks and mutable drawing props in refs so Chessground mounts once
  const onUserMoveRef = useRef(onUserMove);
  onUserMoveRef.current = onUserMove;

  const onShapesChangeRef = useRef(onShapesChange);
  onShapesChangeRef.current = onShapesChange;

  const shapesRef = useRef(shapes);
  shapesRef.current = shapes;

  // Touch/click annotation mode state
  const [pendingOrigin, setPendingOrigin] = useState<cg.Key | null>(null);
  const pointerDownKeyRef = useRef<cg.Key | null>(null);

  useEffect(() => {
    if (!drawMode) {
      setPendingOrigin(null);
      pointerDownKeyRef.current = null;
    }
  }, [drawMode, fen]);

  // Initialize Chessground once on mount
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const initialConfig: Config = {
      fen,
      orientation,
      turnColor,
      check,
      lastMove: highlightLastMove ? lastMove : undefined,
      coordinates: coordinatesMode !== 'hidden',
      coordinatesOnSquares: false,
      ranksPosition: 'left',
      autoCastle: true,
      blockTouchScroll: true,
      disableContextMenu: true,
      trustAllEvents: true,
      highlight: {
        lastMove: highlightLastMove,
        check: true,
      },
      animation: {
        enabled: animationEnabled,
        duration: 180,
      },
      movable: {
        free: false,
        color: interactive && !drawMode ? turnColor : undefined,
        dests: interactive && !drawMode ? dests : new Map(),
        showDests: showLegalDests,
        rookCastle: false,
        events: {
          after: (orig, dest) => {
            onUserMoveRef.current(orig, dest);
          },
        },
      },
      draggable: {
        enabled: interactive && !drawMode,
        distance: 3,
        autoDistance: true,
        showGhost: true,
      },
      selectable: {
        enabled: interactive && !drawMode,
      },
      premovable: {
        enabled: false,
      },
      drawable: {
        enabled: true,
        visible: true,
        defaultSnapToValidMove: true,
        eraseOnMovablePieceClick: false,
        shapes,
        onChange: (updatedShapes) => {
          onShapesChangeRef.current(updatedShapes);
        },
      },
    };

    const api = Chessground(el, initialConfig);
    apiRef.current = api;

    return () => {
      api.destroy();
      apiRef.current = null;
    };
    // Mount once; all subsequent updates go through api.set()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Synchronize React state -> Chessground via api.set()
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const customHighlight: cg.SquareClasses | undefined = pendingOrigin
      ? new Map<cg.Key, string>([[pendingOrigin, 'ring-2 ring-inset ring-amber-400']])
      : undefined;

    const canManipulate = interactive && !drawMode;

    api.set({
      fen,
      orientation,
      turnColor,
      check,
      selected: undefined,
      lastMove: highlightLastMove ? lastMove : undefined,
      coordinates: coordinatesMode !== 'hidden',
      coordinatesOnSquares: false,
      ranksPosition: 'left',
      highlight: {
        lastMove: highlightLastMove,
        check: true,
        custom: customHighlight,
      },
      animation: {
        enabled: animationEnabled,
        duration: 180,
      },
      movable: {
        free: false,
        color: canManipulate ? turnColor : undefined,
        dests: canManipulate ? dests : new Map(),
        showDests: showLegalDests,
        rookCastle: false,
        events: {
          after: (orig, dest) => {
            onUserMoveRef.current(orig, dest);
          },
        },
      },
      draggable: {
        enabled: canManipulate,
        distance: 3,
        autoDistance: true,
        showGhost: true,
      },
      selectable: {
        enabled: canManipulate,
      },
      drawable: {
        enabled: true,
        shapes,
      },
    });

    if (prevCoordModeRef.current !== coordinatesMode) {
      prevCoordModeRef.current = coordinatesMode;
      api.redrawAll();
    }
  }, [
    fen,
    orientation,
    turnColor,
    dests,
    lastMove,
    check,
    coordinatesMode,
    showLegalDests,
    highlightLastMove,
    animationEnabled,
    interactive,
    shapes,
    drawMode,
    pendingOrigin,
    syncNonce,
  ]);

  const toggleShape = (orig: cg.Key, dest?: cg.Key) => {
    const existingIdx = shapesRef.current.findIndex(
      (s) => s.orig === orig && s.dest === dest,
    );
    let next: DrawShape[];
    if (existingIdx !== -1) {
      const existing = shapesRef.current[existingIdx];
      if (existing.brush === activeBrush) {
        next = shapesRef.current.filter((_, idx) => idx !== existingIdx);
      } else {
        next = shapesRef.current.map((s, idx) =>
          idx === existingIdx ? { orig, dest, brush: activeBrush } : s,
        );
      }
    } else {
      next = [...shapesRef.current, { orig, dest, brush: activeBrush }];
    }
    apiRef.current?.setShapes(next);
    onShapesChangeRef.current(next);
  };

  const handleDrawPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drawMode || !apiRef.current) return;
    e.preventDefault();
    const key = apiRef.current.getKeyAtDomPos([e.clientX, e.clientY]);
    pointerDownKeyRef.current = key ?? null;
  };

  const handleDrawPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drawMode || !apiRef.current) return;
    e.preventDefault();
    const startKey = pointerDownKeyRef.current;
    pointerDownKeyRef.current = null;
    const endKey = apiRef.current.getKeyAtDomPos([e.clientX, e.clientY]);
    if (!startKey || !endKey) {
      setPendingOrigin(null);
      return;
    }

    if (startKey !== endKey) {
      setPendingOrigin(null);
      toggleShape(startKey, endKey);
      return;
    }

    if (!pendingOrigin) {
      setPendingOrigin(endKey);
    } else if (pendingOrigin === endKey) {
      setPendingOrigin(null);
      toggleShape(endKey, undefined);
    } else {
      const orig = pendingOrigin;
      setPendingOrigin(null);
      toggleShape(orig, endKey);
    }
  };

  return (
    <div className="relative w-full h-full">
      <div
        ref={hostRef}
        data-testid="chessground-host"
        aria-label={ariaLabel}
        className="w-full h-full"
      />
      {classificationBadge && (() => {
        const { leftPct, topPct } = getSquareBadgePosition(
          classificationBadge.square,
          orientation,
        );
        return (
          <div
            key={classificationBadge.key}
            data-testid="board-classification-badge"
            data-square={classificationBadge.square}
            data-classification={classificationBadge.classification}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: '5.25%',
              height: '5.25%',
            }}
            className="op-board-badge pointer-events-none absolute z-20 aspect-square rounded-full ring-1 ring-[#080808]/90 shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
          >
            <ClassificationIcon
              classification={classificationBadge.classification}
              alt={classificationBadge.label}
              className="h-full w-full"
            />
          </div>
        );
      })()}
      {drawMode && (
        <div
          data-testid="annotation-draw-overlay"
          onPointerDown={handleDrawPointerDown}
          onPointerUp={handleDrawPointerUp}
          onContextMenu={(e) => e.preventDefault()}
          className="absolute inset-0 z-20 cursor-crosshair touch-none"
        />
      )}
    </div>
  );
}
