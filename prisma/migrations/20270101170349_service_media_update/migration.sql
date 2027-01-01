-- CreateTable
CREATE TABLE "ServiceMediaRecord" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "ServiceMediaRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantMediaRecord" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "VariantMediaRecord_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ServiceMediaRecord" ADD CONSTRAINT "ServiceMediaRecord_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceMediaRecord" ADD CONSTRAINT "ServiceMediaRecord_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantMediaRecord" ADD CONSTRAINT "VariantMediaRecord_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "Variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantMediaRecord" ADD CONSTRAINT "VariantMediaRecord_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
