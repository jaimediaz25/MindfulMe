// components/HomeScreen.js - Pantalla principal de inicio
// Descripción: Muestra el resumen del estado de ánimo actual y estadísticas rápidas

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { globalStyles, colors } from './styles';
import { Ionicons } from '@expo/vector-icons';
import { getMoods, getTodayMood, getWeeklyStats } from '../utils/storage';

// Función para obtener emoji según el estado de ánimo
const getMoodEmoji = (mood) => {
  const emojis = {
    'Feliz': '😊',
    'Triste': '😢',
    'Enojado': '😠',
    'Ansioso': '😰',
    'Calmado': '😌',
    'Cansado': '😴',
    'Emocionado': '🤩',
    'Neutral': '😐'
  };
  return emojis[mood] || '😐';
};

// Función para obtener color según el estado de ánimo
const getMoodColor = (mood) => {
  const moodColors = {
    'Feliz': colors.moodHappy,
    'Triste': colors.moodSad,
    'Enojado': colors.moodAngry,
    'Ansioso': colors.moodAnxious,
    'Calmado': colors.moodCalm,
    'Cansado': colors.moodTired,
    'Emocionado': colors.moodExcited,
    'Neutral': colors.moodNeutral
  };
  return moodColors[mood] || colors.textSecondary;
};

export default function HomeScreen() {
  const [todayMood, setTodayMood] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRegistros, setTotalRegistros] = useState(0);

  // Cargar datos al iniciar
  useEffect(() => {
    loadData();
  }, []);

  // Función para cargar todos los datos
  const loadData = async () => {
    try {
      // Obtener estado de ánimo de hoy
      const mood = await getTodayMood();
      setTodayMood(mood);

      // Obtener estadísticas semanales
      const stats = await getWeeklyStats();
      setWeeklyStats(stats);

      // Obtener total de registros
      const allMoods = await getMoods();
      setTotalRegistros(allMoods.length);
    } catch (error) {
      console.error('Error cargando datos en Home:', error);
    }
  };

  // Función para refrescar
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData().then(() => setRefreshing(false));
  }, []);

  // Calcular el estado de ánimo más frecuente de la semana
  const getMostFrequentMood = () => {
    if (!weeklyStats || weeklyStats.length === 0) return null;
    
    const moodCount = {};
    weeklyStats.forEach(item => {
      if (item.mood) {
        moodCount[item.mood] = (moodCount[item.mood] || 0) + 1;
      }
    });

    let maxCount = 0;
    let mostFrequent = null;
    for (const [mood, count] of Object.entries(moodCount)) {
      if (count > maxCount) {
        maxCount = count;
        mostFrequent = mood;
      }
    }
    return mostFrequent;
  };

  const mostFrequentMood = getMostFrequentMood();

  return (
    <ScrollView 
      style={globalStyles.container}
      contentContainerStyle={globalStyles.scrollContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      {/* Tarjeta de bienvenida */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>✨ MindfulMe</Text>
        <Text style={globalStyles.text}>Tu compañero de bienestar emocional</Text>
      </View>

      {/* Estado de ánimo de hoy */}
      <View style={globalStyles.card}>
        <View style={globalStyles.row}>
          <Text style={globalStyles.subtitle}>Estado de hoy</Text>
          <TouchableOpacity onPress={onRefresh}>
            <Ionicons name="refresh" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        {todayMood ? (
          <View style={{ alignItems: 'center', paddingVertical: 10 }}>
            <Text style={{ fontSize: 60, marginBottom: 8 }}>
              {getMoodEmoji(todayMood.mood)}
            </Text>
            <Text style={[globalStyles.title, { color: getMoodColor(todayMood.mood), fontSize: 28 }]}>
              {todayMood.mood}
            </Text>
            <Text style={globalStyles.text}>
              {new Date(todayMood.date).toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
            {todayMood.note && (
              <Text style={[globalStyles.text, { marginTop: 8, fontStyle: 'italic' }]}>
                " {todayMood.note} "
              </Text>
            )}
          </View>
        ) : (
          <View style={globalStyles.emptyState}>
            <Ionicons name="sad-outline" size={50} color={colors.textSecondary} />
            <Text style={globalStyles.emptyStateText}>
              No has registrado tu estado de ánimo hoy
            </Text>
            <TouchableOpacity 
              style={[globalStyles.button, { marginTop: 15, paddingHorizontal: 30 }]}
              onPress={() => {/* Navegar a Registrar */}}
            >
              <Text style={globalStyles.buttonText}>Registrar ahora</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Estadísticas rápidas */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>📊 Resumen rápido</Text>
        
        <View style={globalStyles.row}>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: colors.primary }}>
              {totalRegistros}
            </Text>
            <Text style={globalStyles.text}>Total registros</Text>
          </View>
          
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: colors.moodHappy }}>
              {weeklyStats.length}
            </Text>
            <Text style={globalStyles.text}>Registros esta semana</Text>
          </View>
          
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: colors.info }}>
              {mostFrequentMood ? getMoodEmoji(mostFrequentMood) : '❓'}
            </Text>
            <Text style={globalStyles.text}>Ánimo frecuente</Text>
          </View>
        </View>
      </View>

      {/* Consejo rápido */}
      <View style={[globalStyles.card, { borderLeftWidth: 4, borderLeftColor: colors.primary }]}>
        <Text style={globalStyles.subtitle}>💡 Consejo del día</Text>
        <Text style={globalStyles.textWhite}>
          {todayMood?.mood === 'Triste' && "Recuerda que es normal sentirse triste. Habla con alguien de confianza."}
          {todayMood?.mood === 'Ansioso' && "Respira profundamente. Inhala por 4 segundos, exhala por 6."}
          {todayMood?.mood === 'Enojado' && "Tómate un momento para contar hasta 10 antes de reaccionar."}
          {todayMood?.mood === 'Feliz' && "¡Qué bueno que te sientes bien! Comparte tu alegría con alguien."}
          {todayMood?.mood === 'Calmado' && "Excelente, mantén esa calma y practica la atención plena."}
          {(!todayMood || todayMood?.mood === 'Neutral' || todayMood?.mood === 'Cansado') && 
            "Cuida tu bienestar emocional. Tómate un momento para ti hoy."}
        </Text>
      </View>

      {/* Footer */}
      <View style={{ paddingVertical: 10, alignItems: 'center' }}>
        <Text style={[globalStyles.text, { fontSize: 12 }]}>
          MindfulMe v1.0 - Tu bienestar emocional importa ❤️
        </Text>
      </View>
    </ScrollView>
  );
}