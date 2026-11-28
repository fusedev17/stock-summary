import type { Category, SubCategory } from '#shared/types/category'

export const useCategoryStore = defineStore('category', () => {
  const categoryService = useCategoryService()

  const categories = ref<Category[]>([])

  // O(1) id → name lookups, used when building the summary and the filter dropdowns.
  const categoryById = computed(() => new Map(categories.value.map(category => [category.categoryId, category])))
  const subCategoryById = computed(() => new Map<string, SubCategory>(
    categories.value.flatMap(category => category.subCategories.map(sub => [sub.subCategoryId, sub])),
  ))

  async function fetchCategories() {
    categories.value = await categoryService.list()
  }

  return { categories, categoryById, subCategoryById, fetchCategories }
})
