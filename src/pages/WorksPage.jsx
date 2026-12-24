import React, { useState, useEffect } from 'react';
import { fetchWorks, fetchTags, fetchImageManifest } from '../utils/api';
import { Link, useSearchParams } from 'react-router-dom';
import WorkImage from '../components/ui/WorkImage';
import { ErrorState } from '../components/ui/DataState';
import { resolveThumbUrl } from '../utils/thumbnails';
import './WorksPage.css';

const WorksPage = () => {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const requestedFilter = params.get('category') || 'all';
  const layout = params.get('layout') === 'list' ? 'list' : 'grid';
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [worksTags, setWorksTags] = useState([]); // タグ設定
  const [manifest, setManifest] = useState({}); // 画像マニフェスト


  // 作品データとタグ設定の取得
  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true); setError(false);
      try {
        const [worksData, tagsData, imageManifest] = await Promise.all([
          fetchWorks(),
          fetchTags(),
          fetchImageManifest()
        ]);
        if (!active) return;
        setWorks(worksData);
        setWorksTags(tagsData.worksTags || []);
        setManifest(imageManifest);
      } catch (error) {
        console.error('Failed to load data:', error);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    
    loadData();
    return () => { active = false; };
  }, [retry]);

  const available = new Set(works.map(work => work.category));
  const sortedCategories = ['all', ...worksTags.map(tag => tag.id).filter(id => available.has(id)),
    ...[...available].filter(id => !worksTags.some(tag => tag.id === id)).sort()];
  const filter = sortedCategories.includes(requestedFilter) ? requestedFilter : 'all';
  const filteredWorks = filter === 'all' ? works : works.filter(work => work.category === filter);
  const getCategoryLabel = category => category === 'all' ? 'すべて' : worksTags.find(t => t.id === category)?.label || category;
  const setOption = (key, value, defaultValue) => {
    const next = new URLSearchParams(params);
    if (value === defaultValue) next.delete(key); else next.set(key, value);
    setParams(next, { replace: true });
  };
  const handleFilterChange = category => setOption('category', category, 'all');
  const handleLayoutChange = newLayout => setOption('layout', newLayout, 'grid');
  if (error) return <ErrorState onRetry={() => setRetry(n => n + 1)} />;
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>作品データを読み込んでいます...</p>
      </div>
    );
  }

  return (
    <div className="works-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Works</h1>
          <p className="page-description">
            インタラクティブなメディアアート作品や展示の記録です。
            現実世界での「体験」をデジタル技術で拡張し、
            現実とデジタルの境界を曖昧にする作品を中心に制作しています。
          </p>
        </div>

        <div className="works-controls">
          <div className="works-filter">
            {sortedCategories.map((category) => {
              const tagConfig = worksTags.find(t => t.id === category);
              return (
                <button
                  key={category}
                  className={`filter-button ${filter === category ? 'active' : ''}`}
                  onClick={() => handleFilterChange(category)}
                  aria-pressed={filter === category}
                  style={category !== 'all' && tagConfig ? {
                    '--tag-color': tagConfig.color,
                    '--tag-bg': `${tagConfig.color}15`
                  } : {}}
                >
                  {getCategoryLabel(category)}
                </button>
              );
            })}
          </div>
          
          <div className="works-layout-options">
            <button
              className={`layout-button ${layout === 'grid' ? 'active' : ''}`}
              onClick={() => handleLayoutChange('grid')} aria-pressed={layout === 'grid'}
              aria-label="グリッド表示"
            >
              Grid
            </button>
            <button
              className={`layout-button ${layout === 'list' ? 'active' : ''}`}
              onClick={() => handleLayoutChange('list')} aria-pressed={layout === 'list'}
              aria-label="リスト表示"
            >
              List
            </button>
          </div>
        </div>

        {filteredWorks.length > 0 ? (
          <div key={filter} className={`works-container ${layout === 'grid' ? 'grid-layout' : 'list-layout'}`}>
            {filteredWorks.map((work, index) => (
              <div 
                key={work.id}
                className="work-item"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Link 
                  to={`/works/${work.id}`} state={{ fromWorks: '/works' + location.search }}
                  className="work-link"
                >
                  <div className="work-thumbnail">
                    <WorkImage className="work-image" src={resolveThumbUrl(work, manifest)} alt={work.title} loading={index < 3 ? "eager" : "lazy"} decoding="async" />
                    <div className="work-overlay">
                      <span className="view-details">詳細を見る</span>
                    </div>
                  </div>
                  
                  <div className="work-info">
                    <h2 className="work-title">{work.title}</h2>
                    <div className="work-meta">
                      <span 
                        className="work-category"
                        style={(() => {
                          const tagConfig = worksTags.find(t => t.id === work.category);
                          return tagConfig ? {
                            backgroundColor: `${tagConfig.color}20`,
                            color: tagConfig.color,
                            border: `1px solid ${tagConfig.color}`
                          } : {};
                        })()} 
                      >
                        {getCategoryLabel(work.category)}
                      </span>
                      <span className="work-year">{work.year}</span>
                    </div>
                    {layout === 'list' && (
                      <p className="work-description">{work.description}</p>
                    )}
                    {layout === 'list' && work.awards && work.awards.length > 0 && (
                      <div className="work-awards">
                        {work.awards.map((award, idx) => (
                          <span key={idx} className="work-award">{award}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-works">
            <p>選択したカテゴリーの作品はまだありません。</p>
          </div>
        )}
      </div>
    </div>
  );
};



export default WorksPage;