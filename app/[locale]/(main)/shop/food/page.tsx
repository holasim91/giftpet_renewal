import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ShopListContent from '@/components/ui/ShopListContent';
import { getProducts } from '@/actions/product';
import type { SortOption } from '@/types';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('shopMeta');
  return {
    title: `${t('food.title')} | GIFT PET`,
    description: t('food.description'),
  };
}

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function FoodShopPage({ searchParams }: Props) {
  const { sort } = await searchParams;
  const products = await getProducts({ productCategory: 'food', sort: sort as SortOption });
  return <ShopListContent titleKey="food" products={products} />;
}
