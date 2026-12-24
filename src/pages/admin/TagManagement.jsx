import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { fetchTags, fetchWorks, fetchTimeline } from '../../utils/api';
import { validateTag } from '../../utils/validation';
import { ErrorState } from '../../components/ui/DataState';
import useUnsavedChanges from '../../hooks/useUnsavedChanges';
import './TagManagement.css';

const TagManagement = () => {
  // JSONファイルから読み込んだタグ設定
  const [worksTags, setWorksTags] = useState([]);
  const [activityTags, setActivityTags] = useState([]);
  const [editingTag, setEditingTag] = useState(null);
  const [tagType, setTagType] = useState('works'); // 'works' or 'activity'
  const [loading, setLoading] = useState(true);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [usage, setUsage] = useState({ works: {}, activity: {} });
  const [loadError, setLoadError] = useState(false);
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty);

  // コンポーネントマウント時にJSONファイルから読み込み
  useEffect(() => {
    let active = true;
    Promise.all([fetchTags(), fetchWorks(), fetchTimeline()]).then(([tags, works, timeline]) => {
      if (!active) return;
      setWorksTags(tags.worksTags); setActivityTags(tags.activityTags);
      const counts = { works: Object.create(null), activity: Object.create(null) };
      for (const work of works) counts.works[work.category] = (counts.works[work.category] || 0) + 1;
      for (const y of timeline) for (const event of y.events) for (const type of (Array.isArray(event.type) ? event.type : [event.type])) counts.activity[type] = (counts.activity[type] || 0) + 1;
      setUsage(counts);
    }).catch(error => {
      console.error('Failed to load tag references:', error);
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // 新規タグ作成
  const createNewTag = () => {
    const newTag = {
      id: `new_${Date.now()}`,
      label: '',
      color: '#667eea'
    };
    setEditingTag({ ...newTag, isNew: true });
  };

  const saveTag = updated => {
    const target = tagType === 'works' ? worksTags : activityTags;
    const setTarget = tagType === 'works' ? setWorksTags : setActivityTags;
    const { isNew, ...tag } = updated;
    try {
      validateTag(tag);
      if (isNew && target.some(t => t.id === tag.id)) throw new Error('タグIDが重複しています。');
      if (!isNew && tag.id !== editingTag.id) throw new Error('既存のタグIDは変更できません。');
      setTarget(isNew ? [...target, tag] : target.map(t => t.id === editingTag.id ? tag : t));
      setEditingTag(null); setDirty(true);
    } catch (error) { alert(error.message); }
  };
  const deleteTag = tagId => {
    const target = tagType === 'works' ? worksTags : activityTags;
    const setTarget = tagType === 'works' ? setWorksTags : setActivityTags;
    const count = usage[tagType][tagId] || 0;
    if (count) { alert(`${count}件が使用中です。先に作品・活動側のタグを変更してください。`); return; }
    if (window.confirm('未使用のタグを削除しますか？')) {
      setTarget(target.filter(t => t.id !== tagId)); setDirty(true);
    }
  };

  // JSONエクスポート機能
  const exportTags = () => {
    const tagsData = {
      worksTags,
      activityTags,
      exportedAt: new Date().toISOString(),
      usage: {
        note: 'このファイルを /public/data/tags.json として保存してください。',
        worksUsage: '作品のカテゴリ分類とフィルタリングに使用されます。',
        activityUsage: 'アクティビティのタイプ分類とフィルタリングに使用されます（複数選択可能）。',
        instruction: 'エクスポート後、このファイルを /public/data/tags.json として保存し、サイトを再ビルドしてください。'
      }
    };
    
    const jsonString = JSON.stringify(tagsData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tags-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); setDirty(false);
    
    alert('タグ設定をエクスポートしました。\n\n手順：\n1. ダウンロードしたファイルを /public/data/tags.json に置き換え\n2. サイトを再ビルドして変更を反映');
  };

  // JSONプレビュー用のデータ生成
  const generateJsonPreview = () => {
    return {
      worksTags,
      activityTags,
      exportedAt: new Date().toISOString(),
      usage: {
        note: 'このファイルを /public/data/tags.json として保存してください。',
        worksUsage: '作品のカテゴリ分類とフィルタリングに使用されます。',
        activityUsage: 'アクティビティのタイプ分類とフィルタリングに使用されます（複数選択可能）。',
        instruction: 'エクスポート後、このファイルを /public/data/tags.json として保存し、サイトを再ビルドしてください。'
      }
    };
  };

  // JSONのクリップボードコピー
  const copyToClipboard = () => {
    const tagsData = generateJsonPreview();
    const jsonString = JSON.stringify(tagsData, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      alert('tags.json の内容をクリップボードにコピーしました'); setDirty(false);
    }).catch(() => {
      alert('コピーに失敗しました');
    });
  };

  const currentTags = tagType === 'works' ? worksTags : activityTags;

  if (loadError) return <AdminLayout><ErrorState message="タグまたは参照データの読み込みに失敗しました。保存・削除を停止しています。" /></AdminLayout>;
  if (loading) {
    return (
      <AdminLayout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>タグ設定を読み込んでいます...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="tag-management">
        <div className="tag-management-header">
          {dirty && <p role="status">未出力の変更があります。JSONを保存してください。</p>}
          <h1>タグ管理</h1>
          <div className="header-actions">
            <button onClick={() => setShowJsonPreview(!showJsonPreview)} className="btn btn-secondary">
              {showJsonPreview ? 'JSONを隠す' : 'JSONプレビュー'}
            </button>
            <button onClick={exportTags} className="btn btn-primary">
              📥 エクスポート
            </button>
            <button onClick={createNewTag} className="btn btn-primary">
              新規タグ追加
            </button>
          </div>
        </div>

        {/* JSONプレビューセクション */}
        {showJsonPreview && (
          <div className="json-preview-section">
            <div className="json-preview-header">
              <h3>tags.json プレビュー</h3>
              <div className="json-actions">
                <button onClick={copyToClipboard} className="btn btn-outline">
                  📋 コピー
                </button>
                <button onClick={exportTags} className="btn btn-outline">
                  💾 ダウンロード
                </button>
              </div>
            </div>
            <pre className="json-preview">
              {JSON.stringify(generateJsonPreview(), null, 2)}
            </pre>
          </div>
        )}

        {/* タブ切り替え */}
        <div className="tag-type-tabs">
          <button 
            className={`tab-button ${tagType === 'works' ? 'active' : ''}`}
            onClick={() => setTagType('works')}
          >
            Worksカテゴリ ({worksTags.length})
          </button>
          <button 
            className={`tab-button ${tagType === 'activity' ? 'active' : ''}`}
            onClick={() => setTagType('activity')}
          >
            Activityタイプ ({activityTags.length})
          </button>
        </div>

        {/* タグリスト */}
        <div className="tags-list">
          <div className="tags-grid">
            {currentTags.map(tag => (
              <div key={tag.id} className="tag-card">
                <div className="tag-preview">
                  <span 
                    className="tag-color-indicator" 
                    style={{ backgroundColor: tag.color }}
                  ></span>
                  <span className="tag-label">{tag.label}</span>
                  <span className="tag-id">({tag.id})・{usage[tagType][tag.id] || 0}件使用</span>
                </div>
                <div className="tag-actions">
                  <button 
                    onClick={() => setEditingTag(tag)}
                    className="btn btn-small btn-outline"
                  >
                    編集
                  </button>
                  <button 
                    onClick={() => deleteTag(tag.id)} disabled={Boolean(usage[tagType][tag.id])}
                    className="btn btn-small btn-danger"
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 使用状況の説明 */}
        <div className="tag-usage-info">
          <h3>タグの使用方法</h3>
          <div className="usage-grid">
            <div className="usage-item">
              <h4>Worksカテゴリ</h4>
              <ul>
                <li>作品の種類やジャンルを分類</li>
                <li>Works一覧ページでのフィルタリングに使用</li>
                <li>作品詳細ページでのカテゴリ表示</li>
              </ul>
            </div>
            <div className="usage-item">
              <h4>Activityタイプ</h4>
              <ul>
                <li>活動の種類を分類（複数選択可能）</li>
                <li>Activityページでのフィルタリングに使用</li>
                <li>タイムライン表示でのバッジ表示</li>
              </ul>
            </div>
          </div>
        </div>

        {/* タグ編集モーダル */}
        {editingTag && (
          <TagEditModal
            tag={editingTag}
            tagType={tagType}
            onSave={saveTag}
            onCancel={() => setEditingTag(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// タグ編集モーダル
const TagEditModal = ({ tag, tagType, onSave, onCancel }) => {
  const [formData, setFormData] = useState(tag);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.label.trim()) {
      alert('ラベルは必須です');
      return;
    }
    if (!formData.id.trim()) {
      alert('IDは必須です');
      return;
    }
    onSave(formData);
  };

  const presetColors = [
    '#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b',
    '#fa709a', '#fee140', '#a8edea', '#ff6b6b', '#4ecdc4',
    '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7'
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{tag.isNew ? '新規タグ追加' : 'タグ編集'} - {tagType === 'works' ? 'Works' : 'Activity'}</h2>
          <button onClick={onCancel} className="modal-close">×</button>
        </div>

        <form onSubmit={handleSubmit} className="tag-form">
          <div className="form-group">
            <label>ID *</label>
            <input
              type="text"
              value={formData.id}
              readOnly={!tag.isNew}
              onChange={(e) => handleChange('id', e.target.value)}
              placeholder="英数字・ハイフン・アンダースコアのみ"
              pattern="[a-zA-Z0-9_-]+"
              required
            />
            <small>システム内部で使用される識別子です。既存のIDは参照を保護するため変更できません。</small>
          </div>

          <div className="form-group">
            <label>表示ラベル *</label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) => handleChange('label', e.target.value)}
              placeholder="ユーザーに表示される名前"
              required
            />
          </div>

          <div className="form-group">
            <label>色</label>
            <div className="color-picker-section">
              <input
                type="color"
                value={formData.color}
                onChange={(e) => handleChange('color', e.target.value)}
                className="color-input"
              />
              <span className="color-value">{formData.color}</span>
            </div>
            
            <div className="preset-colors">
              <span className="preset-label">プリセット色:</span>
              <div className="preset-colors-grid">
                {presetColors.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`preset-color ${formData.color === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleChange('color', color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>プレビュー</label>
            <div className="tag-preview-display">
              <span 
                className="tag-badge" 
                style={{ 
                  backgroundColor: formData.color,
                  color: '#fff',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}
              >
                {formData.label || 'タグプレビュー'}
              </span>
            </div>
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

export default TagManagement;