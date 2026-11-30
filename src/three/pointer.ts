/** Window-level pointer in normalized device coords; read every frame, never via React state. */
export const pointer = { x: 0, y: 0, lastMove: 0, active: false };

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.lastMove = performance.now();
      pointer.active = true;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
}

/** Frame-delta clamp for damping. ?debug lifts it so throttled/hidden tabs still settle. */
export const MAX_DT = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug') ? 1 : 0.05;
