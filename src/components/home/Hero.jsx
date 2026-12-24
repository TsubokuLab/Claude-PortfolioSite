import { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getAssetPath, getDataUrl } from '../../utils/paths';
import { isImagePath } from '../../utils/validation';
import WorkImage from '../ui/WorkImage';
import './Hero.css';

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const [images, setImages] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [inView, setInView] = useState(true);
  const heroRef = useRef(null);
  const touch = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(getDataUrl('heroImages.json'), { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Hero images unavailable'); return response.json(); })
      .then(data => setImages((data.images || []).filter(image => isImagePath(image.path))))
      .catch(error => { if (error.name !== 'AbortError') console.warn('Hero image data unavailable:', error); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const handle = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', handle);
    const observer = new IntersectionObserver(entries => setInView(entries[0].isIntersecting));
    if (heroRef.current) observer.observe(heroRef.current);
    return () => { document.removeEventListener('visibilitychange', handle); observer.disconnect(); };
  }, []);
  const current = images[index];
  useEffect(() => {
    if (reduceMotion || paused || focused || !visible || !inView || images.length < 2) return;
    const timer = setTimeout(() => setIndex(i => (i + 1) % images.length), 5000);
    return () => clearTimeout(timer);
  }, [index, images.length, reduceMotion, paused, focused, visible, inView]);
  useEffect(() => {
    if (images.length < 2 || reduceMotion || paused || !visible || !inView) return;
    const image = new Image();
    image.src = getAssetPath(images[(index + 1) % images.length].path);
  }, [images, index, reduceMotion, paused, visible, inView]);
  const select = i => { if (!images.length) return; setIndex((i + images.length) % images.length); setPaused(true); };

  return (
    <section className="hero" ref={heroRef}>
      <div className="hero-content">
        <div className="hero-text">
          <div className="hero-subtitle">Media Artist / Creative Technologist</div>
          <h1 className="hero-title" aria-label="TERUAKI TSUBOKURA">
            {['TERUAKI', 'TSUBOKURA'].map((name, group) =>
              <span className="name-group" key={name} aria-hidden="true">
                {Array.from(name).map((char, i) => <span className="hero-title-char" key={i} style={{ animationDelay: reduceMotion ? '0s' : `${(group * 7 + i) * .035}s` }}>{char}</span>)}
              </span>
            )}
          </h1>
          <p className="hero-description">インタラクティブな映像演出やフィジカルセンシングを駆使し、現実とデジタルの境界を曖昧にする体験を創造します。</p>
          <div className="hero-buttons">
            <Link to="/works" className="button primary">作品を見る</Link>
            <Link to="/contact" className="button secondary">お問い合わせ</Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-image-inner"
            onFocus={() => setFocused(true)}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
            onTouchStart={event => { touch.current = event.changedTouches[0].clientX; }}
            onTouchEnd={event => { if (touch.current != null && Math.abs(event.changedTouches[0].clientX - touch.current) > 45) select(index + (event.changedTouches[0].clientX < touch.current ? 1 : -1)); touch.current = null; }}
          >
            <div className="hero-slider-container">
              <AnimatePresence initial={false}>
                {current ? <motion.div key={current.id || current.path} className="hero-slider-image"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : .7 }}>
                  <WorkImage className="hero-slide-img" src={getAssetPath(current.path)} alt={current.alt || current.title || '作品'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
                </motion.div> : <div className="hero-image-placeholder" aria-hidden="true" />}
              </AnimatePresence>
            </div>
            {images.length > 1 && (
              <div className="hero-slider-controls">
                <div className="hero-slide-caption">{current?.title}</div>
                <div className="slider-indicators" aria-label="作品スライド">
                  <button type="button" className="slide-control" onClick={() => select(index - 1)} aria-label="前の作品">‹</button>
                  {images.map((image, i) => <button type="button" key={image.id || image.path} className={`slider-indicator ${i === index ? 'active' : ''}`} onClick={() => select(i)} aria-label={image.title || `作品 ${i + 1}`} aria-pressed={i === index} />)}
                  <button type="button" className="slide-control" onClick={() => select(index + 1)} aria-label="次の作品">›</button>
                  {!reduceMotion && <button type="button" className="slide-control" onClick={() => { setPaused(p => !p); setFocused(false); }} aria-label={paused ? '自動再生を開始' : '自動再生を停止'} aria-pressed={paused}>{paused ? '▶' : 'Ⅱ'}</button>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="hero-scroll-indicator" aria-hidden="true"><div className="scroll-text">SCROLL</div><i className="fa-solid fa-chevron-down scroll-arrow" /></div>
    </section>
  );
}
