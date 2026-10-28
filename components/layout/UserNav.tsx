/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import { Link } from "@/lib/i18n/navigation";
import { usePathname, useRouter } from "next/navigation"; // 👈 Added usePathname
import { ShoppingCart, Heart, User, LogOut, Settings, ChartArea, FileText, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { getUserProfile, logoutUser } from "@/actions/user";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart-store";

interface UserNavProps {
    onSignInClick?: () => void;
    textColor?: string;
    borderColor?: string;
    buttonHoverBg?: string;
}

export default function UserNav({
    onSignInClick,
    textColor = "text-stone-900",
    borderColor = "border-stone-900",
    buttonHoverBg = "hover:bg-stone-900 hover:text-white",
}: UserNavProps) {
    const router = useRouter();
    const pathname = usePathname(); // 👈 Isse pata chalega hum kis page par hain

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [tradeStatus, setTradeStatus] = useState<string | null>(null);
    const [userName, setUserName] = useState<string>("");

    // Use Cart Store instead of local state
    const cartCount = useCartStore((state) => state.cartCount);
    const syncCartCount = useCartStore((state) => state.syncCartCount);

    const [isLoading, setIsLoading] = useState(true);

    // Helper function to check if a link is active
    const isActive = (path: string) => pathname === path;

    // Common style for the active square box
    const activeBoxStyle = "border-2 border-stone-900 rounded-none bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]";

    useEffect(() => {
        checkAuthStatus();
        if (isAuthenticated) {
            syncCartCount();
        }
    }, [isAuthenticated, syncCartCount]);

    const checkAuthStatus = async () => {
        try {
            const result = await getUserProfile();
            if (result.success && result.data) {
                setIsAuthenticated(true);
                setUserRole(result.data.role);
                setTradeStatus((result.data as { tradeStatus?: string | null }).tradeStatus || null);
                setUserName(`${result.data.firstName} ${result.data.lastName}`);
            } else {
                setIsAuthenticated(false);
            }
        } catch (error) {
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        const result = await logoutUser();
        if (result.success) {
            toast.success("Logged out successfully");
            setIsAuthenticated(false);
            setUserRole(null);
            setTradeStatus(null);
            setUserName("");
            router.push("/");
            router.refresh();
        } else {
            toast.error(result.error || "Failed to logout");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center space-x-4">
                <div className="w-20 h-8 bg-stone-200 animate-pulse rounded" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="hidden sm:flex items-center space-x-4">
                <Link
                    href="/login"
                    className={`flex items-center border ${borderColor} ${textColor} px-4 py-1.5 text-xs tracking-wide ${buttonHoverBg} transition-all font-light`}
                >
                    <User className="w-4 h-4 mr-1.5" />
                    Sign In
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="flex items-center space-x-3">
                {/* --- QUOTE LIST (CART) ICON --- */}
                <Link href="/cart">
                    <Button
                        variant="ghost"
                        size="icon"
                        title="Quote List (Inquire Items)"
                        aria-label="Quote List (Inquire Items)"
                        className={`relative ${textColor} transition-all duration-200 
                        ${isActive('/cart') ? activeBoxStyle : "hover:bg-stone-100"}`}
                    >
                        <ShoppingCart className="w-5 h-5" />
                        {cartCount > 0 && (
                            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-stone-900">
                                {cartCount > 9 ? "9+" : cartCount}
                            </Badge>
                        )}
                    </Button>
                </Link>

                {/* --- WISHLIST ICON --- */}
                <Link href="/wishlist">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={`transition-all duration-200 ${textColor} 
                        ${isActive('/wishlist') ? activeBoxStyle : "hover:bg-stone-100"}`}
                    >
                        <Heart className="w-5 h-5" />
                    </Button>
                </Link>

                {/* --- PROFILE DROPDOWN --- */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={`transition-all duration-200 ${textColor} 
                            ${(isActive('/profile') || pathname.startsWith('/admin') || pathname.startsWith('/trade/portal')) ? activeBoxStyle : "hover:bg-stone-100"}`}
                        >
                            <User className="w-5 h-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60 rounded-none border-2 border-stone-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <DropdownMenuLabel>
                            <div className="flex flex-col space-y-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-bold truncate">{userName}</p>
                                    {tradeStatus === "APPROVED" && (
                                        <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded">
                                            Partner
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] text-stone-500 uppercase tracking-widest">{userRole}</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-stone-200" />

                        {tradeStatus === "APPROVED" ? (
                            <>
                                <DropdownMenuItem
                                    onClick={() => router.push("/trade/portal/dashboard")}
                                    className="bg-amber-950 text-amber-50 focus:bg-amber-900 focus:text-white cursor-pointer rounded-none font-medium mb-1"
                                >
                                    <Briefcase className="mr-2 h-4 w-4 text-amber-400" />
                                    <span>B2B Trade Portal</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-stone-200" />
                            </>
                        ) : tradeStatus === "PENDING" ? (
                            <>
                                <DropdownMenuItem
                                    onClick={() => router.push("/trade/portal/pending")}
                                    className="bg-stone-100 text-stone-800 focus:bg-stone-200 cursor-pointer rounded-none mb-1 text-xs"
                                >
                                    <Briefcase className="mr-2 h-4 w-4 text-stone-600" />
                                    <span>Trade App (In Review)</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-stone-200" />
                            </>
                        ) : (
                            <>
                                <DropdownMenuItem
                                    onClick={() => router.push("/trade")}
                                    className="cursor-pointer text-stone-700 hover:text-stone-900"
                                >
                                    <Briefcase className="mr-2 h-4 w-4 text-amber-800" />
                                    <span>Trade Program (B2B)</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-stone-200" />
                            </>
                        )}

                        <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Profile Settings</span>
                        </DropdownMenuItem>

                        <DropdownMenuItem onClick={() => router.push("/inquiries")} className="cursor-pointer">
                            <FileText className="mr-2 h-4 w-4" />
                            <span>My Inquiries</span>
                        </DropdownMenuItem>

                        {userRole === "ADMIN" && (
                            <>
                                <DropdownMenuSeparator className="bg-stone-200" />
                                <DropdownMenuItem
                                    onClick={() => router.push("/admin/dashboard")}
                                    className="bg-stone-900 text-white focus:bg-stone-800 focus:text-white cursor-pointer rounded-none"
                                >
                                    <ChartArea className="mr-2 h-4 w-4" />
                                    <span className="font-semibold text-xs uppercase tracking-tighter">Admin Dashboard</span>
                                </DropdownMenuItem>
                            </>
                        )}

                        <DropdownMenuSeparator className="bg-stone-200" />
                        <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-700 cursor-pointer">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Logout</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </>
    );
}