import {useLayoutEffect, useRef, type UIEvent} from 'react';

// Keeps the swipeable pager, the tab highlight and the active tab (from the URL) in step.
export const useSwipeTabs = (activeIndex: number, onSwipe: (index: number) => void) => {
  const pagerRef = useRef<HTMLDivElement>(null);
  const activeTabHighlightRef = useRef<HTMLSpanElement>(null);
  const hasShownFirstTabRef = useRef(false);
  // A slide started by the URL passes other tabs: they must not change the URL back.
  const isSlidingToTabRef = useRef(false);

  // A tab tap, a deep link or the back button changed the URL: scroll to that tab.
  useLayoutEffect(() => {
    const pager = pagerRef.current;
    if (!pager) return;

    const left = activeIndex * pager.clientWidth;
    isSlidingToTabRef.current = hasShownFirstTabRef.current && Math.abs(pager.scrollLeft - left) >= 1;
    // Called even when already there: it cancels a slide that is still heading elsewhere.
    pager.scrollTo({left, behavior: hasShownFirstTabRef.current ? 'auto' : 'instant'});
    hasShownFirstTabRef.current = true;
  }, [activeIndex]);

  const handleScroll = ({target, currentTarget}: UIEvent<HTMLDivElement>) => {
    // Vertical scroll inside a tab bubbles here too.
    if (target !== currentTarget) return;

    const position = currentTarget.scrollLeft / currentTarget.clientWidth;
    const index = Math.round(position);
    if (activeTabHighlightRef.current) activeTabHighlightRef.current.style.transform = `translateX(${position * 100}%)`;

    // The swipe has settled on another tab. Not "scrollend": older iOS Safari has no such event.
    const isSettled = Math.abs(position - index) * currentTarget.clientWidth < 1;
    if (!isSettled) return;

    if (index === activeIndex) isSlidingToTabRef.current = false;
    else if (!isSlidingToTabRef.current) onSwipe(index);
  };

  // The user took over the slide: follow their scroll again.
  const stopSliding = () => {
    isSlidingToTabRef.current = false;
  };

  return {pagerRef, activeTabHighlightRef, handleScroll, stopSliding};
};
