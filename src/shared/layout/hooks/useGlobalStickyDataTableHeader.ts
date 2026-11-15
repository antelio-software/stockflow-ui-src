import { useEffect } from 'react';

const DATA_TABLE_SCROLL_SELECTOR =
  'div.relative.w-full.overflow-auto.border.border-gray-200.rounded-lg';
const HEADER_INTERACTIVE_SELECTOR = 'button, input, [role="checkbox"], label';

type StickyHeaderCleanup = () => void;

const setupStickyHeaderForContainer = (
  scrollContainer: HTMLDivElement,
  stickyTopOffset: number,
): StickyHeaderCleanup => {
  const table = scrollContainer.querySelector<HTMLTableElement>('table');
  const sourceThead = table?.querySelector<HTMLTableSectionElement>('thead');

  if (!table || !sourceThead) {
    return () => {};
  }

  const stickyHost = document.createElement('div');
  stickyHost.setAttribute('data-global-sticky-table-header', 'true');
  stickyHost.style.position = 'fixed';
  stickyHost.style.top = `${stickyTopOffset}px`;
  stickyHost.style.left = '0';
  stickyHost.style.zIndex = '60';
  stickyHost.style.display = 'none';
  stickyHost.style.overflow = 'hidden';
  stickyHost.style.border = '1px solid #e5e7eb';
  stickyHost.style.borderBottom = '0';
  stickyHost.style.borderTopLeftRadius = '8px';
  stickyHost.style.borderTopRightRadius = '8px';
  stickyHost.style.backgroundColor = '#fff';

  const stickyTable = document.createElement('table');
  stickyTable.className = table.className;
  stickyTable.style.tableLayout = 'fixed';
  stickyTable.style.willChange = 'transform';

  let clonedThead = sourceThead.cloneNode(true) as HTMLTableSectionElement;
  stickyTable.appendChild(clonedThead);
  stickyHost.appendChild(stickyTable);
  document.body.appendChild(stickyHost);

  let unbindHeaderForward = () => {};

  const forwardClickToOriginalHeader = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const clonedTh = target.closest('th');
    if (!clonedTh || !clonedThead.contains(clonedTh)) {
      return;
    }

    const clonedHeaders = Array.from(clonedThead.querySelectorAll('th'));
    const originalHeaders = Array.from(sourceThead.querySelectorAll('th'));
    const headerIndex = clonedHeaders.indexOf(clonedTh);
    if (headerIndex < 0 || headerIndex >= originalHeaders.length) {
      return;
    }

    const originalHeader = originalHeaders[headerIndex];
    const interactiveTarget = target.closest(HEADER_INTERACTIVE_SELECTOR);

    if (interactiveTarget) {
      const clonedInteractiveElements = Array.from(
        clonedTh.querySelectorAll(HEADER_INTERACTIVE_SELECTOR),
      );
      const originalInteractiveElements = Array.from(
        originalHeader.querySelectorAll(HEADER_INTERACTIVE_SELECTOR),
      );
      const interactiveIndex = clonedInteractiveElements.indexOf(interactiveTarget);
      const originalInteractive = originalInteractiveElements[interactiveIndex];
      if (originalInteractive instanceof HTMLElement) {
        originalInteractive.click();
        return;
      }
    }

    if (originalHeader instanceof HTMLElement) {
      originalHeader.click();
    }
  };

  const bindHeaderForward = () => {
    unbindHeaderForward();
    clonedThead.addEventListener('click', forwardClickToOriginalHeader);
    unbindHeaderForward = () => {
      clonedThead.removeEventListener('click', forwardClickToOriginalHeader);
    };
  };

  const syncHeaderWidth = () => {
    const originalHeaders = Array.from(sourceThead.querySelectorAll('th'));
    const clonedHeaders = Array.from(clonedThead.querySelectorAll('th'));

    for (const [index, clonedHeader] of clonedHeaders.entries()) {
      const originalHeader = originalHeaders[index];
      if (!originalHeader) {
        continue;
      }
      const width = originalHeader.getBoundingClientRect().width;
      clonedHeader.style.width = `${width}px`;
      clonedHeader.style.minWidth = `${width}px`;
      clonedHeader.style.maxWidth = `${width}px`;
    }
  };

  const syncHorizontalScroll = () => {
    stickyTable.style.transform = `translateX(${-scrollContainer.scrollLeft}px)`;
  };

  const updateStickyVisibility = () => {
    const tableRect = scrollContainer.getBoundingClientRect();
    const headerHeight = sourceThead.getBoundingClientRect().height;
    const shouldShow =
      tableRect.top <= stickyTopOffset && tableRect.bottom > stickyTopOffset + headerHeight;

    if (!shouldShow) {
      stickyHost.style.display = 'none';
      return;
    }

    stickyHost.style.display = 'block';
    stickyHost.style.left = `${tableRect.left}px`;
    stickyHost.style.width = `${scrollContainer.clientWidth}px`;
    stickyTable.style.width = `${table.scrollWidth}px`;
    syncHeaderWidth();
    syncHorizontalScroll();
  };

  let rafId = 0;
  const scheduleUpdate = () => {
    if (rafId) {
      return;
    }
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updateStickyVisibility();
    });
  };

  let mutationRafId = 0;
  const mutationObserver = new MutationObserver(() => {
    if (mutationRafId) {
      return;
    }
    mutationRafId = requestAnimationFrame(() => {
      mutationRafId = 0;
      const nextClonedThead = sourceThead.cloneNode(true) as HTMLTableSectionElement;
      stickyTable.replaceChild(nextClonedThead, clonedThead);
      clonedThead = nextClonedThead;
      bindHeaderForward();
      scheduleUpdate();
    });
  });
  mutationObserver.observe(sourceThead, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  });

  const resizeObserver = new ResizeObserver(() => {
    scheduleUpdate();
  });
  resizeObserver.observe(scrollContainer);
  resizeObserver.observe(table);

  bindHeaderForward();
  scheduleUpdate();

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  scrollContainer.addEventListener('scroll', scheduleUpdate, { passive: true });

  return () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);
    scrollContainer.removeEventListener('scroll', scheduleUpdate);

    if (rafId) {
      cancelAnimationFrame(rafId);
    }
    if (mutationRafId) {
      cancelAnimationFrame(mutationRafId);
    }

    resizeObserver.disconnect();
    mutationObserver.disconnect();
    unbindHeaderForward();
    stickyHost.remove();
  };
};

export const useGlobalStickyDataTableHeader = (stickyTopOffset = 0) => {
  useEffect(() => {
    const instances = new Map<HTMLDivElement, StickyHeaderCleanup>();
    let rafId = 0;

    const syncInstances = () => {
      const currentContainers = new Set(
        Array.from(document.querySelectorAll<HTMLDivElement>(DATA_TABLE_SCROLL_SELECTOR)),
      );

      for (const container of currentContainers) {
        if (!instances.has(container)) {
          instances.set(container, setupStickyHeaderForContainer(container, stickyTopOffset));
        }
      }

      for (const [container, cleanup] of instances.entries()) {
        if (!currentContainers.has(container) || !document.body.contains(container)) {
          cleanup();
          instances.delete(container);
        }
      }
    };

    const scheduleSync = () => {
      if (rafId) {
        return;
      }
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncInstances();
      });
    };

    syncInstances();

    const domObserver = new MutationObserver(() => {
      scheduleSync();
    });
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      domObserver.disconnect();
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      for (const cleanup of instances.values()) {
        cleanup();
      }
      instances.clear();
    };
  }, [stickyTopOffset]);
};
