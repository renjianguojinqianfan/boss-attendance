import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';

/**
 * 照片处理服务
 */
export class PhotoService {
  /**
   * 添加时间和地点水印到照片
   */
  static async addWatermark(photoUri, timestamp, location) {
    try {
      // 格式化时间
      const date = new Date(timestamp);
      const timeText = this.formatDateTime(date);
      
      // 格式化位置
      let locationText = '';
      if (location) {
        if (location.formattedAddress) {
          locationText = location.formattedAddress;
        } else {
          locationText = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
        }
      }

      // 调整照片大小
      const result = await manipulateAsync(
        photoUri,
        [],
        { compress: 0.7, format: SaveFormat.JPEG }
      );

      return {
        uri: result.uri,
        timeText,
        locationText,
      };
    } catch (error) {
      console.error('添加水印失败:', error);
      return { uri: photoUri, timeText: '', locationText: '' };
    }
  }

  /**
   * 格式化日期时间
   */
  static formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * 保存照片到相册
   */
  static async saveToGallery(uri) {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        const asset = await MediaLibrary.createAssetAsync(uri);
        await MediaLibrary.createAlbumAsync('老板打卡', asset, false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('保存到相册失败:', error);
      return false;
    }
  }
}
