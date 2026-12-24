export function LoadingState({ message = '読み込み中...' }) {
  return <div className="loading-container" role="status"><div className="loading-spinner" aria-hidden="true" /><p>{message}</p></div>;
}
export function ErrorState({ message = 'データの読み込みに失敗しました。', onRetry }) {
  return <div className="loading-container" role="alert"><p>{message}</p><button type="button" className="button secondary" onClick={onRetry || (() => window.location.reload())}>再読み込み</button></div>;
}
