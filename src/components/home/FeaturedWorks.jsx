import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCursor } from '../../context/CursorContext';
import ScrollAnimation from '../animations/ScrollAnimation';
import { fetchImageManifest, fetchTags } from '../../utils/api';
import { resolveThumbUrl } from '../../utils/thumbnails';
import './FeaturedWorks.css';

const FeaturedWorks = () => {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [manifest, setManifest] = useState({});
  const [worksTags, setWorksTags] = useState([]); // タグ設定（一覧ページと同じ表示名・色を使う）
  const { setCursor, resetCursor } = useCursor();

  // 作品データの取得
  useEffect(() => {
    const fetchWorks = async () => {
      try {
        const [worksResponse, imageManifest, tagsData] = await Promise.all([
          fetch(`${import.meta.env.BASE_URL}data/works.json`),
          fetchImageManifest(),
          fetchTags()
        ]);
        const data = await worksResponse.json();

        // 注目の作品を表示
        // VRと代表的なインスタレーション中心に選択
        const featuredWorkIds = [
          'vertex',                // VERTEX: VRCBattleRoyale
          'exhibition-picture',    // 展覧会の絵
          'fantasy-theater',       // 幻想シアター
          'invisible-sculpture',   // 不可視彫像
          'achromatic-world'      // Achromatic World
        ];

        const featuredWorks = featuredWorkIds
          .map(id => data.find(work => work.id === id))
          .filter(Boolean); // undefined を除外

        setWorks(featuredWorks);
        setManifest(imageManifest);
        setWorksTags(tagsData?.worksTags || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching works:', error);
        setLoading(false);
      }
    };
    
    fetchWorks();
  }, []);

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
                  onMouseEnter={() => setCursor('hover')}
                  onMouseLeave={resetCursor}
                >
                  <div className="work-thumbnail">
                    <div
                      className="work-image"
                      style={{
                        backgroundImage: resolveThumbUrl(work, manifest)
                          ? `url(${resolveThumbUrl(work, manifest)})`
                          : 'linear-gradient(-45deg, var(--accent), var(--accent-secondary))'
                      }}
                    />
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
              onMouseEnter={() => setCursor('hover')}
              onMouseLeave={resetCursor}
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
