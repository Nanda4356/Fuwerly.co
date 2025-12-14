"use client";

import { useProductsQuery } from "../lib/hooks/useProductsQuery.js";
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
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: 20,
      }}
    >
      {products.map((product: any) => (
        <Card
          key={product.id}
          style={{
            boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <CardHeader>
            <CardTitle style={{ fontSize: 16 }}>{product.name}</CardTitle>
          </CardHeader>
          <CardContent style={{ padding: 10 }}>
            <img
              src={product.image || "/placeholder.png"}
              alt={product.name}
              style={{
                width: "100%",
                height: 140,
                objectFit: "cover",
                borderRadius: 6,
              }}
            />
            <p style={{ marginTop: 8, fontWeight: 500 }}>Price: Rp {product.price}</p>
            {product.tags && <p style={{ fontSize: 12, color: "#555" }}>Tags: {product.tags.join(", ")}</p>}
          </CardContent>
          <CardFooter style={{ display: "flex", justifyContent: "space-between" }}>
            <Button size="sm">Edit</Button>
            <Button size="sm" variant="destructive">Delete</Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
