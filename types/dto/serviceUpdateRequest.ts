
import {
    ServiceCategory,
    ServiceStatus,
    MediaType
} from "@/app/generated/prisma/enums";

import z from "zod";

// Prisma enum validations
const ServiceCategoryEnum = z.enum(ServiceCategory);
const ServiceStatusEnum = z.enum(ServiceStatus);
const MediaTypeEnum = z.enum(MediaType);

// Variant validation schema
const VariantSchema = z.object({
    name: z.string()
        .min(1, "Variant name is required")
        .max(100, "Variant name cannot exceed 100 characters"),

    price: z.number({
        error: "Variant price must be a number"
    })
        .positive("Variant price must be greater than 0"),

    priorConsultationRequired: z.boolean().optional()
});

// Media validation schema
const MediaSchema = z.object({
    url: z.string()
        .url("Please provide a valid media URL"),

    type: MediaTypeEnum
});

// Service update request schema
const ServiceUpdateRequestSchema = z.object({

    name: z.string()
        .min(1, "Service name is required")
        .max(100, "Service name cannot exceed 100 characters")
        .optional(),

    description: z.string()
        .min(1, "Service description is required")
        .max(1000, "Service description cannot exceed 1000 characters")
        .optional(),

    price: z.number({
        error: "Service price must be a number"
    })
        .positive("Service price must be greater than 0")
        .optional(),

    estimatedTimeInMinutes: z.number({
        error: "Estimated time must be a number"
    })
        .int("Estimated time must be a whole number")
        .min(1, "Estimated time must be at least 1 minute")
        .optional(),

    categories: z.array(ServiceCategoryEnum)
        .min(1, "At least one service category is required")
        .optional(),

    status: ServiceStatusEnum.optional(),

    priorConsultationRequired: z.boolean().optional(),

    variants: z.array(VariantSchema).optional(),

    media: z.array(MediaSchema).optional()

});

export default ServiceUpdateRequestSchema;

export type ServiceUpdateRequest =
    z.infer<typeof ServiceUpdateRequestSchema>;

export type ServiceVarientUpdateRequest = z.infer<
typeof VariantSchema>
