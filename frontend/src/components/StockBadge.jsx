import React from 'react';

export default function StockBadge({ qty, minQty }) {
  const ratio = minQty > 0 ? qty / minQty : 2;
  let color, label;
  if (ratio <= 1) { color = 'bg-red-100 text-red-700'; label = 'Low'; }
  else if (ratio <= 1.5) { color = 'bg-yellow-100 text-yellow-700'; label = 'Warning'; }
  else { color = 'bg-green-100 text-green-700'; label = 'OK'; }

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{label}</span>
  );
}

export function StockBar({ qty, minQty }) {
  const ratio = minQty > 0 ? qty / minQty : 2;
  const pct = Math.min(ratio / 2, 1) * 100;
  let barColor;
  if (ratio <= 1) barColor = 'bg-red-500';
  else if (ratio <= 1.5) barColor = 'bg-yellow-400';
  else barColor = 'bg-green-500';

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-200 rounded-full h-2">
        <div className={`${barColor} h-2 rounded-full`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">{qty}</span>
    </div>
  );
}
