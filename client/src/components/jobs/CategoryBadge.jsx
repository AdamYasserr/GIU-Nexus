export default function CategoryBadge({ category }) {
  if (!category) return null;

  const getCategoryStyles = (cat) => {
    const normalized = cat.toLowerCase();
    if (normalized.includes('engineer')) return 'bg-blue-100 text-blue-800';
    if (normalized.includes('design')) return 'bg-purple-100 text-purple-800';
    if (normalized.includes('marketing')) return 'bg-pink-100 text-pink-800';
    if (normalized.includes('product')) return 'bg-orange-100 text-orange-800';
    if (normalized.includes('data')) return 'bg-green-100 text-green-800';
    if (normalized.includes('sales')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryStyles(category)}`}>
      {category}
    </span>
  );
}
function CategoryBadge({ category }) {
   return <span>{category}</span>;
}

export default CategoryBadge;