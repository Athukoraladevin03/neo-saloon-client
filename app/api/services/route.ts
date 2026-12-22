import { getUser, isPrivilaged } from "@/utils/authentication";
import { getFirstError } from "@/utils/getFirstZodError";
import {createOrder,OrderError } from "@/controllers/order/createOrder";
import { NextRequest, NextResponse } from "next/server";
import ServiceCreationRequestSchema from "@/types/dto/serviceCreation";
import { createService } from "@/controllers/services/createService";
import getPaginationInfo from "@/utils/pageInfoRetrieval";
import { retrieveServices } from "@/controllers/services/retrieveServices";
import ServiceUpdateRequestSchema from "@/types/dto/serviceUpdateRequest";
import { editService } from "@/controllers/services/editService";
import { deleteService } from "@/controllers/services/deleteServices";



export async function GET(request : NextRequest) {

    const params = getPaginationInfo(request)

    const hasPrivilage = await isPrivilaged(request, "service:read")

    try {

        const data = await retrieveServices(params, hasPrivilage)

        return NextResponse.json(
            {
                message : "Services fetched successfully",
                services : data.services,
                pagination : data.pagination
            }
        )

    }catch(error){
        if(error instanceof Error){
            return NextResponse.json(
                {
                    message : error.message
                },
                {
                    status : 400
                }
            )
        }
    }

}

export async function POST(request: NextRequest) {

    try {

        if(!(await isPrivilaged(request, "service:create"))){
            return NextResponse.json(
                {
                    message : "Forbidden"
                },
                {
                    status :403
                }
            )
        }


        // ==========================================
        // STEP 2: GET REQUEST BODY
        // ==========================================

        const body = await request.json();


        // ==========================================
        // STEP 3: VALIDATE REQUEST BODY
        // ==========================================

        const validationResult =
            await ServiceCreationRequestSchema.safeParse(body);

        if (!validationResult.success) {

            const message = getFirstError(validationResult.error);

            return NextResponse.json(
                {
                    message: message
                },
                {
                    status: 400
                }
            );
        }

        await createService(validationResult.data)

        return NextResponse.json(
            {
                message : "Service created succesfully"
            },
            {
                status : 201
            }
        )


    

       



    } catch (error) {

        // ==========================================
        // STEP 6: HANDLE CUSTOM ORDER ERRORS
        // ==========================================

        if (error instanceof OrderError) {

            return NextResponse.json(
                {
                    message: error.message
                },
                {
                    status: error.statusCode
                }
            );

        }


        // ==========================================
        // STEP 7: HANDLE UNEXPECTED ERRORS
        // ==========================================

        console.error("Order creation error:", error);

        return NextResponse.json(
            {
                message: "Unable to create order. Please try again."
            },
            {
                status: 500
            }
        );

    }

}


export async function PUT(request: NextRequest) {

    try{
        if(!await isPrivilaged(request , "service:update")) {
            return NextResponse.json(
                {
                    message : "Forbidden"
                },
                {
                    status : 403
                }
            )
        }

        const serviceId = request.nextUrl.searchParams.get("serviceId")||""

        const body = await request.json()

        const validationResult = ServiceUpdateRequestSchema.safeParse(body)
        
        if(!validationResult.success){
            const message = getFirstError(validationResult.error)
            return NextResponse.json(
                {
                    message : message
                },
                {
                    status : 400
                }
            )
        }

        await editService(validationResult.data , serviceId)

        return NextResponse.json(
            {
                message : "Service updated successfully"
            }
        )
    }catch(error){

        if(error instanceof Error){
            return NextResponse.json(
                {
                    message : error.message
                },
                {
                    status : 400
                }
            )
        }
    }

}

export async function DELETE(request: NextRequest) {

    try{

        if(!await isPrivilaged(request , "service:delete")){
            return NextResponse.json(
                {
                    message : "Forbidden"
                },
                {
                    status : 403
                }

            )
        }

        const serviceId = request.nextUrl.searchParams.get("serviceId")||""

        await deleteService(serviceId)

        return NextResponse.json(
            {
                message : "Service deleted successfully"
            }
        )

    }catch(error){

        if(error instanceof Error) {
            return NextResponse.json(
                {
                    message : error.message
                },
                {
                    status : 400
                }
            )
        }

    }
}