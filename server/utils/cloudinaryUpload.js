import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

/**
 * @param {Buffer} buffer
 * @param {string} filename
 * @returns {Promise<{url: string, duration: number}>}
 */
export const uploadAudioToCloudinary = (buffer, filename) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'video', // Cloudinary uses 'video' for audio files
                folder: 'chatty/voice-messages',
                format: 'mp3', // Convert to mp3 for consistency
                public_id: `voice_${Date.now()}_${filename.split('.')[0]}`,
            },
            (error, result) => {
                if (error) {
                    console.error('Cloudinary upload error:', error);
                    reject(error);
                } else {
                    resolve({
                        url: result.secure_url,
                        duration: result.duration || 0,
                        publicId: result.public_id,
                    });
                }
            }
        );

        // Convert buffer to stream and pipe to Cloudinary
        const readableStream = new Readable();
        readableStream.push(buffer);
        readableStream.push(null);
        readableStream.pipe(uploadStream);
    });
};

/**
 * Delete audio from Cloudinary
 * @param {string} publicId
 * @returns {Promise<void>}
 */
export const deleteAudioFromCloudinary = async (publicId) => {
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
    } catch (error) {
        console.error('Error deleting audio from Cloudinary:', error);
        throw error;
    }
};

/**
 * @param {Buffer} buffer
 * @param {string} filename
 * @returns {Promise<{url: string, publicId: string}>} 
 */
export const uploadImageToCloudinary = (buffer, filename) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'image',
                folder: 'chatty/profile-pictures',
                public_id: `profile_${Date.now()}_${filename.split('.')[0]}`,
                transformation: [
                    { width: 500, height: 500, crop: 'fill', gravity: 'face' },
                    { quality: 'auto' },
                    { fetch_format: 'auto' }
                ]
            },
            (error, result) => {
                if (error) {
                    console.error('Cloudinary image upload error:', error);
                    reject(error);
                } else {
                    resolve({
                        url: result.secure_url,
                        publicId: result.public_id,
                    });
                }
            }
        );

        const readableStream = new Readable();
        readableStream.push(buffer);
        readableStream.push(null);
        readableStream.pipe(uploadStream);
    });
};

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<void>}
 */
export const deleteImageFromCloudinary = async (publicId) => {
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (error) {
        console.error('Error deleting image from Cloudinary:', error);
        throw error;
    }
};
