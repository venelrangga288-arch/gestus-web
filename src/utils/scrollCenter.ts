export interface CenterScrollParams {
  /** Active node top relative to the scrollable container's content origin (scrollTop + offset) */
  nodeTop: number;
  /** Full height of the active node block (including tooltip above & white label card below) */
  nodeHeight: number;
  /** Visible viewport height of the scroll container (<main>) */
  containerHeight: number;
  /** Extra top clearance inside the scroll container (e.g. breathing space / banner offset) */
  topClearance: number;
  /** Bottom obstruction height overlapping the scroll container (floating nav + margin) */
  bottomClearance: number;
  /** Maximum valid scrollTop (scrollHeight - clientHeight) */
  maxScrollTop: number;
  /** Current scrollTop of the container */
  currentScrollTop: number;
  /**
   * 'initial' — only scrolls if the active node is clipped by top/bottom obstructions
   *             or lies outside the safe visible band; keeps Unit 1 banner visible when it fits.
   * 'center'  — always centers the active node inside the unobstructed safe band.
   */
  mode: 'initial' | 'center';
}

/**
 * Computes the scrollTop that places an active learning node (including its "Lanjut ->" tooltip
 * and bottom white label card) completely inside the unobstructed band between top banner/header
 * and floating bottom navigation.
 */
export function computeCenteredNodeScrollTop(params: CenterScrollParams): number | null {
  const {
    nodeTop,
    nodeHeight,
    containerHeight,
    topClearance,
    bottomClearance,
    maxScrollTop,
    currentScrollTop,
    mode,
  } = params;

  const clampedMax = Math.max(0, maxScrollTop);
  const safeTop = Math.max(0, topClearance);
  const safeBottom = Math.max(safeTop + 1, containerHeight - Math.max(0, bottomClearance));
  const safeHeight = safeBottom - safeTop;

  const nodeBottom = nodeTop + nodeHeight;

  if (mode === 'initial') {
    const visibleTop = currentScrollTop + safeTop;
    const visibleBottom = currentScrollTop + safeBottom;
    // Already completely unobstructed (both tooltip top and label bottom clear top & nav)
    if (nodeTop >= visibleTop && nodeBottom <= visibleBottom) {
      return null;
    }
  }

  // Center node inside the unobstructed safe band [safeTop, safeBottom]
  const safeCenterOffset = safeTop + safeHeight / 2;
  const nodeCenter = nodeTop + nodeHeight / 2;
  let target = nodeCenter - safeCenterOffset;

  // Guarantee the node's bottom label card never dips below safeBottom
  const minScrollToClearBottom = nodeBottom - safeBottom;
  if (target < minScrollToClearBottom) {
    target = minScrollToClearBottom;
  }

  // Guarantee the node's top ("Lanjut ->" tooltip) never clips above safeTop (unless node taller than band)
  const maxScrollToClearTop = nodeTop - safeTop;
  if (nodeHeight <= safeHeight && target > maxScrollToClearTop) {
    target = maxScrollToClearTop;
  }

  return Math.max(0, Math.min(clampedMax, Math.round(target)));
}
