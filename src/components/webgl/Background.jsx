import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../context/theme';
import './Background.css';

export default function Background() {
  const canvasRef = useRef(null);
  const materialRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
    materialRef.current?.color.set(theme === 'dark' ? 0x00bbff : 0x0099cc);
  }, [theme]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch { return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, .1, 1000);
    camera.position.z = 50;
    const positions = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      positions[i * 3] = (Math.random() - .5) * 100;
      positions[i * 3 + 1] = (Math.random() - .5) * 100;
      positions[i * 3 + 2] = (Math.random() - .5) * 50;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: themeRef.current === 'dark' ? 0x00bbff : 0x0099cc, size: .7, transparent: true, opacity: .72, blending: THREE.AdditiveBlending });
    materialRef.current = material;
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    const resize = () => {
      const width = canvas.clientWidth || innerWidth, height = canvas.clientHeight || innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 769 ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
    };
    resize();
    let frame = 0, previous = 0, time = 0, inView = true, lost = false;
    let targetX = 0, targetY = 0, x = 0, y = 0;
    const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; previous = 0; };
    const tick = now => {
      frame = 0;
      if (document.hidden || !inView || lost) return;
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
      previous = now; time += dt;
      x += (targetX - x) * Math.min(dt * 4, 1);
      y += (targetY - y) * Math.min(dt * 4, 1);
      particles.rotation.x = time * .018 + y * .06;
      particles.rotation.y = time * .03 + x * .06;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    const reconcile = () => {
      if (document.hidden || !inView || lost) stop();
      else if (!frame) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(entries => { inView = entries[0].isIntersecting; reconcile(); });
    const hero = canvas.parentElement?.querySelector('.hero');
    if (hero) observer.observe(hero);
    const pointer = event => { targetX = event.clientX / innerWidth * 2 - 1; targetY = event.clientY / innerHeight * 2 - 1; };
    const reset = () => { targetX = 0; targetY = 0; };
    const onLost = event => { event.preventDefault(); lost = true; reconcile(); };
    const onRestore = () => { lost = false; resize(); reconcile(); };
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reconcile);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestore);
    reconcile();
    return () => {
      stop(); observer.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', pointer); window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reconcile);
      canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestore);
      scene.remove(particles); geometry.dispose(); material.dispose(); renderer.dispose();
      materialRef.current = null;
    };
  }, []);
  return <canvas ref={canvasRef} className="webgl-background" aria-hidden="true" />;
}
