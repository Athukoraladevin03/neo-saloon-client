
import prisma from "@/lib/prisma";
import { ServiceUpdateRequest } from "@/types/dto/serviceUpdateRequest";

export async function editService(
    body: ServiceUpdateRequest,
    serviceId: string
) {

    return await prisma.$transaction(async (tx) => {

        // STEP 1: CHECK WHETHER THE SERVICE EXISTS

        const existingService = await tx.service.findUnique({
            where: {
                id: serviceId
            }
        });

        if (!existingService) {
            throw new Error("Service not found");
        }


        // STEP 2: UPDATE THE MAIN SERVICE DETAILS

        await tx.service.update({
            where: {
                id: serviceId
            },
            data: {
                ...(body.name !== undefined && {
                    name: body.name
                }),

                ...(body.description !== undefined && {
                    description: body.description
                }),

                ...(body.price !== undefined && {
                    price: body.price
                }),

                ...(body.estimatedTimeInMinutes !== undefined && {
                    estimatedTimeInMinutes: body.estimatedTimeInMinutes
                }),

                ...(body.categories !== undefined && {
                    categories: body.categories
                }),

                ...(body.status !== undefined && {
                    status: body.status
                }),

                ...(body.priorConsultationRequired !== undefined && {
                    priorConsultationRequired:
                        body.priorConsultationRequired
                })
            }
        });


        // STEP 3: REPLACE EXISTING VARIANTS IF PROVIDED

        if (body.variants !== undefined) {

            // Delete existing variants
            await tx.variant.deleteMany({
                where: {
                    serviceId: serviceId
                }
            });

            // Create the new variants
            if (body.variants.length > 0) {

                await tx.variant.createMany({
                    data: body.variants.map(variant => ({
                        name: variant.name,
                        price: variant.price,
                        priorConsultationRequired:
                            variant.priorConsultationRequired ?? false,
                        serviceId: serviceId
                    }))
                });

            }
        }


        // STEP 4: REPLACE EXISTING MEDIA IF PROVIDED

        if (body.media !== undefined) {

            // Delete existing service media
            await tx.media.deleteMany({
                where: {
                    serviceId: serviceId
                }
            });

            // Create new media records
            if (body.media.length > 0) {

                await tx.media.createMany({
                    data: body.media.map(media => ({
                        url: media.url,
                        type: media.type,
                        serviceId: serviceId
                    }))
                });

            }
        }


        // STEP 5: RETURN THE UPDATED SERVICE

        const updatedService = await tx.service.findUnique({
            where: {
                id: serviceId
            },
            include: {
                variants: true,
                media: true
            }
        });

        return updatedService;

    });

}
