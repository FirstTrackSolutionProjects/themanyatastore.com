import { useState } from 'react';
import { productImage } from '../../data/catalog';
import type { Product } from '../../types';

interface Props {
  product: Product;
  className?: string;
}

// Shows the product photo, or the category image, or a readable text tile if neither loads.
export default function ProductImage({ product, className = '' }: Props) {
  const src = productImage(product);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`grid h-full w-full place-items-center p-4 text-center ${className}`}>
        <div>
          <span className="block text-2xl">🛒</span>
          <span className="mt-1 block text-xs font-semibold text-slate-400">{product.name}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-contain p-3 ${className}`}
    />
  );
}
