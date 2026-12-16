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

