import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ScrollAnimation from '../animations/ScrollAnimation';
import { fetchWorks as getWorks, fetchImageManifest, fetchTags } from '../../utils/api';
import { resolveThumbUrl } from '../../utils/thumbnails';
import WorkImage from '../ui/WorkImage';
import { ErrorState } from '../ui/DataState';
import './FeaturedWorks.css';

const FeaturedWorks = () => {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [manifest, setManifest] = useState({});
  const [worksTags, setWorksTags] = useState([]); // タグ設定（一覧ページと同じ表示名・色を使う）

  // 作品データの取得
  useEffect(() => {
    let active = true;
    const fetchWorks = async () => {
      setLoading(true); setError(false);
      try {
        const [data, imageManifest, tagsData] = await Promise.all([
          getWorks(),
          fetchImageManifest(),
          fetchTags()
        ]);
        if (!active) return;

        // 注目の作品を表示（サムネイルの見栄えが良い新しい作品）
        const featuredWorkIds = [
          'rain-shelter',          // 雨宿り - Rain Shelter
          'water-lily-garden',     // 睡蓮の庭 - Water Lily Garden
          'sanrio-pochacco-vfes'   // ポチャッコのぱくぱく大作戦
        ];

        const featuredWorks = featuredWorkIds
          .map(id => data.find(work => work.id === id))
          .filter(Boolean); // undefined を除外

        setWorks(featuredWorks);
        setManifest(imageManifest);
        setWorksTags(tagsData?.worksTags || []);
      } catch (error) {
        console.error('Error fetching works:', error);
        if (active) setError(true);
      } finally { if (active) setLoading(false); }
    };
    
    fetchWorks();
    return () => { active = false; };
  }, [retry]);
  if (error) return <ErrorState onRetry={() => setRetry(n => n + 1)} />;

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <section className="featured-works">
      <div className="container">
        <ScrollAnimation type="fadeUp">
          <h2 className="section-title">Featured Works</h2>
          <p className="section-description">
            デジタルとフィジカルの垣根を超えた、インタラクティブな体験の創出
          </p>
        </ScrollAnimation>
        
        <div className="works-grid">
          {works.map((work, index) => (
            <ScrollAnimation 
              key={work.id} 
              type="fadeUp" 
              delay={index * 0.1}
              className="work-item-wrapper"
            >
              <motion.div 
                className="work-item"
                whileHover={{ y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <Link 
                  to={`/works/${work.id}`}
                >
                  <div className="work-thumbnail">
                    <WorkImage className="work-image" src={resolveThumbUrl(work, manifest)} alt={work.title} loading="lazy" decoding="async" />
                    <div className="work-overlay">
                      <span className="view-details">詳細を見る</span>
                    </div>
                  </div>
                  <div className="work-info">
                    <h3 className="work-title">{work.title}</h3>
                    <div className="work-meta">
                      {(() => {
                        // 一覧ページ（WorksPage）と同じく、tags.json の表示名と色を使う
                        const tagConfig = worksTags.find(t => t.id === work.category);
                        return (
                          <span
                            className="work-category"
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
                      <span className="work-year">{work.year}</span>
                    </div>
                    <p className="work-excerpt">{work.description}</p>
                  </div>
                </Link>
              </motion.div>
            </ScrollAnimation>
          ))}
        </div>
        
        <ScrollAnimation type="fadeUp" delay={0.4}>
          <div className="view-all-works">
            <Link 
              to="/works" 
              className="button secondary"
            >
              すべての作品を見る
            </Link>
          </div>
        </ScrollAnimation>
      </div>
    </section>
  );
};

export default FeaturedWorks;
