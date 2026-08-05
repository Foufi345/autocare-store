import { supabase } from './supabase'

/**
 * Uploads an image to Cloudinary securely via Supabase Edge Function signature
 * @param {File} file - The file to upload
 * @param {Object} options - Upload options
 * @param {string} options.folder - The folder in Cloudinary
 * @param {Function} options.onProgress - Progress callback (0-100)
 * @returns {Promise<{url: string, public_id: string}>}
 */
export async function uploadImage(file, { folder, onProgress } = {}) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary environment variables missing. Require VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET')
  }

  // Upload to Cloudinary using XMLHttpRequest for progress
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`

    xhr.open('POST', url, true)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percentComplete = Math.round((event.loaded / event.total) * 100)
        onProgress(percentComplete)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const response = JSON.parse(xhr.responseText)
        resolve({
          url: response.secure_url,
          public_id: response.public_id
        })
      } else {
        reject(new Error(`Upload failed: ${xhr.statusText}`))
      }
    }

    xhr.onerror = () => reject(new Error('Network error during upload'))

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)
    if (folder) {
      formData.append('folder', folder)
    }

    xhr.send(formData)
  })
}

/**
 * Deletes an image from Cloudinary securely via Supabase Edge Function
 * @param {string} public_id - The Cloudinary public_id of the asset
 * @returns {Promise<boolean>}
 */
export async function deleteImage(public_id) {
  if (!public_id) return false

  const { data, error } = await supabase.functions.invoke('cloudinary-delete', {
    body: { public_id }
  })

  if (error) {
    throw new Error(error.message)
  }

  return data?.result === 'ok' || data?.result === 'not found'
}

/**
 * Rewrites a Cloudinary delivery URL to inject transformation parameters
 * @param {string} url - Original Cloudinary secure_url
 * @param {Object} options - Transformation options
 * @returns {string} - Transformed URL
 */
export function cldUrl(url, { width, height, crop = 'fill', quality = 'auto', format = 'auto' } = {}) {
  if (!url || !url.includes('res.cloudinary.com')) return url

  const transformations = []
  
  if (width) transformations.push(`w_${width}`)
  if (height) transformations.push(`h_${height}`)
  if (crop) transformations.push(`c_${crop}`)
  if (quality) transformations.push(`q_${quality}`)
  if (format) transformations.push(`f_${format}`)
  
  const transformString = transformations.join(',')

  // Cloudinary URLs typically look like:
  // https://res.cloudinary.com/{cloud_name}/image/upload/v{version}/{public_id}
  // We need to inject the transformation string right after /upload/
  
  const parts = url.split('/upload/')
  if (parts.length === 2 && transformString) {
    return `${parts[0]}/upload/${transformString}/${parts[1]}`
  }
  
  return url
}
