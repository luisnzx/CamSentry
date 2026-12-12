export const modelReady = window.camSentry.getModelStatus();

export async function classifyFrame(canvas, minimumScore = 0.35) {
  return window.camSentry.classifySnapshot(canvas.toDataURL('image/png'), minimumScore);
}
