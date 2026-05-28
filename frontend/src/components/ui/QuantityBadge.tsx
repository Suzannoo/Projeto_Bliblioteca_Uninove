export function QuantityBadge({ quantity }: { quantity: number }) {
  const available = quantity > 0
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${
        available
          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
          : 'bg-red-50 text-red-700 border-red-100'
      }`}
      data-testid="quantity-badge"
    >
      {quantity} {available ? 'disponível' : 'indisponível'}
    </span>
  )
}
