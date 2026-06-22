// utils/storage.js - Utilidades para manejar el almacenamiento de datos
// Descripción: Funciones para guardar, leer y eliminar datos de AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mindfulme_moods';

// Guardar un nuevo estado de ánimo
export const saveMood = async (moodData) => {
  try {
    // Obtener registros existentes
    const existing = await getMoods();
    
    // Agregar nuevo registro
    const updated = [...existing, moodData];
    
    // Guardar en AsyncStorage
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    
    return true;
  } catch (error) {
    console.error('Error guardando estado de ánimo:', error);
    throw new Error('No se pudo guardar el registro');
  }
};

// Obtener todos los registros
export const getMoods = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error obteniendo registros:', error);
    return [];
  }
};

// Obtener el estado de ánimo de hoy
export const getTodayMood = async () => {
  try {
    const moods = await getMoods();
    const today = new Date().toDateString();
    
    // Buscar registro de hoy
    const todayMood = moods.find(m => new Date(m.date).toDateString() === today);
    
    return todayMood || null;
  } catch (error) {
    console.error('Error obteniendo estado de hoy:', error);
    return null;
  }
};

// Obtener estadísticas semanales
export const getWeeklyStats = async () => {
  try {
    const moods = await getMoods();
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    // Filtrar registros de la última semana
    const weekly = moods.filter(m => new Date(m.date) >= weekAgo);
    
    // Agrupar por día
    const dailyStats = {};
    weekly.forEach(m => {
      const dateKey = new Date(m.date).toDateString();
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { date: m.date, mood: m.mood };
      }
    });
    
    // Convertir a array y ordenar por fecha
    return Object.values(dailyStats).sort((a, b) => new Date(a.date) - new Date(b.date));
  } catch (error) {
    console.error('Error obteniendo estadísticas semanales:', error);
    return [];
  }
};

// Obtener estadísticas mensuales
export const getMonthlyStats = async () => {
  try {
    const moods = await getMoods();
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);
    
    // Filtrar registros del último mes
    const monthly = moods.filter(m => new Date(m.date) >= monthAgo);
    
    // Agrupar por día
    const dailyStats = {};
    monthly.forEach(m => {
      const dateKey = new Date(m.date).toDateString();
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { date: m.date, mood: m.mood };
      }
    });
    
    return Object.values(dailyStats).sort((a, b) => new Date(a.date) - new Date(b.date));
  } catch (error) {
    console.error('Error obteniendo estadísticas mensuales:', error);
    return [];
  }
};

// Eliminar un registro por índice
export const deleteMood = async (index) => {
  try {
    const moods = await getMoods();
    if (index >= 0 && index < moods.length) {
      moods.splice(index, 1);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(moods));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error eliminando registro:', error);
    throw new Error('No se pudo eliminar el registro');
  }
};

// Eliminar todos los registros
export const clearAllMoods = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error eliminando todos los registros:', error);
    throw new Error('No se pudo eliminar el historial');
  }
};