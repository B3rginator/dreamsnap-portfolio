let supportsDisplayTransition: boolean | undefined;

/** Firefox parses `allow-discrete` but does not transition `display`, so probe the real behaviour. */
function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) {
    return supportsDisplayTransition;
  }
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }

  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

/** Closes a dialog after its exit transition, also where `overlay`/discrete `display` are missing. */
export async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) {
    return;
  }

  if (!supportsTopLayerExit()) {
    if (dialog.hasAttribute('data-closing')) {
      return;
    }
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

/** Safari lacks `closedby`: close when a press starts and ends outside the dialog box. */
export function addLightDismissFallback(dialog: HTMLDialogElement): () => void {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return () => {};
  }

  const isOutside = (event: PointerEvent) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  let pressedOutside = false;
  const onPointerDown = (event: PointerEvent) => {
    pressedOutside = isOutside(event);
  };
  const onPointerUp = (event: PointerEvent) => {
    if (pressedOutside && isOutside(event)) {
      void closeTopLayer(dialog);
    }
  };

  dialog.addEventListener('pointerdown', onPointerDown);
  dialog.addEventListener('pointerup', onPointerUp);
  return () => {
    dialog.removeEventListener('pointerdown', onPointerDown);
    dialog.removeEventListener('pointerup', onPointerUp);
  };
}
