import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// ページ遷移時のスクロール位置を管理する
// - リンクなどで新しいページを開いたとき（PUSH / REPLACE）は一番上から表示する
// - ブラウザの戻る/進む（POP）では、そのページを離れたときの位置に戻す
// また、Google Analyticsにページビューを送信する
//
// 一番上に戻す処理が効かないことがあった原因（スマホで多発）:
// 1. html に scroll-behavior: smooth が付いているため window.scrollTo(0, 0) が
//    アニメーションになり、直後のページ差し替え（読み込み中→本文）で途中で止まることがある
// 2. 一覧をスワイプした直後の慣性スクロール中にタップすると、
//    スマホのブラウザが scrollTo を無視・上書きすることがある
// そのため、アニメーションなしで即座に移動し、ページが落ち着くまで少しの間だけ位置を保つ

const STORAGE_KEY = 'scrollPositions';
const SETTLE_MS = 1000; // 新しいページで一番上を保つ時間
const RESTORE_MS = 3000; // 戻ったページの位置復元を試みる時間
const USER_INPUT_EVENTS = ['touchstart', 'wheel', 'mousedown', 'keydown'];

const loadPositions = () => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const savePositions = (positions) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch {
    // 保存できない環境では復元しないだけ
  }
};

// CSSの scroll-behavior: smooth を一時的に無効にして、即座にスクロールする
const jumpTo = (y) => {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  // スタイルの変更を確定させてからスクロールする（しないと smooth のまま動くブラウザがある）
  void window.getComputedStyle(root).scrollBehavior;
  try {
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, y);
  }
  root.style.scrollBehavior = previous;
};

// 目標位置に届くまで（ページの読み込みで高さが足りるまで）毎フレーム jumpTo を繰り返す。
// ユーザーが操作したら、その操作を優先してすぐやめる。
const holdScrollPosition = (y, durationMs) => {
  let frameId = null;
  let stopped = false;
  const start = performance.now();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (frameId !== null) cancelAnimationFrame(frameId);
    USER_INPUT_EVENTS.forEach(type => window.removeEventListener(type, stop, true));
  };

  const tick = () => {
    if (stopped) return;
    if (Math.abs(window.scrollY - y) > 1) {
      jumpTo(y);
    }
    if (performance.now() - start >= durationMs) {
      stop();
      return;
    }
    frameId = requestAnimationFrame(tick);
  };

  USER_INPUT_EVENTS.forEach(type => window.addEventListener(type, stop, { capture: true, passive: true }));
  jumpTo(y);
  frameId = requestAnimationFrame(tick);
  return stop;
};

function ScrollToTop() {
  const location = useLocation();
  const { pathname } = location;
  const navigationType = useNavigationType();
  const positionsRef = useRef(null);
  const currentKeyRef = useRef(location.key);
  const lastScrollYRef = useRef(0);

  if (positionsRef.current === null) {
    positionsRef.current = loadPositions();
  }

  // ブラウザ任せの復元は、データを後から読み込むページと噛み合わないため自前で管理する
  useEffect(() => {
    if (!('scrollRestoration' in window.history)) return undefined;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  // 表示中のページのスクロール位置を記録し続ける
  useEffect(() => {
    const record = () => {
      lastScrollYRef.current = window.scrollY;
      positionsRef.current[currentKeyRef.current] = window.scrollY;
    };
    const persist = () => savePositions(positionsRef.current);

    lastScrollYRef.current = window.scrollY;
    window.addEventListener('scroll', record, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      window.removeEventListener('scroll', record);
      window.removeEventListener('pagehide', persist);
    };
  }, []);

  // 画面が描かれる前にスクロール位置を決める
  useLayoutEffect(() => {
    // 離れるページの位置を保存（新しいページの描画で値が変わる前に、最後に記録した値を使う）
    if (currentKeyRef.current !== location.key) {
      positionsRef.current[currentKeyRef.current] = lastScrollYRef.current;
      savePositions(positionsRef.current);
    }
    currentKeyRef.current = location.key;

    // POPはブラウザの戻る/進むボタンによる遷移（再読み込みも含む）
    if (navigationType === 'POP') {
      const saved = positionsRef.current[location.key];
      if (typeof saved === 'number') {
        return holdScrollPosition(saved, RESTORE_MS);
      }
      return undefined;
    }

    // PUSH / REPLACE はリンクなどによる通常の遷移
    return holdScrollPosition(0, SETTLE_MS);
  }, [location.key, navigationType]);

  useEffect(() => {
    // Google Analyticsにページビューを送信
    if (typeof gtag === 'function') {
      // 現在のページタイトルを取得
      const pageTitle = document.title;
      // 現在のフルパスを取得
      const pagePath = window.location.pathname + window.location.search + window.location.hash;

      // Google Analyticsにページビューを送信
      gtag('event', 'page_view', {
        page_title: pageTitle,
        page_path: pagePath,
        send_to: 'G-TFTH0DVE14'
      });
    }
  }, [pathname, navigationType]);

  return null;
}

export default ScrollToTop;
