import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import { useApp } from '../context/AppContext';

/**
 * 工人信息表单组件
 */
export default function WorkerForm({ visible, onClose, worker = null }) {
  const [name, setName] = useState(worker?.name || '');
  const [employeeId, setEmployeeId] = useState(worker?.employeeId || '');
  const [phone, setPhone] = useState(worker?.phone || '');
  const [notes, setNotes] = useState(worker?.notes || '');
  const { addWorker, updateWorker } = useApp();

  /**
   * 提交表单
   */
  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('提示', '请输入工人姓名');
      return;
    }

    try {
      const workerData = { name, employeeId, phone, notes };
      if (worker) {
        await updateWorker(worker.id, workerData);
      } else {
        await addWorker(workerData);
      }
      resetForm();
      onClose();
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    }
  };

  /**
   * 重置表单
   */
  const resetForm = () => {
    setName('');
    setEmployeeId('');
    setPhone('');
    setNotes('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelText}>取消</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{worker ? '编辑工人' : '添加工人'}</Text>
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.saveText}>保存</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>姓名 *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="请输入工人姓名"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>工号</Text>
            <TextInput
              style={styles.input}
              value={employeeId}
              onChangeText={setEmployeeId}
              placeholder="请输入工号"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>联系电话</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="请输入联系电话"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>备注</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="请输入备注信息"
              multiline
              numberOfLines={4}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
});
