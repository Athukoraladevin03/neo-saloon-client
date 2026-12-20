
import { PaymentMethod } from "@/app/generated/prisma/enums";
import z from "zod";

const PaymentMethodEnum = z.enum(PaymentMethod);

const OrderItemSchema = z.object({
    id: z.string().min(1, "Product ID is required"),

    qty: z.number({
        error: "Quantity must be a number"
    })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
});

const OrderCreationRequestSchema = z.object({

    name: z.string()
        .min(1, "Customer name is required")
        .max(100, "Customer name cannot exceed 100 characters"),

    addressLine1: z.string()
        .min(1, "Address line 1 is required")
        .max(200, "Address line 1 cannot exceed 200 characters"),

    addressLine2: z.string()
        .max(200, "Address line 2 cannot exceed 200 characters")
        .optional(),

    city: z.string()
        .min(1, "City is required")
        .max(100, "City cannot exceed 100 characters"),

    phoneNumber: z.string()
        .regex(
            /^0\d{9}$/,
            "Please provide a valid Sri Lankan phone number"
        ),

    postalCode: z.string()
        .min(1, "Postal code is required")
        .max(10, "Postal code cannot exceed 10 characters"),

    notes: z.string()
        .max(500, "Notes cannot exceed 500 characters")
        .optional(),

    paymentMethod: PaymentMethodEnum,

    orderItems: z.array(OrderItemSchema)
        .min(1, "At least one order item is required")

});

export default OrderCreationRequestSchema;

export type OrderCreationRequest = z.infer<
    typeof OrderCreationRequestSchema
>;
