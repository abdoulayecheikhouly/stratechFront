let supported: boolean | undefined;

/**
 * La 3D est un plus : on garde la version SVG si l'appareil n'a pas d'accélération graphique, si la personne
 * a demandé moins d'animations ou si elle économise ses données.
 */
export function canRender3d(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    supported = !!context;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supported;
}
