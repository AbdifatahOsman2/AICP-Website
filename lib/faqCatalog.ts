export interface FaqSourceCategory {
  title: string;
  icon: string;
  items: { question: string; answer: string }[];
}

export interface FaqStoredItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

export interface FaqViewItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  builtin: boolean;
}

export interface FaqViewCategory {
  id: string;
  title: string;
  icon: string;
  items: FaqViewItem[];
}

export function faqCategoryId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.slice(0, 48) || 'general';
}

export function builtinFaqId(categoryTitle: string, index: number): string {
  return `builtin-${faqCategoryId(categoryTitle)}-${index}`;
}

/** Built-in questions stay in place. Saved docs override them, hide them, or add new ones. */
export function mergeFaqCatalog(
  source: FaqSourceCategory[],
  stored: FaqStoredItem[],
): FaqViewCategory[] {
  const storedById = new Map(stored.map(item => [item.id, item]));
  const builtinIds = new Set<string>();

  const categories: FaqViewCategory[] = source.map(category => {
    const items: FaqViewItem[] = [];
    category.items.forEach((item, index) => {
      const id = builtinFaqId(category.title, index);
      builtinIds.add(id);
      const saved = storedById.get(id);
      if (saved && !saved.published) return;
      items.push({
        id,
        question: saved && saved.question.trim() ? saved.question : item.question,
        answer: saved && saved.answer.trim() ? saved.answer : item.answer,
        order: index,
        builtin: true,
      });
    });
    return {
      id: faqCategoryId(category.title),
      title: category.title,
      icon: category.icon,
      items,
    };
  });

  const byTitle = new Map(categories.map(category => [category.title, category]));
  const extras = stored
    .filter(item => item.published && !builtinIds.has(item.id))
    .sort((a, b) => a.order - b.order || a.question.localeCompare(b.question));

  for (const extra of extras) {
    let category = byTitle.get(extra.category);
    if (!category) {
      category = {
        id: faqCategoryId(extra.category),
        title: extra.category || 'General',
        icon: 'fas fa-circle-question',
        items: [],
      };
      categories.push(category);
      byTitle.set(category.title, category);
    }
    category.items.push({
      id: extra.id,
      question: extra.question,
      answer: extra.answer,
      order: extra.order,
      builtin: false,
    });
  }

  return categories;
}
