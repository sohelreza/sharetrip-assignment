import type { Product } from "../types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: Readonly<ProductCardProps>) {
  return (
    <article
      className="glass-card flex flex-col overflow-hidden cursor-pointer"
      aria-label={product.name}
    >
      {/* Image container */}
      <div className="bg-[#f4f4f4] rounded-[10px] m-[10px] overflow-hidden aspect-square">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover block transition-transform duration-300 hover:scale-105"
        />
      </div>

      {/* Content */}
      <div className="px-5 pt-1 pb-4 flex flex-col gap-1">
        {/* Brand / Category */}
        <span className="text-sm text-[#5A6573] font-normal">
          {product.category}
        </span>

        {/* Product name */}
        <h3 className="text-base font-bold text-gray-900 leading-snug m-0 line-clamp-2">
          {product.name}
        </h3>

        {/* Price */}
        <p className="text-xl font-bold text-[#1882FF] mt-1">
          {/* ৳ uses Figma-specified Murecho font + weight 550 — kept as inline since
              neither the font family nor weight 550 are standard Tailwind values */}
          <span
            style={{
              fontFamily: "Murecho, sans-serif",
              fontWeight: 550,
              fontSize: "16px",
              lineHeight: "22px",
              letterSpacing: "-0.01em",
            }}
          >
            ৳
          </span>{" "}
          {product.price.toLocaleString()}
        </p>
      </div>
    </article>
  );
}
