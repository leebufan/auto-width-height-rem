import * as fs from 'fs';
import * as path from 'path';

// Use require for CommonJS compatibility
const imageSizeLib = require('image-size');

export interface ImageDimensions {
  width: number;
  height: number;
}

export function getImageSize(imagePath: string): ImageDimensions | null {
  try {
    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      console.log('Image file not found:', imagePath);
      return null;
    }

    // Read file into buffer
    const buffer = fs.readFileSync(imagePath);

    // Get image dimensions from buffer
    // image-size v2.x API: imageSize(buffer)
    const size = imageSizeLib.imageSize(buffer);

    console.log('Image size result:', size);

    if (size && size.width && size.height) {
      return {
        width: size.width,
        height: size.height
      };
    }

    return null;
  } catch (error) {
    console.error(`Error reading image size for ${imagePath}:`, error);
    return null;
  }
}
