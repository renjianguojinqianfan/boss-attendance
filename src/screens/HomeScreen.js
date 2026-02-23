import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';

/**
 * 首页 - 拍照签到入口
 */
export default function HomeScreen({ navigation }) {
  const { workers, records } = useApp();

  // 计算今日签到次数
  const getTodayRecords = () => {
    const today = new Date().toDateString();
    return records.filter(record => 
      new Date(record.createdAt).toDateString() === today
    ).length;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>老板打卡</Text>
      <Text style={styles.subtitle}>快速记录工人出勤情况</Text>
      
      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.navigate('拍照签到')}
      >
        <Text style={styles.buttonText}>开始拍照签到</Text>
      </TouchableOpacity>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{getTodayRecords()}</Text>
          <Text style={styles.statLabel}>今日签到</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{workers.length}</Text>
          <Text style={styles.statLabel}>工人总数</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 40,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});
