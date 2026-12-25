import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchWorks, fetchImageManifest, fetchTags, fetchActivities } from '../utils/api';
import ScrollAnimation from '../components/animations/ScrollAnimation';
import { resolveThumbUrl, getYouTubeIds, youTubeThumbUrl, resolveGalleryImages } from '../utils/thumbnails';
import { safeExternalUrl } from '../utils/validation';
import { getAssetPath } from '../utils/paths';
import WorkImage from '../components/ui/WorkImage';
import { ErrorState, LoadingState } from '../components/ui/DataState';
import NotFoundPage from './NotFoundPage';
import './WorkDetailPage.css';

// YouTube video ID → embed URL（youtube-nocookie.com でFirefox 153エラー回避）
const toEmbedUrl = (id) => id ? `https://www.youtube-nocookie.com/embed/${id}` : null;

// 活動履歴（timeline.json）の日付 YYYY-MM-DD → YYYY.MM.DD
const formatEventDate = (date) => typeof date === 'string' ? date.replace(/-/g, '.') : '';

const WorkDetailPage = () => {
  const { workId } = useParams();
  const [work, setWork] = useState(null);
  const [relatedWorks, setRelatedWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [manifest, setManifest] = useState({});
  const [worksTags, setWorksTags] = useState([]); // タグ設定（一覧ページと同じ表示名・色を使う）
  const [exhibitionHistory, setExhibitionHistory] = useState([]); // timeline.json で works にこの作品IDを持つ活動
  const location = useLocation();
  const fromWorks = location.state?.fromWorks;
  const backUrl = typeof fromWorks === 'string' && /^\/works\/?(\?|$)/.test(fromWorks) ? fromWorks.replace(/^\/works\//, '/works') : '/works';
  const [error, setError] = useState(false);
  const [loadedId, setLoadedId] = useState(null);
  const [retry, setRetry] = useState(0);
  const [playingId, setPlayingId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(false); setPlayingId(null); setActiveIndex(0);
    // 展示履歴は補助情報なので、読み込みに失敗しても作品ページは表示する
    const activitiesRequest = fetchActivities().catch(error => { console.error('Failed to load activities:', error); return []; });
    Promise.all([fetchWorks(), fetchImageManifest(), fetchTags(), activitiesRequest]).then(([allWorks, imageManifest, tagsData, activities]) => {
      if (!active) return;
      const current = allWorks.find(item => item.id === workId) || null;
      setWork(current);
      setManifest(imageManifest);
      setWorksTags(tagsData.worksTags);
      setExhibitionHistory(activities.filter(event => Array.isArray(event.works) && event.works.includes(workId)));
      setRelatedWorks(current ? allWorks.filter(item => item.id !== workId && item.category === current.category).slice(0, 3) : []);
      setLoadedId(workId);
    }).catch(error => {
      console.error('Failed to load work:', error);
      if (active) { setError(true); setLoadedId(workId); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [workId, retry]);
  if (loading || loadedId !== workId) return <LoadingState message="作品データを読み込んでいます..." />;
  if (error) return <ErrorState onRetry={() => setRetry(n => n + 1)} />;
  if (!work) return <NotFoundPage />;
  const galleryImages = resolveGalleryImages(work, manifest);

  // 動画と画像を1本のスライド配列にまとめる。動画を先頭に置く。
  // youtube は動画IDの文字列でも配列でも受け付ける（複数本の作品があるため）
  const slides = [
    ...getYouTubeIds(work).map(id => ({ type: 'video', id })),
    ...galleryImages.map(path => ({ type: 'image', path }))
  ];

  // データ変更などで範囲外を指してしまった場合に備える
  const currentIndex = slides.length > 0 ? Math.min(activeIndex, slides.length - 1) : 0;
  const currentSlide = slides[currentIndex];

  const handleThumbnailClick = (index) => { setActiveIndex(index); setPlayingId(null); };

  // 前後移動（端では反対側へ回り込む）
  const step = (delta) => {
    if (slides.length === 0) return;
    handleThumbnailClick((currentIndex + delta + slides.length) % slides.length);
  };
  const handlePrev = () => step(-1);
  const handleNext = () => step(1);

  return (
    <div className="work-detail-page">
      <div className="container">
        <div className="back-to-works">
          <Link 
            to={backUrl}
            className="back-link"
          >
            ← 作品一覧に戻る
          </Link>
        </div>
        
        <div className="work-detail-header">
          <ScrollAnimation type="fadeUp">
            <h1 className="work-detail-title">{work.title}</h1>
            <div className="work-detail-meta">
              {(() => {
                // 一覧ページ（WorksPage）と同じく、tags.json の表示名と色を使う
                const tagConfig = worksTags.find(t => t.id === work.category);
                return (
                  <span
                    className="work-detail-category"
                    style={tagConfig ? {
                      backgroundColor: `${tagConfig.color}20`,
                      color: tagConfig.color,
                      border: `1px solid ${tagConfig.color}`
                    } : {}}
                  >
                    {tagConfig ? tagConfig.label : work.category}
                  </span>
                );
              })()}
              <span className="work-detail-year">{work.year}</span>
              {work.exhibition && (
                <span className="work-detail-exhibition">{work.exhibition}</span>
              )}
            </div>
          </ScrollAnimation>
        </div>
        
        <div className="work-detail-content">
          <div className="work-detail-gallery">
            <ScrollAnimation type="fadeUp">
              <div className="gallery-main">
                {currentSlide && currentSlide.type === 'video' ? (
                  // YouTube動画表示
                  <div className="youtube-embed-container">
                    {playingId === currentSlide.id ? <iframe
                      key={currentSlide.id}
                      src={toEmbedUrl(currentSlide.id) + "?autoplay=1"}
                      title={work.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    /> : <button type="button" className="video-poster" onClick={() => setPlayingId(currentSlide.id)} aria-label={`${work.title} の動画を再生`}>
                      <WorkImage src={youTubeThumbUrl(currentSlide.id)} alt={work.title} className="gallery-active-image" />
                      <span className="play-icon" aria-hidden="true">▶</span>
                    </button>}
                    <a className="video-external" href={`https://www.youtube.com/watch?v=${currentSlide.id}`} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
                  </div>
                ) : (
                  // 画像表示
                  currentSlide ? (
                    <WorkImage
                      src={getAssetPath(currentSlide.path)}
                      alt={`${work.title} - ${currentIndex + 1}`}
                      className="gallery-active-image"
                    />
                  ) : <WorkImage src={null} alt={work.title} className="gallery-active-image" />
                )}

                {/* ナビゲーションボタン */}
                {slides.length > 1 && (
                  <>
                    <button 
                      className="gallery-nav prev"
                      onClick={handlePrev}
                      aria-label="前のメディア"
                    >
                      ←
                    </button>
                    <button 
                      className="gallery-nav next"
                      onClick={handleNext}
                      aria-label="次のメディア"
                    >
                      →
                    </button>
                  </>
                )}
              </div>
              
              {/* サムネイル（動画・画像を通し番号で並べる） */}
              {slides.length > 1 && (
                <div className="gallery-thumbnails">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.type === 'video' ? `video-${slide.id}` : `image-${slide.path}`}
                      className={`gallery-thumbnail ${slide.type === 'video' ? 'youtube-thumbnail' : ''} ${currentIndex === index ? 'active' : ''}`}
                      onClick={() => handleThumbnailClick(index)} aria-label={`${slide.type === 'video' ? '動画' : '画像'} ${index + 1}`} aria-pressed={currentIndex === index}
                    >
                      {slide.type === 'video' ? (
                        <>
                          <div className="thumbnail-video-icon">▶</div>
                          {/* YouTubeのサムネイルが取得できない場合は▶アイコンだけ残す */}
                          <WorkImage
                            src={youTubeThumbUrl(slide.id)}
                            alt={`${work.title} - 動画 ${index + 1}`}
                            loading="lazy"
                          />
                        </>
                      ) : (
                        <WorkImage src={getAssetPath(slide.path)} alt={`${work.title} - ${index + 1}`} loading="lazy" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </ScrollAnimation>
          </div>
          
          <div className="work-detail-info">
            <ScrollAnimation type="fadeUp" delay={0.2}>
              {work.duration && (
                <div className="work-detail-duration-block">
                  <span className="work-detail-duration-value">{work.duration}</span>
                </div>
              )}

              <div className="work-detail-description">
                <h2>概要</h2>
                <p>{work.description}</p>
              </div>
              
              {work.technology && work.technology.length > 0 && (
                <div className="work-detail-technology">
                  <h2>使用技術</h2>
                  <ul className="technology-list">
                    {work.technology.map((tech, index) => (
                      <li key={index} className="technology-item">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {work.materials && (
                <div className="work-detail-materials">
                  <h2>素材・ツール</h2>
                  <p>{work.materials}</p>
                </div>
              )}

              {work.collaborators && work.collaborators.length > 0 && (
                <div className="work-detail-collaborators">
                  <h2>コラボレーター</h2>
                  <ul className="collaborators-list">
                    {work.collaborators.map((person, index) => (
                      <li key={index} className="collaborator-item">
                        {person}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {work.awards && work.awards.length > 0 && (
                <div className="work-detail-awards">
                  <h2>受賞歴</h2>
                  <ul className="awards-list">
                    {work.awards.map((award, index) => (
                      <li key={index} className="award-item">
                        {award}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exhibitionHistory.length > 0 && (
                <div className="work-detail-exhibitions">
                  <h2>展示履歴</h2>
                  <ul className="exhibition-history-list">
                    {exhibitionHistory.map(event => {
                      const href = safeExternalUrl(event.url) || safeExternalUrl(event.venue_url);
                      return (
                        <li key={event.id} className="exhibition-history-item">
                          <time className="exhibition-history-date" dateTime={event.date}>{formatEventDate(event.date)}</time>
                          <div className="exhibition-history-body">
                            {href ? (
                              <a href={href} target="_blank" rel="noopener noreferrer" className="exhibition-history-title">{event.title}</a>
                            ) : (
                              <span className="exhibition-history-title">{event.title}</span>
                            )}
                            {event.venue && <span className="exhibition-history-venue">{event.venue}</span>}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {work.links?.some(link => safeExternalUrl(link.url)) && (
                <div className="work-detail-links">
                  <h2>リンク</h2>
                  <ul className="links-list">
                    {work.links.filter(link => safeExternalUrl(link.url)).map((link, index) => (
                      <li key={index} className="link-item">
                        <a
                          href={safeExternalUrl(link.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label || link.url}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </ScrollAnimation>
          </div>
        </div>
        
        {/* 関連作品 */}
        {relatedWorks.length > 0 && (
          <div className="related-works">
            <ScrollAnimation type="fadeUp">
              <h2 className="related-title">関連作品</h2>
              <div className="related-grid">
                {relatedWorks.map((relatedWork) => (
                  <motion.div 
                    key={relatedWork.id}
                    className="related-item"
                    whileHover={{ y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Link 
                      to={`/works/${relatedWork.id}`} state={{ fromWorks: backUrl }}
                    >
                      <div className="related-thumbnail">
                        <WorkImage className="related-image" src={resolveThumbUrl(relatedWork, manifest)} alt={relatedWork.title} loading="lazy" />
                      </div>
                      <h3 className="related-work-title">{relatedWork.title}</h3>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </ScrollAnimation>
          </div>
        )}
        
        <div className="work-navigation">
          <ScrollAnimation type="fadeUp">
            <Link 
              to={backUrl}
              className="button secondary"
            >
              全ての作品を見る
            </Link>
          </ScrollAnimation>
        </div>
      </div>
    </div>
  );
};

export default WorkDetailPage;