/**
 * 数据分析服务
 */
export class DataAnalysisService {
  /**
   * 分析签到数据
   * @param {Array} records - 签到记录数组
   * @returns {Object} 分析结果
   */
  static analyzeRecords(records) {
    if (!records || records.length === 0) {
      return this.getEmptyAnalysis();
    }

    return {
      totalCheckIns: records.length,
      monthlyAnalysis: this.analyzeMonthlyTrend(records),
      workerAnalysis: this.analyzeWorkers(records),
      timeAnalysis: this.analyzeTimeDistribution(records),
      locationAnalysis: this.analyzeLocations(records),
      currentMonthCheckIns: this.getCurrentMonthCheckIns(records),
    };
  }

  /**
   * 获取空分析结果
   */
  static getEmptyAnalysis() {
    return {
      totalCheckIns: 0,
      monthlyAnalysis: {
        labels: [],
        datasets: [],
      },
      workerAnalysis: [],
      timeAnalysis: {
        labels: [],
        datasets: [],
      },
      locationAnalysis: [],
      currentMonthCheckIns: 0,
    };
  }

  /**
   * 获取本月签到次数
   */
  static getCurrentMonthCheckIns(records) {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return records.filter(record => {
      const recordDate = new Date(record.timestamp || record.createdAt);
      return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
    }).length;
  }

  /**
   * 分析月度趋势
   */
  static analyzeMonthlyTrend(records) {
    const monthlyData = this.groupByMonth(records);
    const sortedMonths = Object.keys(monthlyData).sort();

    const labels = sortedMonths.map(month => {
      const [year, monthNum] = month.split('-');
      return `${year}-${monthNum}`;
    });

    const datasets = labels.map((label, index) => ({
      label: '签到次数',
      data: sortedMonths.map(month => monthlyData[month].length),
      borderColor: '#4CAF50',
      backgroundColor: 'rgba(76, 175, 80, 0.2)',
    }));

    return { labels, datasets };
  }

  /**
   * 分析工人出勤情况
   */
  static analyzeWorkers(records) {
    const workerData = this.groupByWorker(records);
    
    return Object.entries(workerData)
      .map(([workerName, workerRecords]) => ({
        workerName,
        checkInCount: workerRecords.length,
        firstCheckIn: workerRecords.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))[0],
        lastCheckIn: workerRecords.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0],
      }))
      .sort((a, b) => b.checkInCount - a.checkInCount)
      .slice(0, 5); // 只返回前5名
  }

  /**
   * 分析时间分布
   */
  static analyzeTimeDistribution(records) {
    const timeSlots = {
      '06:00-09:00': 0,
      '09:00-12:00': 0,
      '12:00-14:00': 0,
      '14:00-18:00': 0,
      '18:00-21:00': 0,
      '21:00-06:00': 0,
    };

    records.forEach(record => {
      const date = new Date(record.timestamp || record.createdAt);
      const hour = date.getHours();

      if (hour >= 6 && hour < 9) timeSlots['06:00-09:00']++;
      else if (hour >= 9 && hour < 12) timeSlots['09:00-12:00']++;
      else if (hour >= 12 && hour < 14) timeSlots['12:00-14:00']++;
      else if (hour >= 14 && hour < 18) timeSlots['14:00-18:00']++;
      else if (hour >= 18 && hour < 21) timeSlots['18:00-21:00']++;
      else timeSlots['21:00-06:00']++;
    });

    const labels = Object.keys(timeSlots);
    const datasets = [{
      data: Object.values(timeSlots),
      backgroundColor: [
        '#4CAF50',
        '#2196F3',
        '#FFC107',
        '#9C27B0',
        '#FF5722',
        '#607D8B',
      ],
    }];

    return { labels, datasets };
  }

  /**
   * 分析地点分布
   */
  static analyzeLocations(records) {
    const locationMap = new Map();

    records.forEach(record => {
      if (record.locationText) {
        const location = record.locationText;
        locationMap.set(location, (locationMap.get(location) || 0) + 1);
      }
    });

    return Array.from(locationMap.entries())
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // 只返回前5个地点
  }

  /**
   * 按月份分组
   */
  static groupByMonth(records) {
    return records.reduce((acc, record) => {
      const date = new Date(record.timestamp || record.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = [];
      }
      acc[monthKey].push(record);
      
      return acc;
    }, {});
  }

  /**
   * 按工人分组
   */
  static groupByWorker(records) {
    return records.reduce((acc, record) => {
      const workerName = record.workerName;
      
      if (!acc[workerName]) {
        acc[workerName] = [];
      }
      acc[workerName].push(record);
      
      return acc;
    }, {});
  }
}
