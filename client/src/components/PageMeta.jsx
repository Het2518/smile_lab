import { useEffect } from 'react';
import { useBootstrap } from '../context/BootstrapContext.jsx';

export function PageMeta({ title, description }) {
  const { bootstrap } = useBootstrap();
  const seo = bootstrap?.settings?.seo;
  const fullTitle = title
    ? `${title} · ${bootstrap?.settings?.shortName || 'SMILE Lab, DAU'}`
    : seo?.defaultTitle || 'SMILE Lab — Signal and Medical Image Learning Lab, DAU';
  const desc = description || seo?.defaultDescription || '';

  useEffect(() => {
    document.title = fullTitle;
    if (desc) {
      let meta = document.querySelector("meta[name='description']");
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', desc);
    }
  }, [fullTitle, desc]);

  return null;
}
