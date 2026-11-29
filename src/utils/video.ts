export type ParsedVideo =
  | { kind: 'youtube'; embedUrl: string }
  | { kind: 'gdrive'; embedUrl: string }
  | { kind: 'mp4'; directUrl: string }
  | { kind: 'none' };

export function parseVideoSource(rawUrl?: string): ParsedVideo {
  if (!rawUrl || !rawUrl.trim()) return { kind: 'none' };
  const url = rawUrl.trim();

  // 1. YouTube (watch?v=, youtu.be/, embed/, shorts/)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // 2. Google Drive (/file/d/ID/view hoặc open?id=ID)
  const gdFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdFileMatch && gdFileMatch[1]) {
    return {
      kind: 'gdrive',
      embedUrl: `https://drive.google.com/file/d/${gdFileMatch[1]}/preview`,
    };
  }

  const gdOpenMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (gdOpenMatch && gdOpenMatch[1]) {
    return {
      kind: 'gdrive',
      embedUrl: `https://drive.google.com/file/d/${gdOpenMatch[1]}/preview`,
    };
  }

  // 3. Direct MP4 / WebM / OGG
  return {
    kind: 'mp4',
    directUrl: url,
  };
}
