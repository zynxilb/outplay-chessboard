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
  backToDashboard: string;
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
  analysis: {
    cardTitle: string;
    initialTitle: string;
    initialSummary: string;
    legalReplies: string;
    materialLabel: string;
    materialBalanced: string;
    whiteAhead: string;
    blackAhead: string;
    pageLabel: string;
    prevPage: string;
    nextPage: string;
    categories: {
      initial: string;
      checkmate: string;
      stalemate: string;
      draw: string;
      check: string;
      promotion: string;
      castle: string;
      capture: string;
      standard: string;
    };
    pieces: Record<'p' | 'n' | 'b' | 'r' | 'q' | 'k', string>;
    summaryCastleShort: string;
    summaryCastleLong: string;
    summaryCapture: string;
    summaryPromotion: string;
    summaryStandard: string;
    tacticalCheckWarning: string;
    tacticalMateWarning: string;
    tacticalDrawWarning: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  ar: {
    appName: 'مختبر رقعة الشطرنج',
    backToDashboard: 'العودة إلى لوحة التحكم',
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
    analysis: {
      cardTitle: 'تحليل النقلة الحالية',
      initialTitle: 'الوضعية الابتدائية',
      initialSummary: 'ابدأ المباراة بسحب قطعة أو النقر عليها، أو استورد FEN / PGN من الأعلى لاستعراض وتحليل الأدوار.',
      legalReplies: 'النقلات القانونية المتاحة',
      materialLabel: 'توازن القطع',
      materialBalanced: 'متوازن',
      whiteAhead: 'أفضلية للأبيض',
      blackAhead: 'أفضلية للأسود',
      pageLabel: 'صفحة',
      prevPage: 'الصفحة السابقة',
      nextPage: 'الصفحة التالية',
      categories: {
        initial: 'بداية الدور',
        checkmate: 'كش مات حاسم',
        stalemate: 'نقلة ردب (تعادل)',
        draw: 'تعادل قانوني',
        check: 'كش للملك',
        promotion: 'ترقية بيدق',
        castle: 'تبييت الملك',
        capture: 'نقلة أخذ',
        standard: 'نقلة تطويرية',
      },
      pieces: {
        p: 'البيدق',
        n: 'الحصان',
        b: 'الفيل',
        r: 'القلعة',
        q: 'الوزير',
        k: 'الملك',
      },
      summaryCastleShort: 'تبييت قصير لإبعاد الملك وتفعيل القلعة نحو الوسط.',
      summaryCastleLong: 'تبييت طويل لنقل الملك إلى جهة الوزير وتنشيط القلعة.',
      summaryCapture: 'التقاط مباشر لقطعة الخصم مع إعادة تشكيل توازن الرقعة.',
      summaryPromotion: 'وصول البيدق إلى صف الترقية وتبديله بقطعة أقوى.',
      summaryStandard: 'إعادة تموضع قانونية تحضّر للخطوات التالية.',
      tacticalCheckWarning: 'الملك تحت التهديد المباشر — يجب إزالة الكش في النقلة التالية.',
      tacticalMateWarning: 'انتهت المباراة بكش مات ولا توجد أي نقلة قانونية للنجاة.',
      tacticalDrawWarning: 'انتهت المباراة بالتعادل وفق قوانين الشطرنج.',
    },
  },
  en: {
    appName: 'Chessground Lab',
    backToDashboard: 'Back to Dashboard',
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
    analysis: {
      cardTitle: 'Current Move Review',
      initialTitle: 'Starting Position',
      initialSummary: 'Start playing on the board or import a FEN / PGN above to inspect and step through moves.',
      legalReplies: 'Legal moves available',
      materialLabel: 'Material Balance',
      materialBalanced: 'Equal',
      whiteAhead: 'White ahead',
      blackAhead: 'Black ahead',
      pageLabel: 'Page',
      prevPage: 'Previous page',
      nextPage: 'Next page',
      categories: {
        initial: 'Opening stance',
        checkmate: 'Checkmate',
        stalemate: 'Stalemate draw',
        draw: 'Drawn position',
        check: 'Check',
        promotion: 'Pawn promotion',
        castle: 'Castling',
        capture: 'Capture',
        standard: 'Positional move',
      },
      pieces: {
        p: 'Pawn',
        n: 'Knight',
        b: 'Bishop',
        r: 'Rook',
        q: 'Queen',
        k: 'King',
      },
      summaryCastleShort: 'Kingside castling safeguards the king and activates the rook.',
      summaryCastleLong: 'Queenside castling tucks the king away and connects rooks.',
      summaryCapture: 'Direct capture removing an opposing piece from the board.',
      summaryPromotion: 'Pawn advances to the 8th rank and promotes to a stronger piece.',
      summaryStandard: 'Legal piece redeployment advancing the current plan.',
      tacticalCheckWarning: 'King is in check — the next reply must resolve the threat.',
      tacticalMateWarning: 'Checkmate reached with zero legal escapes remaining.',
      tacticalDrawWarning: 'Game concluded in a legal draw.',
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
