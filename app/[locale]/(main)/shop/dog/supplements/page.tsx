import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ShopListContent from '@/components/ui/ShopListContent';
import { getProducts } from '@/actions/product';
import type { SortOption } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('shopMeta');
  return {
    title: `${t('dogSupplements.title')} | GIFT PET`,
    description: t('dogSupplements.description'),
  };
}

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DogSupplementsPage({ searchParams }: Props) {
  const { sort } = await searchParams;
  const products = await getProducts({ animalCategory: 'dog', productCategory: 'supplements', sort: sort as SortOption });
  return <ShopListContent titleKey="dogSupplements" products={products} />;
}
