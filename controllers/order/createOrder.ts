
import prisma from "@/lib/prisma";
import { OrderCreationRequest } from "@/types/dto/orderCreationRequest";
import { Prisma } from "@/app/generated/prisma/client";

// ==========================================
// CUSTOM ORDER ERROR CLASS
// ==========================================

export class OrderError extends Error {

    constructor(
        message: string,
        public statusCode: number = 400
    ) {
        super(message);

        this.name = "OrderError";

        Object.setPrototypeOf(this, OrderError.prototype);
    }

}


// ==========================================
// CREATE ORDER FUNCTION
// ==========================================

export async function createOrder(
    orderInfo: OrderCreationRequest,
    userId?: string
) {

    // Retry transaction if PostgreSQL reports a serialization conflict.
    const MAX_RETRIES = 3;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {

        try {

            return await prisma.$transaction(async (tx) => {

                // ==========================================
                // STEP 1: USER VALIDATION
                // ==========================================

                // Validate registered users only.
                // Guest customers can place orders without an account.

                if (userId) {

                    const user = await tx.user.findUnique({
                        where: {
                            id: userId
                        },
                        select: {
                            id: true,
                            status: true
                        }
                    });

                    if (!user) {
                        throw new OrderError("User not found", 404);
                    }

                    if (user.status !== "ACTIVE") {
                        throw new OrderError(
                            "User account is not active",
                            403
                        );
                    }
                }


                // ==========================================
                // STEP 2: COMBINE DUPLICATE PRODUCTS
                // ==========================================

                // Combine multiple entries of the same product.

                const itemMap = new Map<string, number>();

                for (const item of orderInfo.orderItems) {

                    itemMap.set(
                        item.id,
                        (itemMap.get(item.id) ?? 0) + item.qty
                    );
                }

                const requestedItems = Array.from(
                    itemMap,
                    ([id, qty]) => ({ id, qty })
                );


                // ==========================================
                // STEP 3: RETRIEVE PRODUCTS FROM DATABASE
                // ==========================================

                // Never trust product prices or details
                // received from the frontend.

                const products = await tx.product.findMany({

                    where: {
                        id: {
                            in: requestedItems.map(item => item.id)
                        }
                    },

                    select: {
                        id: true,
                        name: true,
                        price: true,
                        compareAt: true,
                        stock: true,
                        status: true
                    }
                });

                const productMap = new Map(
                    products.map(product => [product.id, product])
                );


                // ==========================================
                // STEP 4: CHECK PRODUCT AVAILABILITY
                // ==========================================

                for (const item of requestedItems) {

                    const product = productMap.get(item.id);

                    if (!product) {
                        throw new OrderError(
                            "One or more products were not found",
                            404
                        );
                    }

                    if (product.status !== "ACTIVE") {
                        throw new OrderError(
                            `${product.name} is currently unavailable`,
                            400
                        );
                    }

                    if (product.stock < item.qty) {
                        throw new OrderError(
                            `Insufficient stock for ${product.name}`,
                            400
                        );
                    }
                }


                // ==========================================
                // STEP 5: CALCULATE ORDER TOTAL
                // ==========================================

                // Use database prices.
                // Compare-at price is stored separately.
                // Only regular prices contribute to the total.

                let total = new Prisma.Decimal(0);

                const orderItemsData = requestedItems.map(item => {

                    const product = productMap.get(item.id)!;

                    const itemPrice = new Prisma.Decimal(product.price);

                    const itemTotal = itemPrice.mul(item.qty);

                    total = total.add(itemTotal);

                    return {

                        name: product.name,

                        quantity: item.qty,

                        price: itemPrice,

                        compareAt: product.compareAt !== null
                            ? new Prisma.Decimal(product.compareAt)
                            : null,

                        product: {
                            connect: {
                                id: product.id
                            }
                        }
                    };
                });


                // ==========================================
                // STEP 6: UPDATE PRODUCT STOCK
                // ==========================================

                // Decrease stock only if sufficient stock
                // is still available in the database.

                for (const item of requestedItems) {

                    const result = await tx.product.updateMany({

                        where: {
                            id: item.id,
                            status: "ACTIVE",
                            stock: {
                                gte: item.qty
                            }
                        },

                        data: {
                            stock: {
                                decrement: item.qty
                            }
                        }
                    });

                    if (result.count === 0) {
                        throw new OrderError(
                            "Product stock has changed. Please try again.",
                            409
                        );
                    }
                }


                // ==========================================
                // STEP 7: CREATE ORDER
                // ==========================================

                const order = await tx.order.create({

                    data: {

                        // Customer information
                        customerName: orderInfo.name,
                        addressLine1: orderInfo.addressLine1,
                        addressLine2: orderInfo.addressLine2,
                        city: orderInfo.city,
                        phoneNumber: orderInfo.phoneNumber,
                        postalCode: orderInfo.postalCode,

                        // Additional information
                        notes: orderInfo.notes,

                        // Database-calculated total
                        totalAmount: total,

                        // Connect registered customer.
                        // Guest orders remain unconnected.

                        ...(userId && {
                            placedBy: {
                                connect: {
                                    id: userId
                                }
                            }
                        }),

                        // Create order items
                        orderItems: {
                            create: orderItemsData
                        }
                    },

                    include: {
                        orderItems: true
                    }
                });


                // ==========================================
                // STEP 8: RETURN CREATED ORDER
                // ==========================================

                return order;

            }, {

                // Ensure transaction consistency.

                isolationLevel: Prisma.TransactionIsolationLevel.Serializable,

                // Allow sufficient time for database operations.
                maxWait: 5000,
                timeout: 10000

            });

        } catch (error) {

            // Retry only Prisma serialization conflicts.
            // Other errors should be returned immediately.

            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2034" &&
                attempt < MAX_RETRIES
            ) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to create order. Please try again.");
}
