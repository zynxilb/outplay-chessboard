import type {
  AnnotationBrush,
  BoardTheme,
  CoordinatesMode,
  GameOutcomeType,
  Language,
  PromotionPieceSymbol,
} from '../types/chess';

export interface TranslationBundle {
  appName: string;
  langToggle: string;
  langToggleAria: string;
  boardAria: string;
  whiteName: string;
  blackName: string;
  turnWhite: string;
  turnBlack: string;
  statusCheck: string;
  statusCheckmateWhite: string;
  statusCheckmateBlack: string;
  statusStalemate: string;
  statusThreefold: string;
  statusFiftyMoves: string;
  statusInsufficient: string;
  statusDraw: string;
  viewingHistoryNotice: string;
  returnToLatest: string;
  controls: {
    newGame: string;
    resetPosition: string;
    undo: string;
    redo: string;
    flipBoard: string;
    firstMove: string;
    prevMove: string;
    nextMove: string;
    lastMove: string;
  };
  tabs: {
    moves: string;
    position: string;
    annotations: string;
    settings: string;
  };
  history: {
    title: string;
    emptyTitle: string;
    emptyHint: string;
    plyLabel: string;
    initialPos: string;
  };
  promotion: {
    title: string;
    cancel: string;
    pieces: Record<PromotionPieceSymbol, string>;
  };
  annotations: {
    title: string;
    drawMode: string;
    drawModeActive: string;
    drawModeHint: string;
    desktopHint: string;
    brushColor: string;
    brushes: Record<AnnotationBrush, string>;
    activeShapes: string;
    noShapes: string;
    removeShape: string;
    clearAll: string;
    arrowLabel: string;
    circleLabel: string;
  };
  position: {
    samplesTitle: string;
    fenTitle: string;
    fenPlaceholder: string;
    importFen: string;
    copyFen: string;
    copied: string;
    pgnTitle: string;
    pgnPlaceholder: string;
    importPgn: string;
    exportPgn: string;
    copyPgn: string;
    downloadPgn: string;
    invalidFen: string;
    invalidPgn: string;
    loadedFen: string;
    loadedPgn: string;
  };
  settings: {
    boardTheme: string;
    themes: Record<BoardTheme, string>;
    coordinates: string;
    coordModes: Record<CoordinatesMode, string>;
    showDests: string;
    highlightLastMove: string;
    animations: string;
    sounds: string;
    orientationLabel: string;
    whiteBottom: string;
    blackBottom: string;
  };
  samples: Record<string, { label: string; hint: string }>;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  ar: {
    appName: 'مختبر رقعة الشطرنج',
    langToggle: 'English',
    langToggleAria: 'التبديل إلى اللغة الإنجليزية',
    boardAria: 'رقعة الشطرنج التفاعلية',
    whiteName: 'الأبيض',
    blackName: 'الأسود',
    turnWhite: 'دور الأبيض',
    turnBlack: 'دور الأسود',
    statusCheck: 'كش ملك',
    statusCheckmateWhite: 'كش مات · فوز الأبيض',
    statusCheckmateBlack: 'كش مات · فوز الأسود',
    statusStalemate: 'تعادل بالردب (Stalemate)',
    statusThreefold: 'تعادل بتكرار الوضعية ثلاث مرات',
    statusFiftyMoves: 'تعادل بقاعدة الخمسين نقلة',
    statusInsufficient: 'تعادل لعدم كفاية القطع',
    statusDraw: 'تعادل',
    viewingHistoryNotice: 'تستعرض نقلة سابقة — العب نقلة لتفريع المسار أو عد لآخر نقلة',
    returnToLatest: 'العودة لآخر نقلة',
    controls: {
      newGame: 'مباراة جديدة',
      resetPosition: 'إعادة الوضعية',
      undo: 'تراجع',
      redo: 'إعادة',
      flipBoard: 'قلب الرقعة',
      firstMove: 'البداية',
      prevMove: 'النقلة السابقة',
      nextMove: 'النقلة التالية',
      lastMove: 'آخر نقلة',
    },
    tabs: {
      moves: 'النقلات',
      position: 'FEN / PGN',
      annotations: 'التوضيحات',
      settings: 'الإعدادات',
    },
    history: {
      title: 'سجل النقلات',
      emptyTitle: 'لم تُلعب أي نقلة بعد',
      emptyHint: 'اسحب قطعة أو انقر لاختيارها ثم انقر على المربع الهدف',
      plyLabel: 'النقلة',
      initialPos: 'الوضعية الابتدائية',
    },
    promotion: {
      title: 'اختر قطعة الترقية',
      cancel: 'إلغاء',
      pieces: {
        q: 'وزير',
        r: 'قلعة',
        b: 'فيل',
        n: 'حصان',
      },
    },
    annotations: {
      title: 'الأسهم والدوائر',
      drawMode: 'وضع الرسم باللمس / النقر',
      drawModeActive: 'وضع الرسم مفعّل',
      drawModeHint: 'انقر مربعاً لرسم دائرة، أو انقر مربعين متتاليين لرسم سهم',
      desktopHint: 'بالفأرة: زر الفأرة الأيمن لرسم دائرة أو السحب لرسم سهم (Shift أحمر · Alt أزرق · Shift+Alt أصفر)',
      brushColor: 'لون التوضيح',
      brushes: {
        green: 'أخضر',
        red: 'أحمر',
        blue: 'أزرق',
        yellow: 'أصفر',
      },
      activeShapes: 'التوضيحات الحالية',
      noShapes: 'لا توجد أسهم أو دوائر على هذه الوضعية',
      removeShape: 'حذف التوضيح',
      clearAll: 'مسح جميع التوضيحات',
      arrowLabel: 'سهم',
      circleLabel: 'دائرة',
    },
    position: {
      samplesTitle: 'وضعيات تجريبية سريعة',
      fenTitle: 'وضعية FEN',
      fenPlaceholder: 'ألصق نص FEN صالحاً هنا...',
      importFen: 'استيراد FEN',
      copyFen: 'نسخ FEN',
      copied: 'تم النسخ',
      pgnTitle: 'نصوص PGN',
      pgnPlaceholder: 'ألصق نص PGN للمباراة هنا...',
      importPgn: 'استيراد PGN',
      exportPgn: 'تحديث PGN',
      copyPgn: 'نسخ PGN',
      downloadPgn: 'تنزيل PGN',
      invalidFen: 'صيغة FEN غير صالحة. تحقق من ترتيب القطع والدور والملكين.',
      invalidPgn: 'تعذر قراءة نص PGN. تحقق من صحة النقلات والرموز.',
      loadedFen: 'تم استيراد وضعية FEN بنجاح',
      loadedPgn: 'تم استيراد المباراة بنجاح',
    },
    settings: {
      boardTheme: 'سمة الرقعة',
      themes: {
        walnut: 'خشب الجوز الكلاسيكي',
        emerald: 'الأخضر البطولي',
        slate: 'الأردواز الداكن',
      },
      coordinates: 'الإحداثيات',
      coordModes: {
        outside: 'على الحافة',
        inside: 'داخل المربعات',
        hidden: 'مخفية',
      },
      showDests: 'إظهار المربعات القانونية',
      highlightLastMove: 'تمييز النقلة الأخيرة',
      animations: 'حركة انسيابية للقطع',
      sounds: 'أصوات النقلات',
      orientationLabel: 'منظور الرقعة',
      whiteBottom: 'الأبيض في الأسفل',
      blackBottom: 'الأسود في الأسفل',
    },
    samples: {
      castling: {
        label: 'التبييت',
        hint: 'تبييت قصير وطويل متاح للأبيض والأسود',
      },
      enPassant: {
        label: 'الأخذ بالتجاوز',
        hint: 'العب e5xd6 أو c5xd6 للأخذ بالتجاوز',
      },
      promotion: {
        label: 'الترقية',
        hint: 'ادفع البيدق إلى الصف الثامن لاختيار قطعة الترقية',
      },
      checkmate: {
        label: 'كش مات في نقلة',
        hint: 'العب Qh5# أو حرك الوزير لإتمام كش مات',
      },
      stalemate: {
        label: 'ردب في نقلة',
        hint: 'العب Qa6 أو Kc6 لاختبار حالة الردب (Stalemate)',
      },
    },
  },
  en: {
    appName: 'Chessground Lab',
    langToggle: 'العربية',
    langToggleAria: 'Switch to Arabic',
    boardAria: 'Interactive chessboard',
    whiteName: 'White',
    blackName: 'Black',
    turnWhite: 'White to move',
    turnBlack: 'Black to move',
    statusCheck: 'Check',
    statusCheckmateWhite: 'Checkmate · White wins',
    statusCheckmateBlack: 'Checkmate · Black wins',
    statusStalemate: 'Draw by Stalemate',
    statusThreefold: 'Draw by Threefold Repetition',
    statusFiftyMoves: 'Draw by 50-Move Rule',
    statusInsufficient: 'Draw by Insufficient Material',
    statusDraw: 'Draw',
    viewingHistoryNotice: 'Viewing historical move — play a move to branch or jump to latest',
    returnToLatest: 'Return to latest',
    controls: {
      newGame: 'New Game',
      resetPosition: 'Reset Position',
      undo: 'Undo',
      redo: 'Redo',
      flipBoard: 'Flip Board',
      firstMove: 'First move',
      prevMove: 'Previous move',
      nextMove: 'Next move',
      lastMove: 'Latest move',
    },
    tabs: {
      moves: 'Moves',
      position: 'FEN / PGN',
      annotations: 'Annotations',
      settings: 'Settings',
    },
    history: {
      title: 'Move History',
      emptyTitle: 'No moves played yet',
      emptyHint: 'Drag a piece or click a piece then its destination square',
      plyLabel: 'Move',
      initialPos: 'Starting position',
    },
    promotion: {
      title: 'Choose Promotion Piece',
      cancel: 'Cancel',
      pieces: {
        q: 'Queen',
        r: 'Rook',
        b: 'Bishop',
        n: 'Knight',
      },
    },
    annotations: {
      title: 'Arrows & Circles',
      drawMode: 'Tap / Click Draw Mode',
      drawModeActive: 'Draw Mode Active',
      drawModeHint: 'Click one square for a circle, or two squares in sequence for an arrow',
      desktopHint: 'Mouse: Right-click for circle, right-drag for arrow (Shift red · Alt blue · Shift+Alt yellow)',
      brushColor: 'Brush Color',
      brushes: {
        green: 'Green',
        red: 'Red',
        blue: 'Blue',
        yellow: 'Yellow',
      },
      activeShapes: 'Active Shapes',
      noShapes: 'No arrows or circles on this position',
      removeShape: 'Remove shape',
      clearAll: 'Clear All Annotations',
      arrowLabel: 'Arrow',
      circleLabel: 'Circle',
    },
    position: {
      samplesTitle: 'Quick Test Positions',
      fenTitle: 'FEN Position',
      fenPlaceholder: 'Paste a valid FEN string...',
      importFen: 'Import FEN',
      copyFen: 'Copy FEN',
      copied: 'Copied',
      pgnTitle: 'PGN Notation',
      pgnPlaceholder: 'Paste a PGN game...',
      importPgn: 'Import PGN',
      exportPgn: 'Refresh PGN',
      copyPgn: 'Copy PGN',
      downloadPgn: 'Download PGN',
      invalidFen: 'Invalid FEN string. Check piece placement, turn, and kings.',
      invalidPgn: 'Could not parse PGN. Check move syntax and headers.',
      loadedFen: 'FEN position imported',
      loadedPgn: 'PGN game imported',
    },
    settings: {
      boardTheme: 'Board Theme',
      themes: {
        walnut: 'Classic Walnut',
        emerald: 'Tournament Green',
        slate: 'Graphite Slate',
      },
      coordinates: 'Coordinates',
      coordModes: {
        outside: 'Outside Rim',
        inside: 'On Squares',
        hidden: 'Hidden',
      },
      showDests: 'Show legal destinations',
      highlightLastMove: 'Highlight last move',
      animations: 'Smooth piece animations',
      sounds: 'Move sound effects',
      orientationLabel: 'Board Perspective',
      whiteBottom: 'White on bottom',
      blackBottom: 'Black on bottom',
    },
    samples: {
      castling: {
        label: 'Castling',
        hint: 'Both kingside and queenside castling ready',
      },
      enPassant: {
        label: 'En Passant',
        hint: 'Play exd6 or cxd6 en passant',
      },
      promotion: {
        label: 'Promotion',
        hint: 'Push a pawn to rank 8 to choose Q/R/B/N',
      },
      checkmate: {
        label: 'Mate in 1',
        hint: 'Play Qh5# or deliver checkmate',
      },
      stalemate: {
        label: 'Stalemate in 1',
        hint: 'Play Qa6 or Kc6 to test stalemate',
      },
    },
  },
};

export function formatStatusText(
  outcome: GameOutcomeType,
  turn: 'w' | 'b',
  winner: 'w' | 'b' | null,
  t: TranslationBundle,
): string {
  switch (outcome) {
    case 'checkmate':
      return winner === 'w' ? t.statusCheckmateWhite : t.statusCheckmateBlack;
    case 'stalemate':
      return t.statusStalemate;
    case 'threefold':
      return t.statusThreefold;
    case 'fiftyMoves':
      return t.statusFiftyMoves;
    case 'insufficientMaterial':
      return t.statusInsufficient;
    case 'draw':
      return t.statusDraw;
    case 'check':
      return `${turn === 'w' ? t.turnWhite : t.turnBlack} · ${t.statusCheck}`;
    case 'ongoing':
    default:
      return turn === 'w' ? t.turnWhite : t.turnBlack;
  }
}
