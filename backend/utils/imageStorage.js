import fs from 'node:fs'
import { v2 as cloudinary } from 'cloudinary'

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  )
}

export async function storeUploadedImage(file, folder = 'raha-desi/hero-slider') {
  if (!file) throw new Error('No file provided.')

  const useCloudinary =
    isCloudinaryConfigured() &&
    (process.env.NODE_ENV === 'production' || process.env.USE_CLOUDINARY === 'true' || isCloudinaryConfigured())

  if (useCloudinary) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })

    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
      })

      // Clean up temporary local file after uploading to Cloudinary
      fs.unlink(file.path, () => {})

      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        storage: 'cloudinary',
      }
    } catch (error) {
      // Remove local temp file if Cloudinary fails in production
      if (process.env.NODE_ENV === 'production') {
        fs.unlink(file.path, () => {})
        const err = new Error(`Cloudinary upload failed: ${error.message}`)
        err.status = 502
        throw err
      }
      console.warn('Cloudinary upload failed in development, falling back to local upload:', error.message)
    }
  }

  return {
    url: `/uploads/${file.filename}`,
    filename: file.filename,
    storage: 'local',
  }
}
