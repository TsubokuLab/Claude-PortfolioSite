import React, { useState, useEffect } from 'react';
import { fetchActivities, fetchTags, fetchWorks } from '../../utils/api';
import { validateActivity } from '../../utils/validation';
import { ErrorState } from '../../components/ui/DataState';
import useUnsavedChanges from '../../hooks/useUnsavedChanges';
import AdminLayout from './AdminLayout';
import MultiTagSelect from './MultiTagSelect';
import './ActivityAdmin.css';

const ActivityAdmin = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingActivity, setEditingActivity] = useState(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [importingFile, setImportingFile] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [availableWorks, setAvailableWorks] = useState([]); // 展示した作品の選択肢（作品詳細ページの展示履歴に使う）
  const [loadError, setLoadError] = useState(false);
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty);

  useEffect(() => {
    let active = true;
    Promise.all([fetchActivities(), fetchTags(), fetchWorks()]).then(([data, tags, works]) => {
      if (!active) return;
      setAvailableTags(tags.activityTags);
      setAvailableWorks(works.map(work => ({ id: work.id, label: work.title, color: '#6b7280' })));
      setActivities(data.map(activity => ({ ...activity,
        type: Array.isArray(activity.type) ? activity.type : [activity.type],
      })));
    }).catch(error => {
      console.error('Failed to load activities:', error);
      if (active) setLoadError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // 新規アクティビティの雛形
  const createNewActivity = () => {
    const newActivity = {
      id: crypto.randomUUID(),
      title: '',
      date: new Date().toISOString().split('T')[0],
      type: availableTags[0] ? [availableTags[0].id] : [],
      description: '',
      venue: '',
      venue_url: '',
      url: ''
    };
    setEditingActivity(newActivity);
  };

  // アクティビティの保存
  const saveActivity = (updatedActivity) => {
    // typeフィールドが配列であることを確認
    const normalizedActivity = {
      ...updatedActivity,
      type: Array.isArray(updatedActivity.type) 
        ? updatedActivity.type 
        : [updatedActivity.type || 'exhibition']
    };
    // 展示作品が未選択なら works 自体を持たせない（timeline.json を余計なキーで汚さない）
    if (!Array.isArray(normalizedActivity.works) || normalizedActivity.works.length === 0) delete normalizedActivity.works;

    try { validateActivity(normalizedActivity, availableTags); } catch (error) { alert(error.message); return; }
    setDirty(true);
    if (activities.find(a => a.id === normalizedActivity.id)) {
      // 既存アクティビティの更新
      const updatedActivities = activities.map(a => 
        a.id === normalizedActivity.id ? normalizedActivity : a
      );
      // 日付順でソート
      const sortedActivities = updatedActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
      setActivities(sortedActivities);
    } else {
      // 新規アクティビティの追加
      const newActivities = [...activities, normalizedActivity];
      // 日付順でソート
      const sortedActivities = newActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
      setActivities(sortedActivities);
    }
    setEditingActivity(null);
  };

  // アクティビティの削除
  const deleteActivity = (id) => {
    if (window.confirm('このアクティビティを削除しますか？')) {
      setActivities(activities.filter(a => a.id !== id)); setDirty(true);
    }
  };

  // JSONのクリップボードコピー
  const copyToClipboard = () => {
    // timeline.json形式に変換
    const timelineData = convertToTimelineFormat(activities);
    const jsonString = JSON.stringify(timelineData, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      alert('timeline.json形式でクリップボードにコピーしました'); setDirty(false);
    }).catch(() => {
      alert('コピーに失敗しました');
    });
  };

  // JSONファイルのダウンロード
  const downloadJson = () => {
    // timeline.json形式に変換
    const timelineData = convertToTimelineFormat(activities);
    const jsonString = JSON.stringify(timelineData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timeline-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); setDirty(false);
  };

  // timeline.json形式への変換
  const convertToTimelineFormat = (activities) => {
    const grouped = activities.reduce((acc, activity) => {
      const year = Number(activity.date.slice(0, 4));
      if (!acc[year]) {
        acc[year] = [];
      }
      
      // ActivityPageと同じ形式に変換（typeは配列形式で保持）
      const event = { ...activity, type: Array.isArray(activity.type) ? activity.type : [activity.type] };
      delete event.category;
      
      acc[year].push(event);
      return acc;
    }, {});

    return Object.keys(grouped)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .map(year => ({
        year: parseInt(year),
        events: grouped[year].sort((a, b) => new Date(b.date) - new Date(a.date))
      }));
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
        if (!Array.isArray(jsonData)) throw new Error('活動データは配列である必要があります。');
        const entries = jsonData[0]?.events ? jsonData.flatMap(group => {
          if (!Array.isArray(group.events)) throw new Error('イベント配列が不正です。');
          return group.events;
        }) : jsonData;
        const ids = new Set();
        const validActivities = entries.map(event => {
          const raw = event.type || event.category;
          const activity = { ...event, id: event.id || crypto.randomUUID(),
            type: Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[,\s]+/).filter(Boolean) : [] };
          validateActivity(activity, availableTags);
          if (ids.has(activity.id)) throw new Error('同じ活動IDが複数あります。');
          ids.add(activity.id);
          return activity;
        });
        
        // 日付順でソート
        const sortedActivities = validActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (window.confirm(`${sortedActivities.length}件のActivityデータをインポートします。\\n現在のデータが置き換えられますがよろしいですか？`)) {
          setActivities(sortedActivities); setDirty(true);
          alert('正常にインポートされました。');
        }
      } catch (error) {
        console.error('JSON import error:', error);
        alert(`JSONファイルの読み込みに失敗しました：\\n${error.message}`);
      } finally {
        setImportingFile(false);
        event.target.value = '';
      }
    };
    
    reader.onerror = () => {
      alert('ファイルの読み込み中にエラーが発生しました。');
      setImportingFile(false);
    };
    
    reader.readAsText(file);
  };

  // タグラベルの取得
  const getTagLabel = (tagId) => {
    const tag = availableTags.find(t => t.id === tagId);
    return tag ? tag.label : tagId;
  };

  if (loadError) return <AdminLayout><ErrorState message="活動またはタグの読み込みに失敗しました。保存を停止しています。" /></AdminLayout>;
  if (loading) {
    return (
      <AdminLayout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>アクティビティデータを読み込んでいます...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="activity-admin">
        <div className="admin-header-section">
          <h1>Activity管理</h1>{dirty && <p role="status">未出力の変更があります。JSONを保存してください。</p>}
          <div className="admin-actions">
            <button onClick={createNewActivity} className="btn btn-primary">
              新規アクティビティ追加
            </button>
            <button onClick={() => setShowJsonPreview(!showJsonPreview)} className="btn btn-secondary">
              {showJsonPreview ? 'JSONを隠す' : 'JSONプレビュー'}
            </button>
          </div>
        </div>

        {showJsonPreview && (
          <div className="json-preview-section">
            <div className="json-preview-header">
              <h3>timeline.json プレビュー</h3>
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
              {JSON.stringify(convertToTimelineFormat(activities), null, 2)}
            </pre>
          </div>
        )}

        <div className="activities-list">
          <h2>アクティビティ一覧 ({activities.length}件)</h2>
          {activities.length === 0 ? (
            <div className="empty-state">
              <p>アクティビティがまだ登録されていません</p>
              <button onClick={createNewActivity} className="btn btn-primary">
                最初のアクティビティを追加
              </button>
            </div>
          ) : (
            <div className="activities-timeline">
              {activities.map((activity) => (
                <div key={activity.id} className="activity-card">
                  <div className="activity-date">
                    {new Date(activity.date).toLocaleDateString('ja-JP', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                  <div className="activity-content">
                    <div className="activity-header">
                      <div className="activity-info">
                        <h3>{activity.title || '無題'}</h3>
                        <div className="activity-tags">
                          {(Array.isArray(activity.type) ? activity.type : [activity.type]).map((tagId, index) => {
                            const tagConfig = availableTags.find(t => t.id === tagId);
                            return (
                              <span 
                                key={index} 
                                className={`activity-tag ${tagId}`}
                                style={{
                                  backgroundColor: tagConfig ? `${tagConfig.color}20` : 'rgba(102, 126, 234, 0.1)',
                                  color: tagConfig ? tagConfig.color : '#667eea',
                                  border: `1px solid ${tagConfig ? tagConfig.color : '#667eea'}`
                                }}
                              >
                                {getTagLabel(tagId)}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="activity-actions">
                        <button
                          onClick={() => setEditingActivity(activity)}
                          className="btn btn-small btn-outline"
                        >
                          編集
                        </button>
                        <button
                          onClick={() => deleteActivity(activity.id)}
                          className="btn btn-small btn-danger"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                    <div className="activity-details">
                      {activity.venue && (
                        <p className="activity-venue">
                          📍 {activity.venue_url ? (
                            <a href={activity.venue_url} target="_blank" rel="noopener noreferrer">
                              {activity.venue}
                            </a>
                          ) : (
                            activity.venue
                          )}
                        </p>
                      )}
                      {activity.description && (
                        <p className="activity-description">{activity.description}</p>
                      )}
                      {activity.url && (
                        <p className="activity-link">
                          <a href={activity.url} target="_blank" rel="noopener noreferrer">
                            🔗 詳細リンク
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editingActivity && (
          <ActivityEditModal
            activity={editingActivity}
            availableTags={availableTags}
            availableWorks={availableWorks}
            onSave={saveActivity}
            onCancel={() => setEditingActivity(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// アクティビティ編集モーダル
const ActivityEditModal = ({ activity, availableTags, availableWorks, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    ...activity,
    type: Array.isArray(activity.type) ? activity.type : [activity.type || 'exhibition']
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('タイトルは必須です');
      return;
    }
    if (!formData.date) {
      alert('日付は必須です');
      return;
    }
    if (!formData.type || formData.type.length === 0) {
      alert('少なくとも1つのタイプを選択してください');
      return;
    }
    onSave(formData);
  };

  // フォーム全体でのEnterキー送信を防止
  const handleFormKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{activity.title ? 'アクティビティ編集' : '新規アクティビティ追加'}</h2>
          <button onClick={onCancel} className="modal-close">×</button>
        </div>
        
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown} className="activity-form">
          <div className="form-grid">
            <div className="form-group">
              <label>タイトル *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="アクティビティタイトル"
                required
              />
            </div>

            <div className="form-group">
              <label>日付 *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>タイプ *（複数選択可能）</label>
            <MultiTagSelect
              options={availableTags}
              value={formData.type}
              onChange={(value) => handleChange('type', value)}
              placeholder="タイプを選択"
            />
          </div>

          <div className="form-group">
            <label>展示した作品（複数選択可能・作品詳細ページの「展示履歴」に表示）</label>
            <MultiTagSelect
              options={availableWorks}
              value={formData.works || []}
              onChange={(value) => handleChange('works', value)}
            />
          </div>

          <div className="form-group">
            <label>会場・場所</label>
            <input
              type="text"
              value={formData.venue || ''}
              onChange={(e) => handleChange('venue', e.target.value)}
              placeholder="開催場所・会場名"
            />
          </div>

          <div className="form-group">
            <label>場所URL</label>
            <input
              type="url"
              value={formData.venue_url || ''}
              onChange={(e) => handleChange('venue_url', e.target.value)}
              placeholder="https://example.com/venue"
            />
          </div>

          <div className="form-group">
            <label>説明文</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="アクティビティの詳細説明"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>関連URL</label>
            <input
              type="url"
              value={formData.url || ''}
              onChange={(e) => handleChange('url', e.target.value)}
              placeholder="https://example.com"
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

export default ActivityAdmin;