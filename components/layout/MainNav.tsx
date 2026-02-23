"use strict";
"use client";

import * as React from "react";
import Link from "next/link";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

export default function MainNav() {
    return (
        <NavigationMenu>
            <NavigationMenuList>

                {/* 1. RUGS (Mega Menu) */}
                <NavigationMenuItem>
                    <NavigationMenuTrigger className="bg-transparent text-xs font-bold tracking-[0.15em] hover:bg-transparent focus:bg-transparent data-active:bg-transparent data-[state=open]:bg-transparent uppercase">
                        RUGS
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <div className="grid gap-3 p-6 w-100 md:w-125 lg:w-150 bg-white lg:grid-cols-[1fr_1fr]">
                            {/* Column 1 */}
                            <div className="row-span-3">
                                <h4 className="mb-3 text-sm font-medium leading-none">Shop by Style</h4>
                                <ul className="grid gap-2 text-sm text-muted-foreground">
                                    <li><Link href="/style/modern" className="hover:text-black">Modern</Link></li>
                                    <li><Link href="/style/traditional" className="hover:text-black">Traditional</Link></li>
                                    <li><Link href="/style/bohemian" className="hover:text-black">Bohemian</Link></li>
                                    <li><Link href="/style/minimalist" className="hover:text-black">Minimalist</Link></li>
                                </ul>
                            </div>
                            {/* Column 2 */}
                            <div>
                                <h4 className="mb-3 text-sm font-medium leading-none">Shop by Size</h4>
                                <ul className="grid gap-2 text-sm text-muted-foreground">
                                    <li><Link href="/size/5x8" className="hover:text-black">5x8</Link></li>
                                    <li><Link href="/size/8x10" className="hover:text-black">8x10</Link></li>
                                    <li><Link href="/size/9x12" className="hover:text-black">9x12</Link></li>
                                    <li><Link href="/size/runners" className="hover:text-black">Runners</Link></li>
                                </ul>
                            </div>
                        </div>
                    </NavigationMenuContent>
                </NavigationMenuItem>

                {/* 2. COLLECTIONS */}
                <NavigationMenuItem>
                    <Link href="/collections" legacyBehavior passHref>
                        <NavigationMenuLink className={cn(navigationMenuTriggerStyle(), "bg-transparent text-xs font-bold tracking-[0.15em] hover:bg-transparent focus:bg-transparent uppercase")}>
                            COLLECTIONS
                        </NavigationMenuLink>
                    </Link>
                </NavigationMenuItem>

                {/* 3. NEW ARRIVALS */}
                <NavigationMenuItem>
                    <Link href="/new-arrivals" legacyBehavior passHref>
                        <NavigationMenuLink className={cn(navigationMenuTriggerStyle(), "bg-transparent text-xs font-bold tracking-[0.15em] hover:bg-transparent focus:bg-transparent uppercase")}>
                            NEW ARRIVALS
                        </NavigationMenuLink>
                    </Link>
                </NavigationMenuItem>

                {/* 4. SALE */}
                <NavigationMenuItem>
                    <Link href="/sale" legacyBehavior passHref>
                        <NavigationMenuLink className={cn(navigationMenuTriggerStyle(), "bg-transparent text-xs font-bold tracking-[0.15em] hover:bg-transparent focus:bg-transparent uppercase text-red-600 hover:text-red-700")}>
                            SALE
                        </NavigationMenuLink>
                    </Link>
                </NavigationMenuItem>

            </NavigationMenuList>
        </NavigationMenu>
    );
}
