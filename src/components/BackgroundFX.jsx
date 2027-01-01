import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Fixed background layers from the static site's base template:
// scanlines, "rojit" gradient/mesh/grid + floating bubbles,
// the central wireframe polyhedron canvas, hero dots, custom cursor,
// page-transition overlay and the loader.
export default function BackgroundFX() {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const glowRef = useRef(null);
  const loaderRef = useRef(null);

  // Loader: hide shortly after first mount (was window.load + 300ms).
  useEffect(() => {
    const t = setTimeout(() => {
      if (loaderRef.current) loaderRef.current.classList.add('hide');
    }, 400);
    return () => clearTimeout(t);
  }, []);

  // Hero wireframe — central nested icosahedron (port of the static script).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 18);

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      if (canvas.width !== w * renderer.getPixelRatio() || canvas.height !== h * renderer.getPixelRatio()) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    }

    const group = new THREE.Group();
    const outerGeo = new THREE.IcosahedronGeometry(6.2, 2);
    const innerGeo = new THREE.IcosahedronGeometry(3.1, 2);
    const outerMat = new THREE.MeshBasicMaterial({ color: 0x4a5080, wireframe: true, transparent: true, opacity: 0.16 });
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x4a5080, wireframe: true, transparent: true, opacity: 0.11 });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    const inner = new THREE.Mesh(innerGeo, innerMat);
    group.add(outer);
    group.add(inner);
    scene.add(group);

    group.rotation.x = 0.18;
    group.rotation.y = -0.35;
    group.rotation.z = 0.08;

    let mx = 0;
    let my = 0;
    let t = 0;
    function onMouseMove(e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      resize();
      if (reduce) {
        renderer.render(scene, camera);
        return;
      }
      t += 0.0016;
      group.rotation.y += 0.0009 + mx * 0.0006;
      group.rotation.x += 0.0004 + my * 0.0004;
      group.position.y = Math.sin(t * 0.9) * 0.18;
      group.position.x = Math.cos(t * 0.7) * 0.12;

      camera.position.x += (mx * 0.9 - camera.position.x) * 0.02;
      camera.position.y += (-my * 0.6 - camera.position.y) * 0.02;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    resize();
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      outerGeo.dispose();
      innerGeo.dispose();
      outerMat.dispose();
      innerMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Custom cursor dot + ring + glow (native cursor stays visible, as before).
  // Hover state uses event delegation so it works across routed pages.
  useEffect(() => {
    if (window.innerWidth < 1024) return undefined;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!dot || !ring) return undefined;

    let cx = 0;
    let cy = 0;
    let rx = 0;
    let ry = 0;
    let gx = 0;
    let gy = 0;
    let raf = 0;

    function onMouseMove(e) {
      cx = e.clientX;
      cy = e.clientY;
      if (glow) glow.classList.add('active');
    }
    function onMouseLeave() {
      if (glow) glow.classList.remove('active');
    }
    function onOver(e) {
      const target = e.target.closest
        ? e.target.closest('a, button, .card-base, .btn-glow, .btn-ghost, .nx-link, .nx-social, .nx-hamburger, .nx-footer-social, .nx-footer-link, .nx-btt')
        : null;
      const on = Boolean(target);
      dot.classList.toggle('hover', on);
      ring.classList.toggle('hover', on);
      if (glow) glow.classList.toggle('accent', on);
    }

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseleave', onMouseLeave);

    function animateCursor() {
      raf = requestAnimationFrame(animateCursor);
      rx += (cx - rx) * 0.35;
      ry += (cy - ry) * 0.35;
      gx += (cx - gx) * 0.12;
      gy += (cy - gy) * 0.12;

      dot.style.setProperty('--cx', rx + 'px');
      dot.style.setProperty('--cy', ry + 'px');
      ring.style.setProperty('--cx', gx + 'px');
      ring.style.setProperty('--cy', gy + 'px');
      if (glow) {
        glow.style.setProperty('--cx', gx + 'px');
        glow.style.setProperty('--cy', gy + 'px');
      }
    }
    animateCursor();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <>
      <div className="scanlines" />

      <div className="rojit-bg" aria-hidden="true">
        <div className="rojit-bg-gradient" />
        <div className="rojit-bg-mesh" />
        <div className="rojit-bg-grid" />
        <div className="bg-bubbles" aria-hidden="true">
          <span className="bubble b1" />
          <span className="bubble b2" />
          <span className="bubble b3" />
          <span className="bubble b4" />
          <span className="bubble b5" />
          <span className="bubble b6" />
          <span className="bubble b7" />
          <span className="bubble b8" />
        </div>
      </div>

      <canvas id="hero-wireframe" aria-hidden="true" ref={canvasRef} />
      <div className="hero-dots" aria-hidden="true">
        <span className="hero-dot hd1" />
        <span className="hero-dot hd2" />
        <span className="hero-dot hd3" />
        <span className="hero-dot hd4" />
        <span className="hero-dot hd5" />
        <span className="hero-dot hd6" />
      </div>

      <div id="cursor-dot" ref={dotRef} />
      <div id="cursor-ring" ref={ringRef} />
      <div id="cursor-glow" ref={glowRef} />

      <div id="pageTransition" />

      <div id="loader" ref={loaderRef}>
        <div className="loader-name">
          <span className="bracket">&lt;</span>Suyog<span className="bracket">/&gt;</span>
        </div>
        <div className="loader-bar">
          <div className="loader-bar-fill" />
        </div>
      </div>
    </>
  );
}
