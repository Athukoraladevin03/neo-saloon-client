
import prisma from "@/lib/prisma";
import { ServiceCreationRequest } from "@/types/dto/serviceCreation";

export async function createService(body: ServiceCreationRequest) {

    // ==========================================
    // STEP 1: CREATE SERVICE
    // ==========================================

    const service = await prisma.service.create({

        data: {

            // Service information
            name: body.name,
            description: body.description,
            price: body.price,
            estimatedTimeInMinutes: body.estimatedTimeInMinutes,

            // Service categories
            categories: body.categories,

            // Optional information
            ...(body.status && {
                status: body.status
            }),

            priorConsultationRequired:
                body.priorConsultationRequired ?? false,

            // ==========================================
            // STEP 2: CREATE SERVICE VARIANTS
            // ==========================================

            ...(body.variants && {
                variants: {
                    create: body.variants.map(variant => ({
                        name: variant.name,
                        price: variant.price,
                        priorConsultationRequired:
                            variant.priorConsultationRequired ?? false
                    }))
                }
            }),

            // ==========================================
            // STEP 3: CREATE SERVICE MEDIA
            // ==========================================

            ...(body.media && {
                media: {
                    create: body.media.map(media => ({
                        url: media.url,
                        type: media.type
                    }))
                }
            })

        },

        // Return service with its variants and media
        include: {
            variants: true,
            media: true
        }

    });

    // ==========================================
    // STEP 4: RETURN CREATED SERVICE
    // ==========================================

    return service;

}
