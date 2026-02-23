"use client";

import { useSearchParams } from "next/navigation";
import { FileText, Package, Ruler, Palette } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import NextImage from "next/image";

interface InquiriesClientProps {
    customInquiries: any[];
    wholesaleInquiries: any[];
    customSizeRequests: any[];
}

export default function InquiriesClient({
    customInquiries,
    wholesaleInquiries,
    customSizeRequests,
}: InquiriesClientProps) {
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") || "wholesale";

    const totalInquiries = customInquiries.length + wholesaleInquiries.length + customSizeRequests.length;

    return (
        <div className="min-h-screen bg-stone-50 pt-32 pb-16">
            <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-serif text-stone-900 mb-2">
                        My Inquiries
                    </h1>
                    <p className="text-stone-600">
                        View and track all your wholesale, custom design, and size requests
                    </p>
                </div>

                <Tabs defaultValue={tab} className="w-full">
                    <TabsList className="mb-8">
                        <TabsTrigger value="wholesale">
                            <Package className="w-4 h-4 mr-2" />
                            Wholesale
                            {wholesaleInquiries.length > 0 && (
                                <Badge variant="secondary" className="ml-2">
                                    {wholesaleInquiries.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="custom">
                            <Palette className="w-4 h-4 mr-2" />
                            Custom Design
                            {customInquiries.length > 0 && (
                                <Badge variant="secondary" className="ml-2">
                                    {customInquiries.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="size">
                            <Ruler className="w-4 h-4 mr-2" />
                            Custom Size
                            {customSizeRequests.length > 0 && (
                                <Badge variant="secondary" className="ml-2">
                                    {customSizeRequests.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>

                    {/* Wholesale Inquiries Tab */}
                    <TabsContent value="wholesale">
                        {wholesaleInquiries.length > 0 ? (
                            <div className="bg-white border border-stone-200 rounded-lg p-6">
                                <div className="flex items-center gap-2 mb-6">
                                    <Package className="w-5 h-5 text-stone-600" />
                                    <h2 className="text-2xl font-serif text-stone-900">
                                        Wholesale Inquiries
                                    </h2>
                                    <Badge variant="secondary">{wholesaleInquiries.length}</Badge>
                                </div>

                                <div className="space-y-4">
                                    {wholesaleInquiries.map((inquiry: any) => (
                                        <div
                                            key={inquiry.id}
                                            className="border border-stone-200 rounded-lg p-4 hover:border-stone-300 transition-colors"
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <p className="font-medium text-stone-900">
                                                        Quote Request #{inquiry.id.slice(0, 8)}
                                                    </p>
                                                    <p className="text-sm text-stone-600">
                                                        {new Date(inquiry.createdAt).toLocaleDateString("en-IN", {
                                                            day: "numeric",
                                                            month: "long",
                                                            year: "numeric",
                                                        })}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant={
                                                        inquiry.status === "PENDING"
                                                            ? "secondary"
                                                            : inquiry.status === "QUOTED"
                                                                ? "default"
                                                                : inquiry.status === "ACCEPTED"
                                                                    ? "default"
                                                                    : "destructive"
                                                    }
                                                    className={
                                                        inquiry.status === "ACCEPTED" ? "bg-green-600" : ""
                                                    }
                                                >
                                                    {inquiry.status}
                                                </Badge>
                                            </div>

                                            {/* Product Items */}
                                            <div className="space-y-3 mb-3">
                                                <p className="text-sm font-medium text-stone-700">
                                                    Products ({(inquiry.items as any[]).length})
                                                </p>
                                                <div className="grid grid-cols-1 gap-3">
                                                    {(inquiry.items as any[]).map((item: any, index: number) => (
                                                        <div
                                                            key={index}
                                                            className="flex gap-3 p-3 bg-stone-50 rounded-lg"
                                                        >
                                                            {/* Product Image */}
                                                            {item.productImage && (
                                                                <div className="w-16 h-16 flex-shrink-0 bg-white rounded border border-stone-200 overflow-hidden">
                                                                    <NextImage
                                                                        src={item.productImage}
                                                                        alt={item.productName}
                                                                        width={64}
                                                                        height={64}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                </div>
                                                            )}

                                                            {/* Product Details */}
                                                            <div className="flex-1">
                                                                <p className="font-medium text-stone-900 mb-1">
                                                                    {item.productName}
                                                                </p>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {item.size && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {item.size}
                                                                        </Badge>
                                                                    )}
                                                                    {item.color && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {item.color}
                                                                        </Badge>
                                                                    )}
                                                                    <Badge variant="outline" className="text-xs">
                                                                        Qty: {item.quantity}
                                                                    </Badge>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Notes */}
                                            {inquiry.notes && (
                                                <div className="mt-3 p-3 bg-stone-50 rounded">
                                                    <p className="text-sm text-stone-500 mb-1">Your Notes</p>
                                                    <p className="text-sm text-stone-900">{inquiry.notes}</p>
                                                </div>
                                            )}

                                            {/* Admin Response */}
                                            {inquiry.adminNotes && (
                                                <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                                                    <p className="text-sm text-blue-700 mb-1 font-medium">Admin Response</p>
                                                    <p className="text-sm text-blue-900">{inquiry.adminNotes}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                                <Package className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-stone-900 mb-2">
                                    No Wholesale Inquiries
                                </h3>
                                <p className="text-stone-600">
                                    You haven't submitted any wholesale quote requests yet.
                                </p>
                            </div>
                        )}
                    </TabsContent>

                    {/* Custom Design Inquiries Tab */}
                    <TabsContent value="custom">
                        {customInquiries.length > 0 ? (
                            <div className="bg-white border border-stone-200 rounded-lg p-6">
                                <div className="flex items-center gap-2 mb-6">
                                    <Palette className="w-5 h-5 text-stone-600" />
                                    <h2 className="text-2xl font-serif text-stone-900">
                                        Custom Design Inquiries
                                    </h2>
                                    <Badge variant="secondary">{customInquiries.length}</Badge>
                                </div>

                                <div className="space-y-4">
                                    {customInquiries.map((inquiry: any) => (
                                        <div
                                            key={inquiry.id}
                                            className="border border-stone-200 rounded-lg p-4 hover:border-stone-300 transition-colors"
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <p className="font-medium text-stone-900">
                                                        Design Request #{inquiry.id.slice(0, 8)}
                                                    </p>
                                                    <p className="text-sm text-stone-600">
                                                        {new Date(inquiry.createdAt).toLocaleDateString("en-IN", {
                                                            day: "numeric",
                                                            month: "long",
                                                            year: "numeric",
                                                        })}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant={
                                                        inquiry.status === "PENDING"
                                                            ? "secondary"
                                                            : inquiry.status === "IN_PROGRESS"
                                                                ? "default"
                                                                : inquiry.status === "COMPLETED"
                                                                    ? "default"
                                                                    : "destructive"
                                                    }
                                                    className={
                                                        inquiry.status === "COMPLETED" ? "bg-green-600" : ""
                                                    }
                                                >
                                                    {inquiry.status.replace("_", " ")}
                                                </Badge>
                                            </div>

                                            {/* Design Details */}
                                            <div className="grid grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <p className="text-sm text-stone-500">Size</p>
                                                    <p className="text-stone-900">
                                                        {inquiry.width} × {inquiry.length} {inquiry.unit}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-stone-500">Timeline</p>
                                                    <p className="text-stone-900">{inquiry.timeline}</p>
                                                </div>
                                                {inquiry.colors && (
                                                    <div>
                                                        <p className="text-sm text-stone-500">Colors</p>
                                                        <p className="text-stone-900">{inquiry.colors}</p>
                                                    </div>
                                                )}
                                                {inquiry.patternVision && (
                                                    <div className="col-span-2">
                                                        <p className="text-sm text-stone-500">Pattern Vision</p>
                                                        <p className="text-stone-900">{inquiry.patternVision}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Inspiration Images */}
                                            {inquiry.inspirationImages && (inquiry.inspirationImages as any[]).length > 0 && (
                                                <div>
                                                    <p className="text-sm text-stone-500 mb-2">Inspiration Images</p>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {(inquiry.inspirationImages as any[]).map((img: string, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className="aspect-square bg-stone-100 rounded border border-stone-200 overflow-hidden hover:scale-105 transition-transform"
                                                            >
                                                                <NextImage
                                                                    src={img}
                                                                    alt={`Inspiration ${idx + 1}`}
                                                                    width={200}
                                                                    height={200}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                                <Palette className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-stone-900 mb-2">
                                    No Custom Design Inquiries
                                </h3>
                                <p className="text-stone-600">
                                    You haven't submitted any custom design requests yet.
                                </p>
                            </div>
                        )}
                    </TabsContent>

                    {/* Custom Size Requests Tab */}
                    <TabsContent value="size">
                        {customSizeRequests.length > 0 ? (
                            <div className="bg-white border border-stone-200 rounded-lg p-6">
                                <div className="flex items-center gap-2 mb-6">
                                    <Ruler className="w-5 h-5 text-stone-600" />
                                    <h2 className="text-2xl font-serif text-stone-900">
                                        Custom Size Requests
                                    </h2>
                                    <Badge variant="secondary">{customSizeRequests.length}</Badge>
                                </div>

                                <div className="space-y-4">
                                    {customSizeRequests.map((request: any) => (
                                        <div
                                            key={request.id}
                                            className="border border-stone-200 rounded-lg p-4 hover:border-stone-300 transition-colors"
                                        >
                                            <div className="flex gap-4">
                                                {/* Product Image */}
                                                {request.product?.images?.[0]?.url && (
                                                    <div className="w-20 h-20 flex-shrink-0 bg-stone-100 rounded border border-stone-200 overflow-hidden">
                                                        <NextImage
                                                            src={request.product.images[0].url}
                                                            alt={request.product.name}
                                                            width={80}
                                                            height={80}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                )}

                                                {/* Request Details */}
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <p className="font-medium text-stone-900">
                                                                {request.product?.name || "Product"}
                                                            </p>
                                                            <p className="text-sm text-stone-600">
                                                                {new Date(request.createdAt).toLocaleDateString("en-IN", {
                                                                    day: "numeric",
                                                                    month: "long",
                                                                    year: "numeric",
                                                                })}
                                                            </p>
                                                        </div>
                                                        <Badge
                                                            variant={
                                                                request.status === "PENDING"
                                                                    ? "secondary"
                                                                    : request.status === "COMPLETED"
                                                                        ? "default"
                                                                        : "default"
                                                            }
                                                            className={
                                                                request.status === "COMPLETED" ? "bg-green-600" : ""
                                                            }
                                                        >
                                                            {request.status}
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                                        <div>
                                                            <p className="text-stone-500">Requested Size</p>
                                                            <p className="text-stone-900 font-medium">
                                                                {request.width} × {request.length} {request.unit}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-stone-500">Contact</p>
                                                            <p className="text-stone-900">{request.phone || request.email}</p>
                                                        </div>
                                                        {request.message && (
                                                            <div className="col-span-2">
                                                                <p className="text-stone-500">Message</p>
                                                                <p className="text-stone-900">{request.message}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                                <Ruler className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-stone-900 mb-2">
                                    No Custom Size Requests
                                </h3>
                                <p className="text-stone-600">
                                    You haven't submitted any custom size requests yet.
                                </p>
                            </div>
                        )}
                    </TabsContent>
                </Tabs>

                {/* Empty State - All Tabs */}
                {totalInquiries === 0 && (
                    <div className="bg-white border border-stone-200 rounded-lg p-12 text-center">
                        <FileText className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-stone-900 mb-2">
                            No Inquiries Yet
                        </h3>
                        <p className="text-stone-600 mb-6">
                            You haven't submitted any inquiries. Start exploring our products!
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
