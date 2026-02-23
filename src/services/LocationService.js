import * as Location from 'expo-location';

/**
 * 位置服务
 */
export class LocationService {
  /**
   * 获取当前位置
   */
  static async getCurrentLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('位置权限被拒绝');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
      };
    } catch (error) {
      console.error('获取位置失败:', error);
      throw error;
    }
  }

  /**
   * 逆地理编码 - 获取地址
   */
  static async getAddressFromCoordinates(latitude, longitude) {
    try {
      const [address] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (address) {
        return {
          formattedAddress: [
            address.street,
            address.city,
            address.region,
            address.country,
          ].filter(Boolean).join(', '),
          ...address,
        };
      }
      return null;
    } catch (error) {
      console.error('逆地理编码失败:', error);
      return null;
    }
  }
}
