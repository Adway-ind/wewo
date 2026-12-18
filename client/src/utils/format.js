export const date = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const dateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');

export const ENQUIRY_TYPE_LABEL = { contact: 'Contact', product: 'Product', wholesale: 'Wholesale', distributor: 'Distributor', career: 'Careers' };
export const ENQUIRY_STATUS_LABEL = { new: 'New', in_progress: 'In progress', closed: 'Closed' };

export function statusTone(status) {
  if (['closed', 'delivered'].includes(status)) return 'green';
  if (['cancelled'].includes(status)) return 'red';
  if (['new', 'placed'].includes(status)) return 'gold';
  return 'navy';
}


/** "just now", "5 min ago", "3 h ago", "2 days ago", then the date. */
export function timeAgo(d) {
  if (!d) return '';
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) { const n = Math.floor(s / 86400); return `${n} day${n === 1 ? '' : 's'} ago`; }
  return date(d);
}
