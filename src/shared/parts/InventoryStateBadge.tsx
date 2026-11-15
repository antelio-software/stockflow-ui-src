import { Badge } from '@acme/design-system';

interface InventoryStateBadgeProps {
  qtyStockFree: number;
  qtyWaitAllocate: number;
}

export const InventoryStateBadge: React.FC<InventoryStateBadgeProps> = (
  props: InventoryStateBadgeProps,
) => {
  const { dotColor, label } = getColorAndLabel(props.qtyStockFree, props.qtyWaitAllocate);
  return (
    <Badge className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-normal text-gray-700">
      <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
      <span>{label}</span>
    </Badge>
  );
};

const getColorAndLabel = (
  qtyStockFree: number,
  qtyWaitAllocate: number,
): { dotColor: string; label: string } => {
  if (0 < qtyWaitAllocate) {
    return {
      dotColor: 'bg-red-500',
      label: 'Awaiting Allocation',
    };
  }
  if (qtyStockFree === 0 && qtyWaitAllocate === 0) {
    return {
      dotColor: 'bg-yellow-500',
      label: 'Out of stock',
    };
  }
  return {
    dotColor: 'bg-green-500',
    label: 'In stock',
  };
};
