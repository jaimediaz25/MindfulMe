// components/ChartsScreen.js - Pantalla de gráficos y estadísticas
// Descripción: Muestra gráficos de barras y líneas con los datos de estado de ánimo

import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, ScrollView, RefreshControl, Dimensions,
  TouchableOpacity
} from 'react-native';
import { globalStyles, colors } from './styles';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { getWeeklyStats, getMonthlyStats, getMoods } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width - 32;

export default function ChartsScreen() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [moodDistribution, setMoodDistribution] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('weekly'); // 'weekly' o 'monthly'

  useEffect(() => {
    loadChartData();
  }, []);

  const loadChartData = async () => {
    try {
      // Datos semanales
      const weekly = await getWeeklyStats();
      setWeeklyData(weekly);

      // Datos mensuales
      const monthly = await getMonthlyStats();
      setMonthlyData(monthly);

      // Distribución de estados
      const allMoods = await getMoods();
      const distribution = getMoodDistribution(allMoods);
      setMoodDistribution(distribution);

    } catch (error) {
      console.error('Error cargando datos de gráficos:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadChartData().then(() => setRefreshing(false));
  }, []);

  // Calcular distribución de estados de ánimo
  const getMoodDistribution = (moods) => {
    const count = {};
    moods.forEach(m => {
      count[m.mood] = (count[m.mood] || 0) + 1;
    });

    const colorsDist = {
      'Feliz': '#FFD93D',
      'Triste': '#6C63FF',
      'Enojado': '#FF6B6B',
      'Ansioso': '#FF9F43',
      'Calmado': '#4ECDC4',
      'Cansado': '#A0A0B8',
      'Emocionado': '#FF6B9D',
      'Neutral': '#95A5A6'
    };

    return Object.entries(count).map(([name, value]) => ({
      name: name,
      population: value,
      color: colorsDist[name] || '#95A5A6',
      legendFontColor: '#FFFFFF',
      legendFontSize: 12,
    }));
  };

  // Preparar datos para gráfico de barras
  const getBarChartData = () => {
    const data = viewMode === 'weekly' ? weeklyData : monthlyData;
    const labels = data.map(item => {
      if (viewMode === 'weekly') {
        const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        return days[new Date(item.date).getDay()];
      } else {
        return `${new Date(item.date).getDate()}`;
      }
    });
    
    const values = data.map(item => {
      // Asignar valor numérico según estado (para gráfico)
      const moodValues = {
        'Feliz': 8,
        'Emocionado': 9,
        'Calmado': 7,
        'Neutral': 5,
        'Triste': 3,
        'Ansioso': 2,
        'Enojado': 1,
        'Cansado': 4
      };
      return moodValues[item.mood] || 5;
    });

    return {
      labels: labels.length > 0 ? labels : ['Sin datos'],
      datasets: [{
        data: values.length > 0 ? values : [0],
      }]
    };
  };

  const chartData = getBarChartData();

  return (
    <ScrollView
      style={globalStyles.container}
      contentContainerStyle={globalStyles.scrollContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      {/* Título */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>📊 Estadísticas</Text>
        <Text style={globalStyles.text}>Visualiza la evolución de tu estado de ánimo</Text>
      </View>

      {/* Selector de vista */}
      <View style={[globalStyles.card, { flexDirection: 'row', justifyContent: 'center' }]}>
        <TouchableOpacity
          style={[
            { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
            viewMode === 'weekly' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setViewMode('weekly')}
        >
          <Text style={[globalStyles.text, viewMode === 'weekly' && { color: colors.text }]}>
            Semanal
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, marginLeft: 10 },
            viewMode === 'monthly' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setViewMode('monthly')}
        >
          <Text style={[globalStyles.text, viewMode === 'monthly' && { color: colors.text }]}>
            Mensual
          </Text>
        </TouchableOpacity>
      </View>

      {/* Gráfico de barras */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>
          {viewMode === 'weekly' ? '📈 Evolución semanal' : '📈 Evolución mensual'}
        </Text>
        {chartData.datasets[0].data.some(v => v > 0) ? (
          <BarChart
            data={chartData}
            width={screenWidth}
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: '#1A1A2E',
              backgroundGradientFrom: '#1A1A2E',
              backgroundGradientTo: '#1A1A2E',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForLabels: {
                fontSize: 10,
              },
            }}
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        ) : (
          <View style={globalStyles.emptyState}>
            <Ionicons name="bar-chart-outline" size={40} color={colors.textSecondary} />
            <Text style={globalStyles.emptyStateText}>
              No hay datos suficientes para mostrar el gráfico
            </Text>
          </View>
        )}
      </View>

      {/* Distribución de estados */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>🎯 Distribución de estados</Text>
        {moodDistribution.length > 0 ? (
          <View style={{ alignItems: 'center' }}>
            <PieChart
              data={moodDistribution}
              width={screenWidth}
              height={200}
              chartConfig={{
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        ) : (
          <View style={globalStyles.emptyState}>
            <Ionicons name="pie-chart-outline" size={40} color={colors.textSecondary} />
            <Text style={globalStyles.emptyStateText}>
              No hay datos para mostrar la distribución
            </Text>
          </View>
        )}
      </View>

      {/* Resumen estadístico */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>📋 Resumen</Text>
        <View style={globalStyles.row}>
          <Text style={globalStyles.text}>Total de registros:</Text>
          <Text style={[globalStyles.textWhite, { fontWeight: 'bold' }]}>
            {weeklyData.length + monthlyData.length}
          </Text>
        </View>
        <View style={globalStyles.row}>
          <Text style={globalStyles.text}>Promedio semanal:</Text>
          <Text style={[globalStyles.textWhite, { fontWeight: 'bold' }]}>
            {weeklyData.length > 0 ? (weeklyData.length / 7).toFixed(1) : 0} registros/día
          </Text>
        </View>
        <View style={globalStyles.row}>
          <Text style={globalStyles.text}>Estado más frecuente:</Text>
          <Text style={[globalStyles.textWhite, { fontWeight: 'bold' }]}>
            {moodDistribution.length > 0 ? 
              moodDistribution.reduce((a, b) => a.population > b.population ? a : b).name : 
              'Sin datos'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}