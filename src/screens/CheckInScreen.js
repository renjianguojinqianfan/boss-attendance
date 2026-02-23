import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Camera } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { LocationService } from '../services/LocationService';
import { PhotoService } from '../services/PhotoService';

/**
 * 拍照签到页面
 */
export default function CheckInScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [showWorkerPicker, setShowWorkerPicker] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [photoWithMetadata, setPhotoWithMetadata] = useState(null);
  
  const cameraRef = useRef(null);
  const { workers, saveRecord } = useApp();

  // 请求相机权限和获取位置
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
      await fetchLocation();
    })();
  }, []);

  /**
   * 获取当前位置
   */
  const fetchLocation = async () => {
    try {
      const location = await LocationService.getCurrentLocation();
      const address = await LocationService.getAddressFromCoordinates(
        location.latitude,
        location.longitude
      );
      setCurrentLocation({ ...location, ...address });
    } catch (error) {
      console.error('获取位置失败:', error);
    }
  };

  /**
   * 拍照
   */
  const takePhoto = async () => {
    if (!selectedWorker) {
      Alert.alert('提示', '请先选择工人');
      return;
    }

    if (cameraRef.current) {
      try {
        setIsLoading(true);
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        
        // 处理照片并添加元数据
        const timestamp = Date.now();
        const processedPhoto = await PhotoService.addWatermark(
          photo.uri,
          timestamp,
          currentLocation
        );
        
        setPhotoWithMetadata({
          ...processedPhoto,
          timestamp,
          location: currentLocation,
        });
        setCapturedPhoto(photo);
      } catch (error) {
        Alert.alert('错误', '拍照失败，请重试');
      } finally {
        setIsLoading(false);
      }
    }
  };

  /**
   * 重新拍照
   */
  const retakePhoto = () => {
    setCapturedPhoto(null);
    setPhotoWithMetadata(null);
  };

  /**
   * 确认签到
   */
  const confirmCheckIn = async () => {
    if (!selectedWorker || !photoWithMetadata) {
      return;
    }

    try {
      setIsLoading(true);
      
      // 保存到相册
      await PhotoService.saveToGallery(photoWithMetadata.uri);
      
      // 保存签到记录
      await saveRecord({
        workerId: selectedWorker.id,
        workerName: selectedWorker.name,
        photoUri: photoWithMetadata.uri,
        timeText: photoWithMetadata.timeText,
        locationText: photoWithMetadata.locationText,
        location: currentLocation,
        timestamp: photoWithMetadata.timestamp,
      });

      Alert.alert('成功', '签到成功！', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('错误', '签到失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>正在请求相机权限...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>无法访问相机</Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 工人选择器
  const WorkerPicker = () => (
    <View style={styles.workerPickerContainer}>
      <View style={styles.workerPickerHeader}>
        <Text style={styles.workerPickerTitle}>选择工人</Text>
        <TouchableOpacity onPress={() => setShowWorkerPicker(false)}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.workerList}>
        {workers.map(worker => (
          <TouchableOpacity
            key={worker.id}
            style={[
              styles.workerOption,
              selectedWorker?.id === worker.id && styles.workerOptionSelected
            ]}
            onPress={() => {
              setSelectedWorker(worker);
              setShowWorkerPicker(false);
            }}
          >
            <Text style={[
              styles.workerOptionText,
              selectedWorker?.id === worker.id && styles.workerOptionTextSelected
            ]}>
              {worker.name}
              {worker.employeeId && ` (${worker.employeeId})`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // 显示拍照后的预览
  if (capturedPhoto && photoWithMetadata) {
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri: capturedPhoto.uri }} style={styles.preview} />
        
        {/* 水印信息覆盖层 */}
        <View style={styles.watermarkOverlay}>
          <Text style={styles.watermarkText}>{photoWithMetadata.timeText}</Text>
          {photoWithMetadata.locationText ? (
            <Text style={styles.watermarkText}>{photoWithMetadata.locationText}</Text>
          ) : null}
          <Text style={styles.watermarkText}>{selectedWorker?.name}</Text>
        </View>

        <View style={styles.previewActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.cancelButton]} 
            onPress={retakePhoto}
          >
            <Ionicons name="close" size={24} color="white" />
            <Text style={styles.actionButtonText}>重拍</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.confirmButton]} 
            onPress={confirmCheckIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="checkmark" size={24} color="white" />
                <Text style={styles.actionButtonText}>确认签到</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera 
        style={styles.camera} 
        type={type}
        ref={cameraRef}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>拍照签到</Text>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => {
              setType(
                type === Camera.Constants.Type.back
                  ? Camera.Constants.Type.front
                  : Camera.Constants.Type.back
              );
            }}
          >
            <Ionicons name="camera-reverse" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* 工人选择区域 */}
        <View style={styles.workerSelectContainer}>
          <TouchableOpacity 
            style={styles.workerSelectButton}
            onPress={() => setShowWorkerPicker(true)}
          >
            <Ionicons name="person" size={20} color="#4CAF50" />
            <Text style={styles.workerSelectText}>
              {selectedWorker ? selectedWorker.name : '选择工人'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.captureContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#4CAF50" />
          ) : (
            <TouchableOpacity 
              style={styles.captureButton}
              onPress={takePhoto}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          )}
        </View>
      </Camera>

      {showWorkerPicker && <WorkerPicker />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  text: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    margin: 20,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    margin: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  camera: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  workerSelectContainer: {
    padding: 15,
  },
  workerSelectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 10,
    padding: 15,
  },
  workerSelectText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  captureContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 4,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  preview: {
    flex: 1,
  },
  watermarkOverlay: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
  },
  watermarkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    marginBottom: 5,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#000',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
  },
  cancelButton: {
    backgroundColor: '#f44336',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  workerPickerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '50%',
    zIndex: 1000,
  },
  workerPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  workerPickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  workerList: {
    maxHeight: 300,
  },
  workerOption: {
    padding: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  workerOptionSelected: {
    backgroundColor: '#E8F5E9',
  },
  workerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  workerOptionTextSelected: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});
