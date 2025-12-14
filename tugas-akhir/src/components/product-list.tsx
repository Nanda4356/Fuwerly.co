"use client";

import { useProductsQuery } from "@/hooks/useProductsQuery";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminProductList() {
  const { data: products, isLoading, isError } = useProductsQuery();

  if (isLoading) return <p>Loading products...</p>;
  if (isError) return <p>Error loading products.</p>;
  if (!products || products.length === 0) return <p>No products found.</p>;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 20,
        marginTop: 20,
      }}
    >
      {products.map((product: any) => (
        <Card key={product.id}>
          <CardHeader>
            <CardTitle>{product.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={product.image || "/placeholder.png"}
              alt={product.name}
              style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8 }}
            />
            <p style={{ marginTop: 10 }}>Price: Rp {product.price}</p>
            {product.tags && <p>Tags: {product.tags.join(", ")}</p>}
          </CardContent>
          <CardFooter style={{ display: "flex", justifyContent: "space-between" }}>
            <Button>Edit</Button>
            <Button variant="destructive">Delete</Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
