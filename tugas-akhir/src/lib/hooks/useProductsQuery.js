import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export function useProductsQuery() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await axios.get("http://localhost:2000/dashboard/products"); // URL backend Express
      return res.data;
    },
  });
}
