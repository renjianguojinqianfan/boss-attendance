import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

/**
 * 应用全局状态管理
 */
export function AppProvider({ children }) {
  const [workers, setWorkers] = useState([]);
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 从本地存储加载数据
  useEffect(() => {
    loadData();
  }, []);

  /**
   * 加载数据
   */
  const loadData = async () => {
    try {
      const workersData = await AsyncStorage.getItem('workers');
      const recordsData = await AsyncStorage.getItem('records');
      
      if (workersData) setWorkers(JSON.parse(workersData));
      if (recordsData) setRecords(JSON.parse(recordsData));
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 保存工人数据
   */
  const saveWorkers = async (newWorkers) => {
    try {
      await AsyncStorage.setItem('workers', JSON.stringify(newWorkers));
      setWorkers(newWorkers);
    } catch (error) {
      console.error('保存工人数据失败:', error);
    }
  };

  /**
   * 添加工人
   */
  const addWorker = async (worker) => {
    const newWorker = {
      id: Date.now().toString(),
      ...worker,
      createdAt: new Date().toISOString(),
    };
    const newWorkers = [...workers, newWorker];
    await saveWorkers(newWorkers);
    return newWorker;
  };

  /**
   * 更新工人信息
   */
  const updateWorker = async (id, updatedWorker) => {
    const newWorkers = workers.map(worker => 
      worker.id === id ? { ...worker, ...updatedWorker } : worker
    );
    await saveWorkers(newWorkers);
  };

  /**
   * 删除工人
   */
  const deleteWorker = async (id) => {
    const newWorkers = workers.filter(worker => worker.id !== id);
    await saveWorkers(newWorkers);
  };

  /**
   * 保存签到记录
   */
  const saveRecord = async (record) => {
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      createdAt: new Date().toISOString(),
    };
    const newRecords = [newRecord, ...records];
    try {
      await AsyncStorage.setItem('records', JSON.stringify(newRecords));
      setRecords(newRecords);
    } catch (error) {
      console.error('保存签到记录失败:', error);
    }
    return newRecord;
  };

  return (
    <AppContext.Provider
      value={{
        workers,
        records,
        isLoading,
        addWorker,
        updateWorker,
        deleteWorker,
        saveRecord,
        refreshData: loadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/**
 * 使用AppContext的Hook
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
