export function createPhoneController(canvas, { canControl, placeBomb }) {
  const movement = { x: 0, z: 0 };
  const dragThreshold = 10;
  const doubleTapTime = 300;
  const doubleTapDistance = 32;
  let touch = null;
  let lastTap = null;

  function clearMovement() {
    touch = null;
    movement.x = 0;
    movement.z = 0;
  }

  function reset() {
    clearMovement();
    lastTap = null;
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || touch || !canControl()) return;
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, dragged: false };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== touch?.id) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    if (Math.hypot(dx, dy) >= dragThreshold) touch.dragged = true;
    movement.x = Math.abs(dx) >= dragThreshold ? -Math.sign(dx) : 0;
    movement.z = Math.abs(dy) >= dragThreshold ? -Math.sign(dy) : 0;
  });

  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerId !== touch?.id) return;
    const tap = !touch.dragged && event.timeStamp - touch.time <= doubleTapTime &&
      Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < dragThreshold;
    clearMovement();
    if (!tap || !canControl()) {
      lastTap = null;
      return;
    }

    if (lastTap && event.timeStamp - lastTap.time <= doubleTapTime &&
        Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) <= doubleTapDistance) {
      lastTap = null;
      placeBomb();
    } else {
      lastTap = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    }
  });

  function cancelTouch(event) {
    if (event.pointerId === touch?.id) reset();
  }

  canvas.addEventListener("pointercancel", cancelTouch);
  canvas.addEventListener("lostpointercapture", cancelTouch);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  });

  return { movement, reset };
}
