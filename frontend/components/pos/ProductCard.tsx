interface ProductCardProps {
  product: {
    id: string;
    sku: string;
    name: string;
    price: number;
    stock: number;
  };
  onClick: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={product.stock === 0}
      className={`bg-white border rounded-lg p-3 transition-all duration-200 hover:shadow-md relative ${
        product.stock === 0
          ? 'border-gray-300 opacity-50 cursor-not-allowed'
          : product.stock <= 10
          ? 'border-orange-400 bg-orange-50/50'
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      {product.stock <= 10 && product.stock > 0 && (
        <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
          {product.stock}
        </span>
      )}
      {product.stock === 0 && (
        <span className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-sm font-bold rounded-lg">
          หมด
        </span>
      )}
      <div className="text-left">
        <div className="text-xs text-gray-500 font-semibold mb-0.5">{product.sku}</div>
        <div className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{product.name}</div>
        <div className="text-gray-900 font-bold text-lg">฿{product.price.toFixed(2)}</div>
        <div className={`text-xs mt-1 ${product.stock <= 10 ? 'text-orange-600 font-semibold' : 'text-gray-500'}`}>
          สต็อก: {product.stock}
        </div>
      </div>
    </button>
  );
}
