import type { OrderStatus } from '../../services';

/** Maps order status to the design system's StatusPill props. */
export const STATUS_PILL: Record<OrderStatus, { status?: string; tone?: string; icon?: string; children: string }> = {
  placed: { tone: 'neutral', icon: 'clock', children: 'Placed' },
  confirmed: { status: 'approved', children: 'Confirmed' },
  baking: { status: 'baking', children: 'Baking' },
  ready: { status: 'ready', children: 'Ready' },
  picked_up: { tone: 'neutral', icon: 'check', children: 'Picked up' },
  cancelled: { tone: 'danger', icon: 'circle-x', children: 'Cancelled' },
};
