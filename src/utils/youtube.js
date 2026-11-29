export const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80";

export function getYouTubeId(url) {
  if (!url) return null;
  const regExp =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}