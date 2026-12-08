let displayTransitionSupported: boolean | undefined;

/** Firefox parses `allow-discrete` but never transitions `display`, so probe it for real. */
function canTransitionDisplay(): boolean {
  if (displayTransitionSupported !== undefined) {
    return displayTransitionSupported;
  }
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }

  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  displayTransitionSupported = getComputedStyle(probe).display === 'block';
  probe.remove();
  return displayTransitionSupported;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

/**
 * Closes a top-layer dialog with its exit transition. Where `overlay`/discrete `display`
 * transitions are missing, `data-closing` plays the exit while the dialog is still open.
 */
export async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) {
    return;
  }

  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((animation) => animation.finished)),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) {
      return;
    }
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
}
