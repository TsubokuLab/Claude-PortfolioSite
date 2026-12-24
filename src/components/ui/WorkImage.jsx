import { useState } from 'react';
import { getAssetPath } from '../../utils/paths';
export default function WorkImage({ src, alt, className = '', ...props }) {
  const [failedSource, setFailedSource] = useState(null);
  const fallback = !src || src === failedSource;
  return <img {...props} src={fallback ? getAssetPath('images/placeholder.svg') : src}
    className={className} alt={alt} onError={() => setFailedSource(src)} />;
}
