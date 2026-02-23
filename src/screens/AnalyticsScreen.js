import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';
import { DataAnalysisService } from '../services/DataAnalysisService';

const screenWidth = Dimensions.get('window').width;

/**
 * 数据分析页面
 */
export default function AnalyticsScreen() {
  const { records, isLoading } = useApp();
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    if (records) {
      const result = DataAnalysisService.analyzeRecords(records);
      setAnalysis(result);
    }
  }, [records]);

  if (isLoading || !analysis) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>分析数据中...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>数据分析</Text>
      </View>

      {/* 统计卡片 */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{analysis.totalCheckIns}</Text>
          <Text style={styles.statLabel}>总签到次数</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{analysis.currentMonthCheckIns}</Text>
          <Text style={styles.statLabel}>本月签到</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {records.length > 0 ? '100%' : '0%'}
          </Text>
          <Text style={styles.statLabel}>出勤率</Text>
        </View>
      </View>

      {/* 月度趋势 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>月度签到趋势</Text>
        {analysis.monthlyAnalysis.labels.length > 0 ? (
          <LineChart
            data={{
              labels: analysis.monthlyAnalysis.labels,
              datasets: analysis.monthlyAnalysis.datasets,
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#4CAF50',
              },
            }}
            bezier
            style={styles.chart}
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>暂无月度数据</Text>
          </View>
        )}
      </View>

      {/* 工人出勤排名 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>工人出勤排名</Text>
        {analysis.workerAnalysis.length > 0 ? (
          <BarChart
            data={{
              labels: analysis.workerAnalysis.map(item => item.workerName),
              datasets: [{
                data: analysis.workerAnalysis.map(item => item.checkInCount),
              }],
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              barPercentage: 0.7,
            }}
            style={styles.chart}
            showValuesOnTopOfBars={true}
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>暂无工人数据</Text>
          </View>
        )}
      </View>

      {/* 时间分布 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>签到时间分布</Text>
        {analysis.timeAnalysis.labels.length > 0 ? (
          <PieChart
            data={analysis.timeAnalysis.labels.map((label, index) => ({
              name: label,
              population: analysis.timeAnalysis.datasets[0].data[index],
              color: analysis.timeAnalysis.datasets[0].backgroundColor[index],
              legendFontColor: '#7F7F7F',
              legendFontSize: 12,
            }))}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>暂无时间分布数据</Text>
          </View>
        )}
      </View>

      {/* 地点分布 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>签到地点分布</Text>
        {analysis.locationAnalysis.length > 0 ? (
          <View style={styles.locationList}>
            {analysis.locationAnalysis.map((item, index) => (
              <View key={index} style={styles.locationItem}>
                <View style={styles.locationRank}>
                  <Text style={styles.locationRankText}>{index + 1}</Text>
                </View>
                <Text style={styles.locationName} numberOfLines={2}>
                  {item.location}
                </Text>
                <Text style={styles.locationCount}>{item.count} 次</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>暂无地点分布数据</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  statCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '30%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyChart: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
  },
  locationList: {
    marginTop: 10,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  locationRankText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  locationName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  locationCount: {
    fontSize: 14,
    color: '#666',
  },
});
