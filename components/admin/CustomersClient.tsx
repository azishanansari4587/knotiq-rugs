"use client";

import { useState } from "react";
import {
    Eye,
    Search,
    MapPin,
    ShoppingBag,
    Calendar,
    ShieldCheck,
    User as UserIcon,
    X,
    CreditCard,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Types matching the data fetched from the server
export interface OrderSnapshot {
    id: string;
    orderNumber: number;
    totalAmount: number;
    status: string;
    createdAt: string;
    itemsCount: number;
}

export interface AddressSnapshot {
    id: string;
    type: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
}

export interface Customer {
    id: string;
    firstName: string;
    lastName: string | null;
    email: string;
    image: string | null;
    role: "ADMIN" | "CUSTOMER";
    createdAt: string; // Formatted date
    totalOrders: number;
    totalSpent: number; // Raw number for calculation
    formattedTotalSpent: string;
    lastOrderDate: string | null;
    orders: OrderSnapshot[];
    addresses: AddressSnapshot[];
}

interface CustomersClientProps {
    data: Customer[];
}

export const CustomersClient: React.FC<CustomersClientProps> = ({ data }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Filter customers based on search query
    const filteredCustomers = data.filter((customer) => {
        const fullName = `${customer.firstName} ${customer.lastName || ""}`.toLowerCase();
        const email = customer.email.toLowerCase();
        const query = searchQuery.toLowerCase();
        return fullName.includes(query) || email.includes(query);
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredCustomers.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + pageSize);

    // Reset to page 1 on search change
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    // Calculate initials for avatar fallback
    const getInitials = (firstName: string, lastName: string | null) => {
        return `${firstName[0]}${lastName ? lastName[0] : ""}`.toUpperCase();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-medium text-stone-900">Customers</h2>
                    <p className="text-stone-500 mt-1">Manage and view detailed customer profiles.</p>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                        placeholder="Search customers..."
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-10 bg-white border-stone-200 focus:border-stone-400 focus:ring-stone-400"
                    />
                </div>
            </div>

            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium">Customer</TableHead>
                            <TableHead className="text-stone-500 font-medium">Role</TableHead>
                            <TableHead className="text-stone-500 font-medium text-center">Orders</TableHead>
                            <TableHead className="text-stone-500 font-medium">Total Spent</TableHead>
                            <TableHead className="text-stone-500 font-medium">Joined</TableHead>
                            <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedCustomers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-stone-500">
                                    No results found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedCustomers.map((customer) => (
                                <TableRow key={customer.id} className="hover:bg-stone-50/50 transition-colors">
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9 border border-stone-100">
                                                <AvatarImage src={customer.image || ""} alt={customer.firstName} />
                                                <AvatarFallback className="bg-stone-100 text-stone-600 font-medium text-xs">
                                                    {getInitials(customer.firstName, customer.lastName)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="font-medium text-stone-900">
                                                    {customer.firstName} {customer.lastName}
                                                </span>
                                                <span className="text-xs text-stone-500">{customer.email}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="secondary"
                                            className={`
                        text-xs font-normal tracking-wide px-2 py-0.5
                        ${customer.role === "ADMIN"
                                                    ? "bg-stone-900 text-stone-50 hover:bg-stone-800"
                                                    : "bg-stone-100 text-stone-600 hover:bg-stone-200 border-stone-200"}
                      `}
                                        >
                                            {customer.role.toLowerCase()}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-center font-medium text-stone-700">
                                        {customer.totalOrders}
                                    </TableCell>
                                    <TableCell className="font-medium text-stone-900">
                                        {customer.formattedTotalSpent}
                                    </TableCell>
                                    <TableCell className="text-stone-500 text-sm">
                                        {customer.createdAt}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setSelectedCustomer(customer)}
                                            className="h-8 w-8 text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                        >
                                            <Eye className="h-4 w-4" />
                                            <span className="sr-only">View Details</span>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                <div className="text-sm text-stone-500">
                    Showing {filteredCustomers.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, filteredCustomers.length)} of{" "}
                    {filteredCustomers.length} customers
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mt-4 sm:mt-0">
                    <div className="flex flex-wrap justify-center items-center gap-2">
                        <span className="text-sm text-stone-500 whitespace-nowrap">Rows per page</span>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(value) => {
                                setPageSize(Number(value));
                                setCurrentPage(1);
                            }}
                        >
                            <SelectTrigger className="w-[70px] h-8 text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-wrap justify-center items-center gap-2 mt-2 sm:mt-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Previous</span>
                        </Button>
                        <div className="text-sm text-stone-600 font-medium min-w-[80px] text-center">
                            Page {currentPage} of {totalPages || 1}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage >= totalPages}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedCustomer && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedCustomer(null)}
                            className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-stone-50 rounded-lg shadow-xl border border-stone-200"
                        >
                            {/* Modal Close Button */}
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="absolute right-4 top-4 p-2 rounded-full hover:bg-stone-200 text-stone-400 hover:text-stone-900 transition-colors z-10"
                            >
                                <X className="h-5 w-5" />
                            </button>

                            {/* Modal Header */}
                            <div className="bg-white px-6 py-8 border-b border-stone-100">
                                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                                    <Avatar className="h-20 w-20 md:h-24 md:w-24 border-2 border-white shadow-md">
                                        <AvatarImage src={selectedCustomer.image || ""} />
                                        <AvatarFallback className="bg-stone-100 text-stone-500 text-2xl font-serif">
                                            {getInitials(selectedCustomer.firstName, selectedCustomer.lastName)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="text-center md:text-left flex-1 space-y-1">
                                        <div className="flex items-center justify-center md:justify-start gap-3">
                                            <h3 className="text-2xl font-serif text-stone-900">
                                                {selectedCustomer.firstName} {selectedCustomer.lastName}
                                            </h3>
                                            {selectedCustomer.role === 'ADMIN' && (
                                                <ShieldCheck className="h-5 w-5 text-stone-900" />
                                            )}
                                        </div>
                                        <p className="text-stone-500">{selectedCustomer.email}</p>
                                        <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-stone-400 pt-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span>Member since {selectedCustomer.createdAt}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 md:p-8 space-y-8">

                                {/* Stats Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Card className="bg-white border-none shadow-sm">
                                        <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                                            <div className="p-3 rounded-full bg-stone-50 text-stone-900 mb-1">
                                                <ShoppingBag className="h-5 w-5" />
                                            </div>
                                            <span className="text-sm font-medium text-stone-500 uppercase tracking-wide">Total Orders</span>
                                            <span className="text-2xl font-serif text-stone-900">{selectedCustomer.totalOrders}</span>
                                        </CardContent>
                                    </Card>

                                    <Card className="bg-white border-none shadow-sm">
                                        <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                                            <div className="p-3 rounded-full bg-stone-50 text-emerald-700 mb-1">
                                                <CreditCard className="h-5 w-5" />
                                            </div>
                                            <span className="text-sm font-medium text-stone-500 uppercase tracking-wide">Total Spent</span>
                                            <span className="text-2xl font-serif text-emerald-800">{selectedCustomer.formattedTotalSpent}</span>
                                        </CardContent>
                                    </Card>

                                    <Card className="bg-white border-none shadow-sm">
                                        <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                                            <div className="p-3 rounded-full bg-stone-50 text-stone-900 mb-1">
                                                <Calendar className="h-5 w-5" />
                                            </div>
                                            <span className="text-sm font-medium text-stone-500 uppercase tracking-wide">Last Order</span>
                                            <span className="text-xl font-serif text-stone-900">
                                                {selectedCustomer.lastOrderDate || "N/A"}
                                            </span>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Addresses */}
                                <div>
                                    <h4 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <MapPin className="h-4 w-4" /> Saved Addresses
                                    </h4>
                                    {selectedCustomer.addresses.length === 0 ? (
                                        <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-lg text-stone-400 text-sm">
                                            No addresses saved yet.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {selectedCustomer.addresses.map((addr) => (
                                                <div key={addr.id} className="bg-white p-4 rounded-lg border border-stone-100 shadow-sm relative overflow-hidden group">
                                                    {addr.isDefault && (
                                                        <div className="absolute top-0 right-0 bg-stone-900 text-stone-50 text-[10px] uppercase font-bold px-2 py-1 rounded-bl-md">
                                                            Default
                                                        </div>
                                                    )}
                                                    <div className="flex items-start gap-3">
                                                        <div className="bg-stone-50 p-2 rounded-md">
                                                            <MapPin className="h-4 w-4 text-stone-700" />
                                                        </div>
                                                        <div className="text-sm text-stone-600 leading-relaxed">
                                                            <p className="font-semibold text-stone-900 mb-1 uppercase text-xs tracking-wide">{addr.type}</p>
                                                            <p>{addr.street}</p>
                                                            <p>{addr.city}, {addr.state} {addr.zipCode}</p>
                                                            <p>{addr.country}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Recent Order History */}
                                <div>
                                    <h4 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <ShoppingBag className="h-4 w-4" /> Recent History
                                    </h4>
                                    {selectedCustomer.orders.length === 0 ? (
                                        <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-lg text-stone-400 text-sm">
                                            No orders placed yet.
                                        </div>
                                    ) : (
                                        <div className="bg-white rounded-lg border border-stone-100 shadow-sm overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-stone-50/50 hover:bg-stone-50/50">
                                                        <TableHead className="text-xs font-semibold text-stone-900 h-10">ORDER ID</TableHead>
                                                        <TableHead className="text-xs font-semibold text-stone-900 h-10">DATE</TableHead>
                                                        <TableHead className="text-xs font-semibold text-stone-900 h-10">STATUS</TableHead>
                                                        <TableHead className="text-xs font-semibold text-stone-900 h-10 text-right">TOTAL</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {selectedCustomer.orders.map((order) => (
                                                        <TableRow key={order.id} className="hover:bg-stone-50/50">
                                                            <TableCell className="font-medium text-stone-900">
                                                                #{order.orderNumber}
                                                            </TableCell>
                                                            <TableCell className="text-stone-500 text-xs">
                                                                {order.createdAt}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge variant="outline" className="text-[10px] font-normal border-stone-300 text-stone-600">
                                                                    {order.status}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right font-medium text-stone-900">
                                                                {new Intl.NumberFormat("en-US", {
                                                                    style: "currency",
                                                                    currency: "USD",
                                                                }).format(order.totalAmount)}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </div>

                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
