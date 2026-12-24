export const formatDate = dateString => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (!Number.isFinite(date.valueOf())) return dateString;
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo',
  }).format(date);
};
