CREATE TABLE "PublicBrandSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "name" VARCHAR(60) NOT NULL DEFAULT 'Verifolia',
    "logoUrl" VARCHAR(2048),
    "primaryColor" VARCHAR(7) NOT NULL DEFAULT '#183D38',
    "accentColor" VARCHAR(7) NOT NULL DEFAULT '#D2E875',
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "PublicBrandSettings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PublicBrandSettings_singleton" CHECK ("id" = 1)
);
