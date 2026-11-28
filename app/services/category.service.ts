import type { Category } from '#shared/types/category'

// Raw API shape. Only used inside this file; the rest of the app sees `Category`.
interface RawProductResponse {
  StatusCode: number
  success: boolean
  productList: {
    categoryId: string
    categoryName: string
    subcategory: { subCategoryId: string; subCategoryName: string }[]
  }[]
}

export function useCategoryService() {
  const { $api } = useNuxtApp()

  return {
    async list(): Promise<Category[]> {
      const response = await $api<RawProductResponse>('/category/query-product-demo')
      // Names are trimmed because the API may return them with extra whitespace.
      return response.productList.map(category => ({
        categoryId: category.categoryId,
        categoryName: category.categoryName.trim(),
        subCategories: category.subcategory.map(sub => ({
          subCategoryId: sub.subCategoryId,
          subCategoryName: sub.subCategoryName.trim(),
        })),
      }))
    },
  }
}
