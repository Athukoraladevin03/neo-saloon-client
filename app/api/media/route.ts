import { MediaLocation } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { getUser } from "@/utils/authentication";
import { FileUploadError, getMediaType, isValidFile, supabase, uploadFileToSupabase } from "@/utils/filehandling";
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request : NextRequest) {

    try{
        
        const formData = await request.formData()

        const file = formData.get("file") as File

        const preferedStorageProvider = process.env.PREFERED_STORAGE_PROVIDER || "supabase"

        if(preferedStorageProvider == "supabase"){

            const media = await uploadFileToSupabase(file as File)

            return NextResponse.json(
                {
                    message : "File uploaded successfully",
                    media : media
                }
            )
        }else {
            //not yet implemented
            return NextResponse.json(
                {
                    message : "file upload failed"
                },
                {
                    status : 500
                }
            )
        }

    }catch(error){

        if (error instanceof FileUploadError) {
            return NextResponse.json(
                {
                    message: error.message
                },
                {
                    status : 400
                }
            )
        }

        if(error instanceof Error){
            return NextResponse.json(
                {
                    message : "Unexpected error occurred"
                },
                {
                    status : 400
                }
            )
        }
    }
}

export async function GET(request : NextRequest) {

    const mediaId = request.nextUrl.searchParams.get("id") || ""

    try {

        const media = await prisma.media.findUnique ({
            where : {
                id : mediaId
            }
        })

        if(!media){
            return NextResponse.json(
                {
                    message : "Media not found"
                },
                {
                    status : 404
                }
            )
        }    
        
        if(media?.location == MediaLocation.SUPABASE){

            const { data, error } = await supabase.storage.from("media").createSignedUrl(media.url, 3600)

            if(error){
                return NextResponse.json(
                    {
                        message : "Error generting signed URL"
                    },
                    {
                        status : 500
                    }
                )
            }

            return NextResponse.redirect(data.signedUrl)

        }else{
            //not yet implemented
            return NextResponse.json(
                {
                    message : "Media not found"
                },
                {
                    status : 404
                }
                    
            )

        }

    }catch (error){

    }
}

