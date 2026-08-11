import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ShopListContent from '@/components/ui/ShopListContent';
import { getProducts } from '@/actions/product';
import type { SortOption } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('shopMeta');
  return {
    title: `${t('catSupplies.title')} | GIFT PET`,
    description: t('catSupplies.description'),
  };
}

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CatSuppliesPage({ searchParams }: Props) {
  const { sort } = await searchParams;
  const products = await getProducts({ animalCategory: 'cat', productCategory: 'supplies', sort: sort as SortOption });
  return <ShopListContent titleKey="catSupplies" products={products} />;
}
