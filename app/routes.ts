import { route } from '@tanstack/virtual-file-routes';
import type { VirtualRouteNode } from '@tanstack/virtual-file-routes';

// Add or replace routes here, e.g. `route('/faq', 'faq.tsx')`.
//
// `style-guide` is a development-only page. It is registered only in dev, so
// the production route tree (and its bundle) never contains it; the route file
// also 404s production builds as a second line of defence.
const devOnly: VirtualRouteNode[] =
  process.env.NODE_ENV === 'production' ? [] : [route('/style-guide', 'style-guide.tsx')];

export const routes: VirtualRouteNode[] = [
  ...devOnly,
  // Theme takeover of the engine brands directory. The loader/head stay the
  // engine's; only the component changes (`app/routes/heritage-brands.tsx`).
  route('/brands', 'heritage-brands.tsx'),
];
