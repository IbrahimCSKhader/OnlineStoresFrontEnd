import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { resolveStoreLogoUrl } from "../../utils/assetUrl.js";
import "./StoreNavigationLoader.css";

export default function StoreNavigationLoader({ store, contentRef, initialLoading }) {
  const location = useLocation();
  const [progress, setProgress] = useState(12);
  const [visible, setVisible] = useState(true);
  const timers = useRef([]);
  const startedAt = useRef(0);
  const previousKey = useRef(location.key);
  const hasCompletedInitial = useRef(false);
  const logo = resolveStoreLogoUrl(store);

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    const start = () => {
      clearTimers();
      startedAt.current = Date.now();
      setProgress(12);
      setVisible(true);
    };
    const onClick = (event) => {
      const anchor = event.target.closest?.("a[href]");
      if (!anchor || event.button !== 0 || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin === window.location.origin && destination.pathname !== window.location.pathname) start();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", start);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (initialLoading) return undefined;
    if (previousKey.current === location.key && hasCompletedInitial.current) return undefined;
    previousKey.current = location.key;
    if (!startedAt.current) startedAt.current = Date.now();
    const updateFrame = requestAnimationFrame(() => {
      setVisible(true);
      setProgress(55);
    });
    const content = contentRef.current;
    if (!content) return undefined;
    let completed = false;
    let settleTimer;
    const finishIfReady = () => {
      if (completed || content.querySelector(".app-loading-state")) return;
      completed = true;
      hasCompletedInitial.current = true;
      const delay = Math.max(0, 360 - (Date.now() - startedAt.current));
      settleTimer = setTimeout(() => {
        setProgress(100);
        timers.current.push(setTimeout(() => {
          setVisible(false);
          startedAt.current = 0;
        }, 220));
      }, delay);
    };
    const observer = new MutationObserver(finishIfReady);
    observer.observe(content, { childList: true, subtree: true });
    const frame = requestAnimationFrame(finishIfReady);
    const progressTimer = setTimeout(() => setProgress((value) => Math.max(value, 78)), 280);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(updateFrame);
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      clearTimeout(progressTimer);
    };
  }, [contentRef, initialLoading, location.key]);

  if (!visible) return null;
  return <div className="store-navigation-loader" role="progressbar" aria-label="جارٍ تحميل الصفحة" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
    <div className="store-navigation-loader__mark">
      <svg className="store-navigation-loader__ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="store-navigation-loader__track" cx="50" cy="50" r="46" />
        <circle className="store-navigation-loader__progress" cx="50" cy="50" r="46" style={{ strokeDashoffset: 289 * (1 - progress / 100) }} />
      </svg>
      <div className="store-navigation-loader__logo">
        {logo ? <img src={logo} alt={store?.name || ""} /> : <span>{store?.name?.[0] || "م"}</span>}
      </div>
    </div>
    <span className="store-navigation-loader__value">{progress}%</span>
  </div>;
}
