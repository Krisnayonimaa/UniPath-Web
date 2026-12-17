'use client';

import { useEffect, useId, useMemo, useRef } from 'react';
import { animate as animateVector } from 'motion';
import { useInView, useReducedMotion } from 'motion/react';

/**
 * @typedef {Object} HeroStudentProps
 * @property {{id:string, markup:string}} student - Aset statis dari master Figma.
 * @property {boolean} [animate] - Matikan seluruh gerak untuk preview statis.
 * @property {string} [className]
 * @property {number|string} [size] - Lebar, dengan rasio intrinsik tetap.
 * @property {number} [index] - Jeda masuk dan kedip yang berbeda.
 */
/** @param {HeroStudentProps} props */
export default function HeroStudent({ student, animate = true, className = '', size = '100%', index = 0 }) {
  const ref = useRef(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const reducedMotion = useReducedMotion();
  const visible = useInView(ref, { margin: '20px' });
  const markup = useMemo(() => {
    const prefix = `${student.id}-${id}-`;
    return student.markup
      .replace(/\bid="([^"]+)"/g, (_, name) => `id="${prefix}${name}"`)
      .replace(/url\(#([^)]+)\)/g, (_, name) => `url(#${prefix}${name})`)
      .replace(/href="#([^"]+)"/g, (_, name) => `href="#${prefix}${name}"`);
  }, [student, id]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !animate || reducedMotion !== false || !visible) return undefined;
    const upper = root.querySelector('[data-rig="upper-body"]');
    const head = root.querySelector('[data-rig="head"]');
    const eyes = root.querySelector('[data-rig="eyes"]');
    if (!upper || !head || !eyes) return undefined;
    // Sepatu dan kaki adalah saudara upper-body: tidak ikut bernapas atau bergerak.
    const controls = [
      animateVector(upper, { transform: ['scaleY(1)', 'scaleY(1.002)', 'scaleY(1)'] }, { duration: 4.5 + index * .13, repeat: Infinity, ease: 'easeInOut' }),
      animateVector(head, { transform: ['rotate(0deg)', 'rotate(0.3deg)', 'rotate(0deg)'] }, { duration: 6.5 + index * .2, repeat: Infinity, ease: 'easeInOut' }),
      animateVector(eyes, { transform: ['scaleY(1)', 'scaleY(1)', 'scaleY(0.08)', 'scaleY(1)', 'scaleY(1)'] }, { duration: 5 + index * .4, times: [0, .43, .45, .48, 1], repeat: Infinity }),
      animateVector(root, { opacity: [0, 1] }, { duration: .28, delay: index * .06 }),
    ];
    let hover;
    const enter = () => { hover?.stop(); hover = animateVector(head, { transform: 'rotate(-0.6deg)' }, { duration: .2 }); };
    const leave = () => { hover?.stop(); hover = animateVector(head, { transform: 'rotate(0deg)' }, { duration: .25 }); };
    root.addEventListener('pointerenter', enter);
    root.addEventListener('pointerleave', leave);
    return () => {
      controls.forEach(control => control.stop()); hover?.stop();
      root.removeEventListener('pointerenter', enter); root.removeEventListener('pointerleave', leave);
      [upper, head, eyes].forEach(node => { node.style.transform = ''; }); root.style.opacity = '';
    };
  }, [animate, index, reducedMotion, visible, student]);

  return <svg ref={ref} data-student-id={student.id} className={`hero-student motion-reduce:animate-none ${className}`} style={{ width: size }} viewBox="0 0 240 527.6943359375" width="240" height="527.6943359375" fill="none" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: markup }} />;
}
