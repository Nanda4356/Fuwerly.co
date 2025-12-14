import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CardProduct({ product }: any) {
  return (
    <Card>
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
      </CardContent>
    </Card>
  );
}
