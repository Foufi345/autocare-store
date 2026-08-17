-- Add public_id column to product_images table to store Cloudinary's asset identifier
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS public_id text;
