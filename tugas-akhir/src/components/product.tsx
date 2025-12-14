"use client";

import { useProductsQuery } from "@/lib/hooks/useProductsQuery";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function ProductSection() {
  const { data: products, isLoading, isError } = useProductsQuery();

  const formatRupiah = (price: number) => {
    const numericPrice = Number(price);
    if (isNaN(numericPrice)) return 'N/A';
    return numericPrice.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (isLoading)
    return (
      <section className="py-28 text-center">
        <p className="text-lg text-black/60">Loading products...</p>
      </section>
    );

  if (isError)
    return (
      <section className="py-28 text-center">
        <p className="text-lg text-red-500">Failed to load products</p>
      </section>
    );

  return (
    <section className="py-28 bg-white" id="product">
      <div className="mx-auto max-w-6xl px-6 font-sans">

        <div className="text-center">
          <h2 className="text-6xl text-bold">Our Products</h2>
          <p className="text-black/60 mt-4 max-w-2xl mx-auto">
            Salad buah segar racikan Fuwerly dengan cita rasa alami.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-16">
          {products?.map((item) => (
            <Card
              key={item.id}
              // Card Styling
              className="group rounded-xl overflow-hidden shadow-lg border-none hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              
              {/* === Bagian Gambar === */}
              <div className="p-0">
                <div className="w-full h-60 overflow-hidden rounded-t-xl">
                  {item.image ? (
                    <img
                      src={`data:${item.image_type || "image/png"};base64,${item.image}`}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
              </div>
              {/* ======================= */}

              {/* Menyesuaikan Padding CardHeader */}
              <CardHeader className="p-4 pb-2">
                {/* Menyesuaikan Ukuran Font CardTitle */}
                <CardTitle className="text-black text-xl font-bold">{item.name}</CardTitle>
                
                {/* Menyesuaikan Margin CardDescription (Tags) */}
                <CardDescription className="flex flex-wrap gap-2 mt-2">
                  {(item.tags as string[]).map((tag, i) => (
                    <Badge 
                      key={i} 
                      className="bg-gray-200 text-black border-gray-50 hover:bg-gray-100 text-sm font-medium rounded-full py-1 px-3"
                    >
                      {tag}
                    </Badge>
                  ))}
                </CardDescription>
                
                {item.deskripsi && (
                  // Menyesuaikan Margin Deskripsi
                  <p className="mt-2 text-black/70 text-sm line-clamp-1">
                    {item.deskripsi}
                  </p>
                )}
              </CardHeader>

              {/* Menyesuaikan Padding CardContent */}
              <CardContent className="px-4 pt-0 pb-6">
                {/* Menyesuaikan Ukuran Font Harga */}
                <p className="text-md text-black">Price</p>
                <p className="text-2xl font-bold text-black">
                  Rp {formatRupiah(item.price)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </section>
  );
}