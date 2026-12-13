// Media Embed Parser — Supports Google Drive videos & PowerPoints, Google Slides, YouTube, OneDrive/Office, and direct MP4/WebM
// Converts shareable links into safe in-app embeddable URLs so lessons don't consume server storage.

export function parseMediaUrl(rawUrl, preferredType = 'auto') {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { valid: false, kind: 'none', embedUrl: '', originalUrl: '', provider: 'None', label: 'No media attached' };
  }

  // 1. Google Drive file link:
  //    https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
  //    https://drive.google.com/open?id=<FILE_ID>
  //    https://drive.google.com/uc?id=<FILE_ID>&export=download
  const driveFileMatch =
    url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (driveFileMatch) {
    const fileId = driveFileMatch[1];
    const kind = preferredType === 'auto' ? 'drive' : preferredType;
    return {
      valid: true,
      kind,
      provider: 'Google Drive',
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      directUrl: `https://drive.google.com/uc?export=view&id=${fileId}`,
      originalUrl: url,
      label: kind === 'ppt' ? 'Google Drive PowerPoint / Deck' : 'Google Drive Video / File'
    };
  }

  // 2. Google Slides link:
  //    https://docs.google.com/presentation/d/<ID>/edit...
  const slidesMatch = url.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
  if (slidesMatch) {
    const slideId = slidesMatch[1];
    return {
      valid: true,
      kind: 'ppt',
      provider: 'Google Slides',
      embedUrl: `https://docs.google.com/presentation/d/${slideId}/embed?start=false&loop=false&delayms=5000`,
      originalUrl: url,
      label: 'Google Slides Presentation'
    };
  }

  // 3. YouTube link (watch, youtu.be, shorts, embed, mobile):
  const ytMatch = url.match(
    /(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      valid: true,
      kind: 'video',
      provider: 'YouTube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      originalUrl: url,
      label: 'YouTube Embedded Video'
    };
  }

  // 4. Direct PowerPoint file (.ppt, .pptx) -> Microsoft Office Online Viewer
  if (/\.(pptx?|ppsx?)(\?.*)?$/i.test(url)) {
    return {
      valid: true,
      kind: 'ppt',
      provider: 'PowerPoint Online',
      embedUrl: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`,
      originalUrl: url,
      label: 'PowerPoint Presentation'
    };
  }

  // 5. Direct Video file (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return {
      valid: true,
      kind: 'native-video',
      provider: 'Direct Video',
      embedUrl: url,
      originalUrl: url,
      label: 'Direct Video Stream'
    };
  }

  // 6. Generic https embed fallback (Vimeo, Canva, OneDrive embed, etc.)
  if (/^https?:\/\//i.test(url)) {
    return {
      valid: true,
      kind: preferredType === 'auto' ? 'embed' : preferredType,
      provider: 'Web Embed',
      embedUrl: url,
      originalUrl: url,
      label: preferredType === 'ppt' ? 'Embedded Presentation' : 'Embedded Lesson Media'
    };
  }

  return {
    valid: false,
    kind: 'invalid',
    embedUrl: '',
    originalUrl: url,
    provider: 'Invalid URL',
    label: 'Enter a valid https:// Google Drive, Google Slides, YouTube, or PowerPoint URL'
  };
}

export function renderMediaPlayerHTML(rawUrl, preferredType = 'auto', title = 'Lesson Media') {
  const parsed = parseMediaUrl(rawUrl, preferredType);
  if (!parsed.valid) {
    return `
      <div class="media-empty-state">
        <div class="media-empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none"/></svg>
        </div>
        <p class="media-empty-title">${parsed.kind === 'invalid' ? 'Link needs https://' : 'No video or PowerPoint linked yet'}</p>
        <p class="media-empty-sub">${parsed.label}</p>
      </div>
    `;
  }

  if (parsed.kind === 'native-video') {
    return `
      <div class="media-frame-wrap">
        <video class="media-video" controls preload="metadata" src="${parsed.embedUrl}"></video>
      </div>
      <div class="media-meta-bar">
        <span class="pill pill--emerald">${parsed.provider}</span>
        <span class="media-meta-text">${parsed.label}</span>
        <a class="media-open-link" href="${parsed.originalUrl}" target="_blank" rel="noopener noreferrer">Open original ↗</a>
      </div>
    `;
  }

  return `
    <div class="media-frame-wrap">
      <iframe
        class="media-iframe"
        src="${parsed.embedUrl}"
        title="${title.replace(/"/g, '&quot;')}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
        allowfullscreen
        loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    </div>
    <div class="media-meta-bar">
      <span class="pill pill--emerald">${parsed.provider}</span>
      <span class="media-meta-text">${parsed.label} — streamed in-app (zero storage used)</span>
      <a class="media-open-link" href="${parsed.originalUrl}" target="_blank" rel="noopener noreferrer">Open in new tab ↗</a>
    </div>
  `;
}
