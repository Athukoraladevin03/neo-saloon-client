
import OrderCreationRequestSchema from "@/types/dto/orderCreationRequest";
import { getUser } from "@/utils/authentication";
import { getFirstError } from "@/utils/getFirstZodError";
import {
    createOrder,
    OrderError
} from "@/controllers/order/createOrder";
import { NextRequest, NextResponse } from "next/server";


export async function POST(request: NextRequest) {

    try {

        // ==========================================
        // STEP 1: GET AUTHENTICATED USER
        // ==========================================

        // If the customer is logged in, get their user details.
        // If the customer is a guest, user should be null.

        const user = await getUser(request);


        // ==========================================
        // STEP 2: GET REQUEST BODY
        // ==========================================

        const body = await request.json();


        // ==========================================
        // STEP 3: VALIDATE REQUEST BODY
        // ==========================================

        const validationResult =
            await OrderCreationRequestSchema.safeParse(body);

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


        // ==========================================
        // STEP 4: CREATE ORDER
        // ==========================================

        // Pass validated checkout information.
        // Pass authenticated user ID if available.
        // Never accept userId from the frontend.

        const order = await createOrder(
            validationResult.data,
            user?.id
        );


        // ==========================================
        // STEP 5: RETURN SUCCESS RESPONSE
        // ==========================================

        return NextResponse.json(
            {
                message: "Order created successfully",
                order: order
            },
            {
                status: 201
            }
        );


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
