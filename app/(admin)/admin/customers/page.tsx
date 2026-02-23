import { format } from "date-fns";

import { db } from "@/lib/db";
import { CustomersClient, Customer, OrderSnapshot, AddressSnapshot } from "@/components/admin/CustomersClient";

const CustomersPage = async () => {
    // Fetch users with related data
    const users = await db.user.findMany({
        orderBy: {
            createdAt: 'desc',
        },
        include: {
            _count: {
                select: {
                    orders: true,
                },
            },
            addresses: true,
            orders: {
                take: 5,
                orderBy: {
                    createdAt: 'desc',
                },
                include: {
                    items: true,
                },
            },
            // We also need all orders to calculate lifetime value (total spent)
            // Ideally we would use aggregation, but since we can't easily iterate specifically for sum in the same query efficiently without raw query or separate call.
            // A more performant way for large scale:
            // const aggregations = await db.order.groupBy(...)
            // But for now, we will fetch full user object logic or do a separate aggregation if needed.
            // To keep it simple and within reasonable limits for this app size, let's just fetch fields we need.
        },
    });

    // Since we cannot easily get "sum of all orders totalAmount" in the include map without fetching all orders,
    // we will do a separate aggregation for each user or fetch all orders (expensive).
    // A better approach: Loop through users and for each, fetch the aggregation sum.
    // Or, assuming we don't have millions of users, we can just run a 'groupBy' on orders by userId.

    const orderAggregations = await db.order.groupBy({
        by: ['userId'],
        _sum: {
            totalAmount: true,
        },
    });

    // Create a map for quick lookup
    const spentMap = new Map<string, number>();
    orderAggregations.forEach(agg => {
        spentMap.set(agg.userId, Number(agg._sum.totalAmount) || 0);
    });

    const formattedCustomers: Customer[] = users.map((user) => {
        const totalSpent = spentMap.get(user.id) || 0;

        // Format Orders
        const formattedOrders: OrderSnapshot[] = user.orders.map(order => ({
            id: order.id,
            orderNumber: order.orderNumber,
            totalAmount: Number(order.totalAmount),
            status: order.status,
            createdAt: format(order.createdAt, "MMM do, yyyy"),
            itemsCount: order.items.length
        }));

        // Format Addresses
        const formattedAddresses: AddressSnapshot[] = user.addresses.map(addr => ({
            id: addr.id,
            type: addr.type,
            street: addr.street,
            city: addr.city,
            state: addr.state,
            zipCode: addr.zipCode,
            country: addr.country,
            isDefault: addr.isDefault
        }));

        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            image: user.image,
            role: user.role,
            createdAt: format(user.createdAt, "MMM do, yyyy"),
            totalOrders: user._count.orders,
            totalSpent: totalSpent,
            formattedTotalSpent: new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(totalSpent),
            lastOrderDate: user.orders.length > 0 ? format(user.orders[0].createdAt, "MMM do, yyyy") : null,
            orders: formattedOrders,
            addresses: formattedAddresses
        };
    });

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <CustomersClient data={formattedCustomers} />
            </div>
        </div>
    );
};

export default CustomersPage;
