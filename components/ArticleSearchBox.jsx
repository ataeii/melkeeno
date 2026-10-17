// Plain GET form (works without JS): submits to /articles?q=...
const ArticleSearchBox = ({ defaultValue = '', className = '' }) => (
  <form action='/articles' method='get' role='search' dir='rtl' className={`flex gap-2 ${className}`}>
    <input
      type='search'
      name='q'
      defaultValue={defaultValue}
      maxLength={80}
      placeholder='جستجوی مقاله‌ها: مثلاً «پاسداران»، «وام»، «آشپزخانه»'
      aria-label='جستجوی مقاله‌ها'
      className='flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
    />
    <button type='submit' className='bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 rounded-lg'>
      جستجو
    </button>
  </form>
);

export default ArticleSearchBox;
