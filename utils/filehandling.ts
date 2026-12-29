import { MediaLocation, MediaType } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

export function isValidFile(file: FormDataEntryValue | null): boolean {

    // Check if file is null or not a File instance
    if (!file || !(file instanceof File)) {
        return false;
    }

    //check file size is less than 50MB
    if (file.size > 50 * 1024 * 1024){
        return false
    }

    // Allowed file types
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "application/pdf"
    ];

    // Check file type
    if (!allowedTypes.includes(file.type)) {
        return false;
    }

    return true;
}

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SECRET_KEY || "",

    {
         auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }

)

export function getMediaType(file: File) : MediaType{
    if (file.type.startsWith("image/")) {
        return MediaType.IMAGE;
    } else if (file.type === "application/pdf"){
        return MediaType.PDF;
    } else if (file.type.startsWith("video/")) {
        return MediaType.VIDEO
    } else {
        throw new Error("Unknown media type")
    }
}
        
export async function uploadFileToSupabase(file : File) {
    if(!isValidFile(file)) {
            throw new FileUploadError("Invalid file type or size.")
        }

   
       
        // Supabase rejects some characters in file names, so keep only safe ones
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
        const uniqueFileName = randomUUID() + "-" + safeName

        // upload() does not throw when it fails, it returns an error.
        // Retry a few times, and never create a media record without a stored file.
        const maxAttempts = 3

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {

            const { error } = await supabase.storage.from("media").upload(uniqueFileName, file, {
                contentType : file.type,
                upsert : true // the name is unique, so this only affects our own retries
            })

            if (!error) break

            console.error(`Supabase upload failed (attempt ${attempt}/${maxAttempts}):`, error)

            if (attempt === maxAttempts) {
                throw new FileUploadError("Error uploading file to Supabase")
            }
        }

        try {
            const media = await prisma.media.create({
                data : {
                    url : uniqueFileName,
                    location : MediaLocation.SUPABASE,
                    type : getMediaType(file as File)
                }
            })

            return media;

        } catch (error) {
            if (error instanceof Error) {
                throw new FileUploadError("Error creating media record in database")
            }
        }
}

export class FileUploadError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "File uploading Failed to Supabase"
    }
}

