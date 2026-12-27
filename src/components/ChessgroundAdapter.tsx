import { useEffect, useRef, useState } from 'react';
import { Chessground } from '@lichess-org/chessground';
import type { Api } from '@lichess-org/chessground/api';
import type { Config } from '@lichess-org/chessground/config';
import type { DrawShape } from '@lichess-org/chessground/draw';
import type * as cg from '@lichess-org/chessground/types';
import type { AnnotationBrush, CoordinatesMode } from '../types/chess';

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
  onUserMove: (orig: cg.Key, dest: cg.Key) => void;
  onShapesChange: (shapes: DrawShape[]) => void;
  ariaLabel: string;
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
  onUserMove,
  onShapesChange,
  ariaLabel,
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
      lastMove,
      coordinates: coordinatesMode !== 'hidden',
      coordinatesOnSquares: coordinatesMode === 'inside',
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

    let rafId = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        apiRef.current?.redrawAll();
      });
    });
    resizeObserver.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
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
      lastMove: highlightLastMove ? lastMove : undefined,
      coordinates: coordinatesMode !== 'hidden',
      coordinatesOnSquares: coordinatesMode === 'inside',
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
      // Dragged from startKey -> endKey: draw/toggle arrow immediately
      setPendingOrigin(null);
      toggleShape(startKey, endKey);
      return;
    }

    // Clicked/tapped single square
    if (!pendingOrigin) {
      setPendingOrigin(endKey);
    } else if (pendingOrigin === endKey) {
      // Double tap / second click on same square: draw/toggle circle
      setPendingOrigin(null);
      toggleShape(endKey, undefined);
    } else {
      // Clicked second square: draw/toggle arrow from pendingOrigin -> endKey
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
