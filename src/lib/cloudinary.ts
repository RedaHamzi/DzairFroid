// Cloudinary configuration
export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

// just a comment to test
export const uploadToCloudinary = async (file: File, folder = 'products'): Promise<string> => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  formData.append('folder', `dzairfroid/${folder}`)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  if (!response.ok) {
    throw new Error('فشل رفع الصورة')
  }

  const data = await response.json()
  return data.secure_url
}

export const getCloudinaryUrl = (publicId: string, transforms?: string): string => {
  if (!publicId) return '/placeholder.jpg'
  if (publicId.startsWith('http')) return publicId
  const transformStr = transforms ? `${transforms}/` : ''
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${transformStr}${publicId}`
}

export const optimizeImageUrl = (url: string, width = 400, height = 400): string => {
  if (!url) return '/placeholder.jpg'
  if (url.includes('cloudinary.com')) {
    return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill,q_auto,f_auto/`)
  }
  return url
}
