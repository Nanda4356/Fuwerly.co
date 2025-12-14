"use client";

import { useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, ShoppingBag, Eye, Edit2, Trash2, Home } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ContactMessagesCard from "./contact-message";

const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea
        {...props}
        className={`flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[80px] ${props.className}`}
    />
);

// ==========================
// API FUNCTIONS
// ==========================
async function fetchProducts() {
    try {
        const { data } = await axios.get("http://localhost:2000/dashboard/products");
        console.log('Products fetched:', data.length);
        return data;
    } catch (error) {
        console.error('Fetch products error:', error);
        throw error;
    }
}

async function createProduct(formData: FormData) {
    try {
        const { data } = await axios.post(
            "http://localhost:2000/dashboard/products",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
        console.log('Product created:', data);
        return data;
    } catch (error) {
        console.error('Create product error:', error);
        throw error;
    }
}

async function updateProduct(id: number, formData: FormData) {
    try {
        const { data } = await axios.put(
            `http://localhost:2000/dashboard/products/${id}`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
        console.log('Product updated:', data);
        return data;
    } catch (error) {
        console.error('Update product error:', error);
        throw error;
    }
}

async function deleteProduct(id: number) {
    try {
        const { data } = await axios.delete(`http://localhost:2000/dashboard/products/${id}`);
        console.log('Product deleted:', id);
        return data;
    } catch (error) {
        console.error('Delete product error:', error);
        throw error;
    }
}

// ==========================
// TYPES
// ==========================
interface Product {
    id: number;
    name: string;
    price: number;
    tags: string[];
    image: string | null;
    createdAt: string;
    deskripsi: string; 
}

// ==========================
// COMPONENT
// ==========================
export default function ProductsPage() {
    const queryClient = useQueryClient();
    const { data: products = [], isLoading, error } = useQuery<Product[]>({
        queryKey: ["products"],
        queryFn: fetchProducts,
        staleTime: 1000 * 60,
    });

    const createMutation = useMutation({
        mutationFn: createProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
        onError: (error: any) => {
            alert(`Error: ${error?.response?.data?.error || error.message}`);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
            updateProduct(id, formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
        onError: (error: any) => {
            alert(`Error: ${error?.response?.data?.error || error.message}`);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
        onError: (error: any) => {
            alert(`Error: ${error?.response?.data?.error || error.message}`);
        }
    });

    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openView, setOpenView] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Product | null>(null);

    const [form, setForm] = useState({
        name: "",
        price: "",
        tags: "",
        deskripsi: "",
        image: null as File | null,
    });

    const [previewImage, setPreviewImage] = useState<string | null>(null);

    function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value, files } = e.target as HTMLInputElement;
        
        if (name === "image" && files && files[0]) {
            setForm((s) => ({ ...s, image: files[0] }));
            setPreviewImage(URL.createObjectURL(files[0]));
        } else {
            setForm((s) => ({ ...s, [name]: value }));
        }
    }

    function handleView(product: Product) {
        setCurrentProduct(product);
        setOpenView(true);
    }

    function handleEdit(product: Product) {
        setCurrentProduct(product);
        setForm({
            name: product.name,
            price: product.price.toString(),
            tags: Array.isArray(product.tags) ? product.tags.join(", ") : product.tags || "",
            deskripsi: product.deskripsi || "",
            image: null,
        });
        setPreviewImage(null);
        setOpenEdit(true);
    }

    function handleDelete(product: Product) {
        if (confirm(`Are you sure you want to delete ${product.name}?`)) {
            deleteMutation.mutate(product.id);
        }
    }

    function resetAllDialogState() {
        setOpenAdd(false);
        setOpenEdit(false);
        setOpenView(false);
        setCurrentProduct(null);
        setForm({ name: "", price: "", tags: "", deskripsi: "", image: null }); 
        setPreviewImage(null);
    }

    async function onSubmitAdd(e: React.FormEvent) {
        e.preventDefault();
        
        if (!form.name.trim()) {
            alert("Product name is required");
            return;
        }
        
        if (!form.price || Number(form.price) <= 0) {
            alert("Valid price is required");
            return;
        }
        
        if (!form.image) {
            alert("Product image is required");
            return;
        }

        const fd = new FormData();
        fd.append("name", form.name.trim());
        fd.append("price", form.price);
        fd.append("tags", form.tags.trim());
        fd.append("deskripsi", form.deskripsi.trim());
        fd.append("image", form.image);

        try {
            await createMutation.mutateAsync(fd);
            resetAllDialogState();
        } catch (err) {
            console.error('Submit add error:', err);
        }
    }

    async function onSubmitEdit(e: React.FormEvent) {
        e.preventDefault();
        if (!currentProduct) return;

        if (!form.name.trim()) {
            alert("Product name is required");
            return;
        }
        
        if (!form.price || Number(form.price) <= 0) {
            alert("Valid price is required");
            return;
        }

        const fd = new FormData();
        fd.append("name", form.name.trim());
        fd.append("price", form.price);
        fd.append("tags", form.tags.trim());
        fd.append("deskripsi", form.deskripsi.trim());
        if (form.image) {
            fd.append("image", form.image);
        }

        try {
            await updateMutation.mutateAsync({ id: currentProduct.id, formData: fd });
            resetAllDialogState();
        } catch (err) {
            console.error('Submit edit error:', err);
        }
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-neutral-50 text-neutral-800">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Products</h2>
                    <p className="text-neutral-600 mb-4">{(error as any)?.message || "Something went wrong"}</p>
                    <Button 
                        onClick={() => queryClient.invalidateQueries({ queryKey: ["products"] })}
                        className="bg-neutral-800 hover:bg-neutral-900 text-white"
                    >
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50 text-neutral-800">
            <div className="max-w-7xl mx-auto p-6 md:p-10">
                {/* Header + Add Product */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-800">Products</h2>
                        <p className="text-neutral-500 mt-1">Manage your product inventory</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <a 
                            href="http://localhost:3000"
                            className="flex items-center gap-2 px-5 py-2.5 bg-neutral-600 hover:bg-neutral-700 shadow-md text-white rounded-lg transition font-medium"
                        >
                            <Home className="w-4 h-4" /> Visit Website
                        </a>

                        <Dialog open={openAdd} onOpenChange={setOpenAdd}>
                            <DialogTrigger asChild>
                                <Button 
                                    className="flex items-center gap-2 px-5 py-2.5 bg-neutral-800 hover:bg-neutral-900 shadow-md text-white"
                                >
                                    <Plus className="w-4 h-4" /> Add Product
                                </Button>
                            </DialogTrigger>

                            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white text-neutral-800 border-neutral-300">
                                <DialogHeader className="px-6 pt-6 pb-4 bg-neutral-100 border-b border-neutral-200">
                                    <DialogTitle className="text-xl text-neutral-800">Add New Product</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={onSubmitAdd} className="px-6 pb-6 pt-4 space-y-4">
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="add-name" className="text-sm font-medium text-neutral-700">Product Name</Label>
                                        <Input 
                                            id="add-name"
                                            name="name" 
                                            value={form.name} 
                                            onChange={onChange} 
                                            placeholder="Enter product name"
                                            className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                            required 
                                        />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="add-deskripsi" className="text-sm font-medium text-neutral-700">deskripsi</Label>
                                        <Textarea
                                            id="add-deskripsi"
                                            name="deskripsi" 
                                            value={form.deskripsi} 
                                            onChange={onChange}
                                            placeholder="Enter product details or deskripsi"
                                            className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                        />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="add-price" className="text-sm font-medium text-neutral-700">Price (IDR)</Label>
                                        <Input 
                                            id="add-price"
                                            name="price" 
                                            type="number" 
                                            value={form.price} 
                                            onChange={onChange}
                                            placeholder="Enter price"
                                            className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                            min="0"
                                            step="1"
                                            required 
                                        />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="add-image" className="text-sm font-medium text-neutral-700">Product Image</Label>
                                        <Input 
                                            id="add-image"
                                            name="image" 
                                            type="file" 
                                            accept="image/*" 
                                            onChange={onChange}
                                            className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 file:text-neutral-800"
                                            required 
                                        />
                                        {previewImage && (
                                            <div className="mt-3 w-full h-48 overflow-hidden rounded-lg border-2 border-neutral-300">
                                                <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="add-tags" className="text-sm font-medium text-neutral-700">Tags (optional)</Label>
                                        <Input 
                                            id="add-tags"
                                            name="tags" 
                                            value={form.tags} 
                                            onChange={onChange}
                                            placeholder="e.g., Electronics, Sale, New"
                                            className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                        />
                                    </div>
                                    
                                    <DialogFooter className="pt-4 gap-2">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={resetAllDialogState}
                                            className="border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={createMutation.isPending} className="bg-neutral-800 hover:bg-neutral-900 text-white">
                                            {createMutation.isPending ? "Adding..." : "Add Product"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Edit Product Dialog */}
                <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                    <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white text-neutral-800 border-neutral-300">
                        <DialogHeader className="px-6 pt-6 pb-4 bg-neutral-100 border-b border-neutral-200">
                            <DialogTitle className="text-xl text-neutral-800">Edit Product</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={onSubmitEdit} className="px-6 pb-6 pt-4 space-y-4">
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-name" className="text-sm font-medium text-neutral-700">Product Name</Label>
                                <Input 
                                    id="edit-name"
                                    name="name" 
                                    value={form.name} 
                                    onChange={onChange}
                                    className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                    required 
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-deskripsi" className="text-sm font-medium text-neutral-700">deskripsi</Label>
                                <Textarea
                                    id="edit-deskripsi"
                                    name="deskripsi" 
                                    value={form.deskripsi} 
                                    onChange={onChange}
                                    placeholder="Enter product details or deskripsi"
                                    className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-price" className="text-sm font-medium text-neutral-700">Price (IDR)</Label>
                                <Input 
                                    id="edit-price"
                                    name="price" 
                                    type="number" 
                                    value={form.price} 
                                    onChange={onChange}
                                    className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                    min="0"
                                    step="1"
                                    required 
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-neutral-700">Current Image</Label>
                                {previewImage ? (
                                    <div className="w-full h-48 overflow-hidden rounded-lg border-2 border-neutral-300">
                                        <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                ) : currentProduct?.image ? (
                                    <div className="w-full h-48 overflow-hidden rounded-lg border-2 border-neutral-300">
                                        <img
                                            src={`data:image/*;base64,${currentProduct.image}`}
                                            alt={currentProduct.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-full h-48 bg-neutral-100 flex items-center justify-center rounded-lg text-neutral-400 border-2 border-dashed border-neutral-300">
                                        No Image
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-image" className="text-sm font-medium text-neutral-700">Change Image (optional)</Label>
                                <Input 
                                    id="edit-image"
                                    name="image" 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={onChange}
                                    className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 file:text-neutral-800"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-tags" className="text-sm font-medium text-neutral-700">Tags (optional)</Label>
                                <Input 
                                    id="edit-tags"
                                    name="tags" 
                                    value={form.tags} 
                                    onChange={onChange}
                                    placeholder="e.g., Electronics, Sale, New"
                                    className="border-neutral-300 focus:border-neutral-500 focus:ring-neutral-500 text-neutral-800"
                                />
                            </div>
                            
                            <DialogFooter className="pt-4 gap-2">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={resetAllDialogState}
                                    className="border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={updateMutation.isPending} className="bg-neutral-800 hover:bg-neutral-900 text-white">
                                    {updateMutation.isPending ? "Updating..." : "Update Product"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* View Product Dialog */}
                <Dialog open={openView} onOpenChange={setOpenView}>
                    <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white text-neutral-800 border-neutral-300">
                        <DialogHeader className="px-6 pt-6 pb-4 bg-neutral-100 border-b border-neutral-200">
                            <DialogTitle className="text-xl text-neutral-800">Product Details: {currentProduct?.name}</DialogTitle>
                        </DialogHeader>
                        <div className="p-6">
                            {currentProduct?.image ? (
                                <div className="w-full h-64 overflow-hidden rounded-lg border-2 border-neutral-300 mb-4">
                                    <img
                                        src={`data:image/*;base64,${currentProduct.image}`}
                                        alt={currentProduct.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-full h-64 bg-neutral-100 flex items-center justify-center rounded-lg text-neutral-400 border-2 border-dashed border-neutral-300 mb-4">
                                    No Image
                                </div>
                            )}
                            
                            <div className="space-y-3">
                                <p className="text-lg font-bold text-neutral-800">{currentProduct?.name}</p>
                                
                                {currentProduct?.deskripsi && (
                                    <div className="pt-2">
                                        <span className="text-sm font-medium text-neutral-700 block mb-1">deskripsi:</span>
                                        <p className="text-neutral-600 whitespace-pre-wrap">{currentProduct.deskripsi}</p>
                                    </div>
                                )}
                                
                                <p className="text-2xl font-extrabold text-neutral-800">
                                    Rp {Number(currentProduct?.price || 0).toLocaleString('id-ID')}
                                </p>
                                
                                <div>
                                    <span className="text-sm font-medium text-neutral-700 block mb-1">Tags:</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(Array.isArray(currentProduct?.tags) ? currentProduct?.tags : [])
                                            .map((tag: string, i: number) => (
                                                <span
                                                    key={i}
                                                    className="text-xs bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-full font-medium border border-neutral-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                    </div>
                                </div>
                                <p className="text-sm text-neutral-500 pt-2">
                                    Created At: {currentProduct?.createdAt ? new Date(currentProduct.createdAt).toLocaleDateString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                        <DialogFooter className="px-6 pb-6 pt-4 gap-2 border-t border-neutral-200">
                            <Button 
                                type="button" 
                                variant="outline" 
                                onClick={resetAllDialogState}
                                className="border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>


                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {isLoading ? (
                        Array.from({ length: 8 }).map((_, i) => (
                            <Card key={i} className="animate-pulse h-80 rounded-xl bg-neutral-200 border-0 shadow-md" />
                        ))
                    ) : products.length === 0 ? (
                        <div className="col-span-full text-center py-20 bg-white rounded-xl shadow-md border border-neutral-200">
                            <div className="w-20 h-20 mx-auto mb-6 bg-neutral-100 rounded-full flex items-center justify-center border border-neutral-300">
                                <ShoppingBag className="w-10 h-10 text-neutral-500" />
                            </div>
                            <h3 className="text-xl font-semibold text-neutral-700 mb-2">No Products Yet</h3>
                            <p className="text-neutral-500 mb-6">Start building your inventory by adding products</p>
                            <Button onClick={() => setOpenAdd(true)} className="bg-neutral-800 hover:bg-neutral-900 shadow-md text-white">
                                <Plus className="w-4 h-4 mr-2" /> Add Your First Product
                            </Button>
                        </div>
                    ) : (
                        products.map((product: Product) => {
                            const tagsArray = Array.isArray(product.tags)
                                ? product.tags
                                : typeof product.tags === "string"
                                ? product.tags.split(",").map((t: string) => t.trim()).filter((t: string) => t)
                                : [];

                            return (
                                <Card 
                                    key={product.id} 
                                    className="group overflow-hidden rounded-xl border border-neutral-200 shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
                                >
                                    <div className="relative">
                                        {product.image ? (
                                            <div className="w-full h-48 overflow-hidden bg-neutral-100">
                                                <img
                                                    src={`data:image/png;base64,${product.image}`}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-full h-48 bg-neutral-200 flex items-center justify-center">
                                                <ShoppingBag className="w-12 h-12 text-neutral-400" />
                                            </div>
                                        )}
                                    </div>
                                    
                                    <CardContent className="p-5">
                                        <h3 className="font-bold text-lg text-neutral-800 mb-1 line-clamp-1">
                                            {product.name}
                                        </h3>
                                        
                                        {product.deskripsi && (
                                            <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                                                {product.deskripsi}
                                            </p>
                                        )}
                                        
                                        <div className="mb-3">
                                            <span className="text-2xl font-bold text-neutral-800">
                                                Rp {Number(product.price).toLocaleString('id-ID')}
                                            </span>
                                        </div>
                                        
                                        {tagsArray.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mb-4">
                                                {tagsArray.slice(0, 3).map((tag: string, i: number) => (
                                                    <span
                                                        key={i}
                                                        className="text-xs bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-full font-medium border border-neutral-300"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                                {tagsArray.length > 3 && (
                                                    <span className="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full font-medium border border-neutral-300">
                                                        +{tagsArray.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        
                                        <div className="flex gap-2 pt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 border-neutral-300 hover:bg-neutral-100 text-neutral-700"
                                                onClick={() => handleView(product)}
                                            >
                                                <Eye className="w-4 h-4 mr-1" /> View
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 border-neutral-300 hover:bg-neutral-100 text-neutral-700"
                                                onClick={() => handleEdit(product)}
                                            >
                                                <Edit2 className="w-4 h-4 mr-1" /> Edit
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                                                onClick={() => handleDelete(product)}
                                                disabled={deleteMutation.isPending}
                                            >
                                                <Trash2 className="w-4 h-4 mr-1" /> {deleteMutation.isPending ? "..." : "Delete"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </div>

                {/* Contact Messages Section - DIPISAH DARI PRODUCT GRID */}
                <div className="mt-16">
                    <ContactMessagesCard />
                </div>
            </div>
        </div>
    );
}