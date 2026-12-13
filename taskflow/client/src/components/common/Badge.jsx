import { PRIORITY_BADGE, STATUS_BADGE } from '../../utils/constants';

const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap';

export const PriorityBadge = ({ priority }) => (
  <span className={`${base} ${PRIORITY_BADGE[priority]}`}>{priority}</span>
);

export const StatusBadge = ({ status }) => (
  <span className={`${base} ${STATUS_BADGE[status]}`}>{status}</span>
);
