import { createFileRoute } from '@tanstack/react-router';
import { Brands } from '@salla.sa/twilight-theme-engine/routes/brands';
import type { BrandsPageProps } from '@salla.sa/twilight-theme-engine/routes/brands';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { HeritageBrandsPage } from '../components/brands/HeritageBrandsPage';

/**
 * Theme brands directory. Keeps the engine loader, head and pagination shape,
 * and swaps the plain logo grid for the Heritage editorial layout.
 */
export const Route = createFileRoute('/{-$locale}/brands')({
  loader: ({ params }): Promise<BrandsPageProps> => Brands.loader({ locale: params.locale }),
  head: withHead(Brands),
  component: BrandsComponent,
});

function BrandsComponent() {
  const data: BrandsPageProps = Route.useLoaderData();
  return <HeritageBrandsPage {...data} />;
}
