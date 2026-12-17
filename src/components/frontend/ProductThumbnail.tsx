import React, { useState } from 'react';
import { RelayProduct } from '../../types';

interface Props {
  product: RelayProduct;
  compact?: boolean;
}

export const ProductThumbnail: React.FC<Props> = ({ product, compact = false }) => {
  const [imgError, setImgError] = useState(false);
  const numIdx = Number(product.id.replace(/\D/g, '')) || 1;
  const imgSrc = numIdx % 2 === 1 ? '/assets/relay-1.png' : '/assets/relay-2.png';

  if (!imgError) {
    return (
      <div className="w-full h-full bg-[#f5f6f8] flex items-center justify-center overflow-hidden select-none">
        <img
          src={imgSrc}
          alt={product.model}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            compact ? 'object-contain p-1' : 'object-cover'
          }`}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500 text-xs font-mono">
      {product.model}
    </div>
  );
};
