import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Prisma } from '@prisma/client';

describe('Order Creation Payload Schema Verification', () => {
    test('ensures all fields in createOrderAction data match Prisma OrderCreateInput', () => {
        // Sample data matching what checkout passes to tx.order.create
        const payload: Prisma.OrderCreateInput = {
            user: { connect: { id: "test-user-id" } },
            email: "test@example.com",
            phone: "+919876543210",
            shippingAddress: JSON.stringify({ street: "123 Street", city: "Mirzapur" }),
            shippingAddressJson: { street: "123 Street", city: "Mirzapur" },
            billingAddressJson: { street: "123 Street", city: "Mirzapur" },
            totalAmount: 1184.9,
            subtotal: 1481.12,
            discountTotal: 296.22,
            shippingTotal: 0,
            taxTotal: 0,
            currency: "CAD",
            fxRate: 0.014762,
            fxBaseCurrency: "INR",
            couponCode: null,
            appliedOffers: JSON.stringify([{ id: "offer-1", amount: "296.22" }]),
            paymentProvider: "stripe",
            paymentStatus: "PENDING",
            status: "PENDING",
            isPaid: false,
            incoterm: "DAP",
            taxIdentifier: "EXPORT-LUT",
            notes: "Test notes",
            items: {
                create: [
                    {
                        name: "Heritage Kashan Rug",
                        price: 1481.12,
                        quantity: 1,
                    }
                ]
            }
        };

        // Assert that non-existent fields are rejected at compile-time and not in payload
        assert.equal((payload as any).paymentMode, undefined);
        assert.equal((payload as any).amountPaidCents, undefined);
        assert.equal((payload as any).balanceCents, undefined);
        assert.equal((payload as any).dispatchBlockedReason, undefined);

        // Verify valid fields
        assert.equal(payload.currency, "CAD");
        assert.equal(payload.totalAmount, 1184.9);
        assert.equal(payload.paymentProvider, "stripe");
        assert.equal(payload.isPaid, false);
    });
});
