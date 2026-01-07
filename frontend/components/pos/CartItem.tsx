interface CartItemProps {
  item: {
    product: {
      id: string;
      name: string;
      sku: string;
      price: number;
      stock: number;
    };
    quantity: number;
  };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <div className="font-semibold text-sm text-gray-800">{item.product.name}</div>
          <div className="text-xs text-gray-500">{item.product.sku}</div>
          <div className="text-gray-900 font-semibold">฿{item.product.price.toFixed(2)}</div>
        </div>
        <button
          onClick={() => onRemove(item.product.id)}
          className="text-red-600 hover:text-red-800 text-sm px-2 py-1"
        >
          ลบ
        </button>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
            className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 font-semibold"
          >
            -
          </button>
          <span className="w-10 text-center font-semibold">{item.quantity}</span>
          <button
            onClick={() => onUpdateQuantity(item.product.id, Math.min(item.quantity + 1, item.product.stock))}
            disabled={item.quantity >= item.product.stock}
            className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 font-semibold disabled:opacity-50"
          >
            +
          </button>
        </div>
        <div className="font-semibold text-gray-900">
          ฿{(item.product.price * item.quantity).toFixed(2)}
        </div>
      </div>
    </div>
  );
}
