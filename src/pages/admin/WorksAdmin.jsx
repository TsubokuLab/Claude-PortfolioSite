import React, { useState, useEffect } from 'react';
import { fetchWorks, fetchTags } from '../../utils/api';
import { validateWork, validateWorks } from '../../utils/validation';
import { ErrorState } from '../../components/ui/DataState';
import useUnsavedChanges from '../../hooks/useUnsavedChanges';
import AdminLayout from './AdminLayout';
import CustomSelect from './CustomSelect';
import './WorksAdmin.css';

const WorksAdmin = () => {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingWork, setEditingWork] = useState(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [importingFile, setImportingFile] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty);

  useEffect(() => {
    let active = true;
    Promise.all([fetchWorks(), fetchTags()]).then(([data, tags]) => {
      if (!active) return;
      setWorks(data); setCategories(tags.worksTags);
    }).catch(error => {
      console.error('Failed to load works editor:', error);
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // 新規作品の雛形
  const createNewWork = () => {
    const newWork = {
      id: '',
      title: '',
      description: '',
      category: categories[0]?.id || '',
      year: new Date().getFullYear(),
      thumbnail: '',
      images: [],
      youtube: '',
      awards: [],
      collaborators: [],
      technology: [],
      exhibition: '',
      duration: '',
      materials: '',
      links: []
    };
    setEditingWork(newWork);
  };

  // Existing IDs are public URLs; only new records may choose an ID.
  const saveWork = (updatedWork) => {
    try {
      validateWork(updatedWork, categories);
      if (editingWork.id && updatedWork.id !== editingWork.id) throw new Error('既存の作品IDは変更できません。');
      if (!editingWork.id && works.some(work => work.id === updatedWork.id)) throw new Error('作品IDが重複しています。');
      const next = editingWork.id ? works.map(w => w.id === editingWork.id ? updatedWork : w) : [...works, updatedWork];
      validateWorks(next, categories);
      setWorks(next.sort((a, b) => b.year - a.year)); setDirty(true); setEditingWork(null);
    } catch (error) { alert(error.message); }
  };

  // 作品の削除
  const deleteWork = (id) => {
    if (window.confirm('この作品を削除しますか？')) {
      setWorks(works.filter(w => w.id !== id)); setDirty(true);
    }
  };

  // ドラッグ&ドロップでの並び替え
  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (index) => {
    if (draggedIndex === null) return;
    if (works[draggedIndex]?.year !== works[index]?.year) { setDraggedIndex(null); alert('公開一覧は制作年順です。同じ年の作品内で並び替えてください。'); return; }
    
    const newWorks = [...works];
    const draggedItem = newWorks[draggedIndex];
    newWorks.splice(draggedIndex, 1);
    newWorks.splice(index, 0, draggedItem);
    
    setWorks(newWorks); setDirty(true);
    setDraggedIndex(null);
  };

  // JSONのクリップボードコピー
  const copyToClipboard = () => {
    try { validateWorks(works, categories); } catch (error) { alert(error.message); return; }
    const jsonString = JSON.stringify(works, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      alert('JSONデータをクリップボードにコピーしました'); setDirty(false);
    }).catch(() => {
      alert('コピーに失敗しました');
    });
  };

  // JSONファイルのダウンロード
  const downloadJson = () => {
    try { validateWorks(works, categories); } catch (error) { alert(error.message); return; }
    const jsonString = JSON.stringify(works, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `works-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); setDirty(false);
  };

  // JSONファイルのインポート
  const handleFileImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!/\.json$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
      alert('適切なJSONファイルを選択してください。');
      return;
    }
    
    setImportingFile(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(e.target.result);
        
        // データ構造の簡単な検証
        if (!Array.isArray(jsonData)) {
          throw new Error('データはWorks配列である必要があります。');
        }
        
        // Preserve unknown fields; reject invalid imports atomically.
        const validWorks = validateWorks(jsonData, categories);

        if (window.confirm(`${validWorks.length}件のWorksデータをインポートします。\n現在のデータが置き換えられますがよろしいですか？`)) {
          setWorks([...validWorks].sort((a, b) => b.year - a.year)); setDirty(true);
          alert('正常にインポートされました。');
        }
      } catch (error) {
        console.error('JSON import error:', error);
        alert(`JSONファイルの読み込みに失敗しました：\n${error.message}`);
      } finally {
        setImportingFile(false);
        // inputフィールドをリセット
        event.target.value = '';
      }
    };
    
    reader.onerror = () => {
      alert('ファイルの読み込み中にエラーが発生しました。');
      setImportingFile(false);
    };
    
    reader.readAsText(file);
  };

  if (loadError) return <AdminLayout><ErrorState message="作品またはタグの読み込みに失敗しました。保存を停止しています。" /></AdminLayout>;
  if (loading) {
    return (
      <AdminLayout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>作品データを読み込んでいます...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="works-admin">
        <div className="admin-header-section">
          <h1>Works管理</h1>{dirty && <p role="status">未出力の変更があります。JSONを保存して元ファイルを更新してください。</p>}
          <div className="admin-actions">
            <button onClick={createNewWork} className="btn btn-primary">
              新規作品追加
            </button>
            <button onClick={() => setShowJsonPreview(!showJsonPreview)} className="btn btn-secondary">
              {showJsonPreview ? 'JSONを隠す' : 'JSONプレビュー'}
            </button>
          </div>
        </div>

        {showJsonPreview && (
          <div className="json-preview-section">
            <div className="json-preview-header">
              <h3>JSONプレビュー</h3>
              <div className="json-actions">
                <label className="btn btn-outline file-upload-btn">
                  {importingFile ? '読み込み中...' : '📁 インポート'}
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    style={{ display: 'none' }}
                    disabled={importingFile}
                  />
                </label>
                <button onClick={copyToClipboard} className="btn btn-outline">
                  📋 コピー
                </button>
                <button onClick={downloadJson} className="btn btn-outline">
                  💾 ダウンロード
                </button>
              </div>
            </div>
            <pre className="json-preview">
              {JSON.stringify(works, null, 2)}
            </pre>
          </div>
        )}

        <div className="works-list">
          <h2>作品一覧 ({works.length}件)</h2>
          {works.length === 0 ? (
            <div className="empty-state">
              <p>作品がまだ登録されていません</p>
              <button onClick={createNewWork} className="btn btn-primary">
                最初の作品を追加
              </button>
            </div>
          ) : (
            <div className="works-grid">
              {works.map((work, index) => (
                <div
                  key={work.id}
                  className="work-card"
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(index)}
                >
                  <div className="work-card-header">
                    <div className="work-info">
                      <h3>{work.title || '無題'}</h3>
                      <p className="work-meta">
                        {work.category} • {work.year}
                      </p>
                    </div>
                    <div className="work-actions">
                      <button
                        onClick={() => setEditingWork(work)}
                        className="btn btn-small btn-outline"
                      >
                        編集
                      </button>
                      <button
                        onClick={() => deleteWork(work.id)}
                        className="btn btn-small btn-danger"
                      >
                        削除
                      </button>
                    </div>
                  </div>
                  <div className="work-card-content">
                    <p className="work-description">
                      {work.description || '説明なし'}
                    </p>
                    {work.awards && work.awards.length > 0 && (
                      <div className="work-awards">
                        🏆 {work.awards.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editingWork && (
          <WorkEditModal
            work={editingWork}
            onSave={saveWork}
            categories={categories}
            onCancel={() => setEditingWork(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// 作品編集モーダル
const WorkEditModal = ({ work, onSave, onCancel, categories }) => {
  const [formData, setFormData] = useState(work);
  const [youtubePreview, setYoutubePreview] = useState(null);

  // YouTube ID が変わったらプレビューを取得（複数ある場合は先頭をプレビューする）
  useEffect(() => {
    const [id] = Array.isArray(formData.youtube) ? formData.youtube : [formData.youtube];
    if (!id || !/^[\w-]{11}$/.test(id)) {
      setYoutubePreview(null);
      return;
    }
    setYoutubePreview({ loading: true });
    const controller = new AbortController();
    fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => setYoutubePreview({ title: data.title, thumbnail: data.thumbnail_url }))
      .catch(error => { if (error.name !== 'AbortError') setYoutubePreview({ error: true }); });
    return () => controller.abort();
  }, [formData.youtube]);

  const categoryOptions = categories.map(tag => ({ value: tag.id, label: tag.label }));

  // YouTube URL または ID から Video ID を抽出
  const parseYouTubeId = (input) => {
    const str = input.trim();
    // 既に ID のみ（英数字・ハイフン・アンダースコア 11文字）
    if (/^[\w-]{11}$/.test(str)) return str;
    try {
      const url = new URL(str);
      // https://youtu.be/VIDEO_ID
      if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('?')[0];
      // https://www.youtube.com/watch?v=VIDEO_ID
      if (url.searchParams.get('v')) return url.searchParams.get('v');
      // https://www.youtube.com/embed/VIDEO_ID
      const embedMatch = url.pathname.match(/\/embed\/([\w-]+)/);
      if (embedMatch) return embedMatch[1];
    } catch (_) {}
    return str; // パース失敗時はそのまま
  };

  // 入力欄はカンマ区切りで複数の動画を受け付ける。
  // 1本なら文字列、複数なら配列として保存する（works.json のどちらの形式にも対応）
  const parseYouTubeField = (input) => {
    const ids = input
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(parseYouTubeId);
    if (ids.length === 0) return '';
    return ids.length === 1 ? ids[0] : ids;
  };

  const youtubeFieldValue = Array.isArray(formData.youtube)
    ? formData.youtube.join(', ')
    : (formData.youtube || '');

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (field, value) => {
    const array = value.split('\n');
    setFormData(prev => ({ ...prev, [field]: array }));
  };

  // links用: 各行を "ラベル|URL" 形式でパース
  const handleLinksChange = (value) => {
    const links = value.split('\n').map(line => {
      const separatorIndex = line.indexOf('|');
      if (separatorIndex === -1) {
        return { label: '', url: line.trim() };
      }
      return {
        label: line.substring(0, separatorIndex).trim(),
        url: line.substring(separatorIndex + 1).trim()
      };
    });
    setFormData(prev => ({ ...prev, links }));
  };

  // links表示用: [{label, url}] → "ラベル|URL" 形式に変換
  const linksToText = (links) => {
    if (!links || links.length === 0) return '';
    return links.map(link => link.label ? `${link.label}|${link.url}` : link.url).join('\n');
  };

  const handleSubmit = (e) => {

    // 送信前に空行などの削除を行う
    const updated = { ...formData };
    updated.images = (formData.images || []).filter(item => item.trim() !== '');
    updated.awards = (formData.awards || []).filter(item => item.trim() !== '');
    updated.collaborators = (formData.collaborators || []).filter(item => item.trim() !== '');
    updated.technology = (formData.technology || []).filter(item => item.trim() !== '');
    updated.links = (formData.links || []).filter(item => item.url && item.url.trim() !== '');
    
    e.preventDefault();
    if (!formData.id.trim()) {
      alert('Work ID は必須です');
      return;
    }
    if (!formData.title.trim()) {
      alert('タイトルは必須です');
      return;
    }
    onSave(updated);
  };

  // textareaでのEnterキーイベントを処理（フォーム送信を防止）
  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Enterキーのイベント伝播を停止してフォーム送信を防止
      e.stopPropagation();
      // デフォルト動作（改行）は許可する
    }
  };

  // フォーム全体でのEnterキー送信を防止
  const handleFormKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      // textarea以外でのEnterキーはフォーム送信を防止
      e.preventDefault();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{work.title ? '作品編集' : '新規作品追加'}</h2>
          <button onClick={onCancel} className="modal-close">×</button>
        </div>
        
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown} className="work-form">
          <div className="form-group">
            <label>Work ID *</label>
            <input
              type="text"
              value={formData.id}
              readOnly={Boolean(work.id)}
              pattern="[A-Za-z0-9_-]+"
              onChange={(e) => handleChange('id', e.target.value.replace(/\s+/g, '-'))}
              placeholder="my-work-2024"
              required
            />
            <p className="form-hint">既存作品のIDは変更できません。URLと画像フォルダ名に使用されます（例: <code>public/images/works/<strong>{formData.id || 'my-work-2024'}</strong>/</code>）</p>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>タイトル *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="作品タイトル"
                required
              />
            </div>

            <div className="form-group">
              <label>カテゴリー</label>
              <CustomSelect
                options={categoryOptions}
                value={formData.category}
                onChange={(value) => handleChange('category', value)}
                placeholder="カテゴリーを選択"
              />
            </div>

            <div className="form-group">
              <label>制作年</label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => handleChange('year', parseInt(e.target.value))}
                min="2000"
                max={new Date().getFullYear() + 1}
              />
            </div>

            <div className="form-group">
              <label>サムネイル画像パス</label>
              <input
                type="text"
                value={formData.thumbnail}
                onChange={(e) => handleChange('thumbnail', e.target.value)}
                placeholder="images/works/example/thumbnail.jpg"
              />
            </div>

            <div className="form-group">
              <label>YouTube</label>
              <input
                type="text"
                value={youtubeFieldValue}
                onChange={(e) => handleChange('youtube', parseYouTubeField(e.target.value))}
                placeholder="Video ID または URL。複数ある場合はカンマ区切り"
              />
              {youtubePreview && (
                <div className="youtube-preview">
                  {youtubePreview.loading && (
                    <p className="youtube-preview-loading">読み込み中...</p>
                  )}
                  {youtubePreview.error && (
                    <p className="youtube-preview-error">⚠ 動画が見つかりません。ID を確認してください。</p>
                  )}
                  {youtubePreview.title && (
                    <div className="youtube-preview-content">
                      <img src={youtubePreview.thumbnail} alt={youtubePreview.title} />
                      <div className="youtube-preview-info">
                        <p className="youtube-preview-title">{youtubePreview.title}</p>
                        <a
                          href={`https://www.youtube.com/watch?v=${formData.youtube}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="youtube-preview-link"
                        >
                          YouTubeで確認 ↗
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>説明文</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="作品の説明文"
              rows="4"
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>会場・場所</label>
              <input
                type="text"
                value={formData.exhibition || ''}
                onChange={(e) => handleChange('exhibition', e.target.value)}
                placeholder="展示会場・イベント名"
              />
            </div>

            <div className="form-group">
              <label>期間・日程</label>
              <input
                type="text"
                value={formData.duration || ''}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder="2023年4月1日-30日"
              />
            </div>
          </div>

          <div className="form-group">
            <label>使用技術・材料</label>
            <input
              type="text"
              value={formData.materials || ''}
              onChange={(e) => handleChange('materials', e.target.value)}
              placeholder="Arduino, Processing, センサー等"
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>受賞歴（1行1項目）</label>
              <textarea
                className="multi-line-input"
                value={formData.awards?.join('\n') || ''}
                onChange={(e) => handleArrayChange('awards', e.target.value)}
                placeholder="グランプリ受賞&#10;優秀賞受賞&#10;特別賞受賞"
                rows="4"
              />
            </div>

            <div className="form-group">
              <label>協力者（1行1名）</label>
              <textarea
                className="multi-line-input"
                value={formData.collaborators?.join('\n') || ''}
                onChange={(e) => handleArrayChange('collaborators', e.target.value)}
                placeholder="田中太郎&#10;佐藤花子&#10;鈴木一郎"
                rows="4"
              />
            </div>
          </div>

          <div className="form-group">
            <label>技術スタック（1行1項目）</label>
            <textarea
              className="multi-line-input"
              value={formData.technology?.join('\n') || ''}
              onChange={(e) => handleArrayChange('technology', e.target.value)}
              placeholder="Unity&#10;C#&#10;OpenCV&#10;Arduino&#10;Processing"
              rows="5"
            />
          </div>

          <div className="form-group">
            <label>画像パス（1行1パス）</label>
            <textarea
              className="multi-line-input"
              value={formData.images?.join('\n') || ''}
              onChange={(e) => handleArrayChange('images', e.target.value)}
              placeholder="./images/works/example1.jpg&#10;./images/works/example2.jpg&#10;./images/works/example3.jpg&#10;./images/works/example4.jpg"
              rows="5"
            />
          </div>

          <div className="form-group">
            <label>リンク（1行1項目 / 形式: ラベル|URL）</label>
            <textarea
              className="multi-line-input"
              value={linksToText(formData.links)}
              onChange={(e) => handleLinksChange(e.target.value)}
              placeholder="公式サイト|https://example.com&#10;ワールドURL|https://vrchat.com/..."
              rows="4"
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onCancel} className="btn btn-outline">
              キャンセル
            </button>
            <button type="submit" className="btn btn-primary">
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorksAdmin;