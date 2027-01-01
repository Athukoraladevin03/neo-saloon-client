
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

            
            

            

        },


    });

    if (body.mediaIds && body.mediaIds.length > 0) {
        
        for(let i = 0; i < body.mediaIds.length; i ++) {           
            await prisma.serviceMediaRecord.create({
                data: {
                    serviceId : service.id,
                    mediaId : body.mediaIds[i],
                    index : i
                }
            })
        }    
    }

    //check if variants are provided
    if (body.variants && body.variants.length > 0) {

        for (let variant of body.variants) {
            
            const createdVariant = await prisma.variant.create({
                data: {
                    name: variant.name,
                    price: variant.price,
                    priorConsultationRequired: variant.priorConsultationRequired ,
                    serviceId: service.id
                }

            });

            if (variant.mediaIds && variant.mediaIds.length > 0) {
                
                for (let i = 0; i < variant.mediaIds.length; i++) {
                    await prisma.variantMediaRecord.create({
                        data: {
                            variantId: createdVariant.id,
                            mediaId: variant.mediaIds[i],
                            index: i
                        }
                    });
                }
            }     
                
        }
    }
 

    const createdService = await prisma.service.findUnique({
        where: {
            id: service.id
        },
        include: {
            variants: {
                include: {
                    media: {
                        orderBy: {
                            index: 'asc'
                        },
                        include: {
                            media: true
                        }
                    }
                }    
            },
            media: {
                orderBy: {
                    index: 'asc'
                },
                include: {
                    media: true
                }
            }
        }
    })

    return createdService;

}
