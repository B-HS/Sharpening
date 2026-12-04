import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import type { ComponentDocCategory } from '@entities/component-doc/component-doc.type'

const CATEGORY_INDEX_LENGTH = 2

const COMPONENT_CATEGORIES = COMPONENT_DOCS.reduce<readonly ComponentDocCategory[]>(
    (categories, doc) => (categories.some((category) => category.id === doc.category.id) ? categories : [...categories, doc.category]),
    [],
)

export const COMPONENT_CATALOG = COMPONENT_CATEGORIES.map((category, position) => ({
    ...category,
    index: String(position + 1).padStart(CATEGORY_INDEX_LENGTH, '0'),
    docs: COMPONENT_DOCS.filter((doc) => doc.category.id === category.id),
}))
