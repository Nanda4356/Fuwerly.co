import axios from "axios";

export async function createProduct(form: any) {
  const fd = new FormData();
  fd.append("name", form.name);
  fd.append("price", form.price);
  fd.append("tags", form.tags ?? "");
  if (form.image) fd.append("image", form.image);

  const { data } = await axios.post(
    "http://localhost:2000/dashboard/products",
    fd,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return data;
}
