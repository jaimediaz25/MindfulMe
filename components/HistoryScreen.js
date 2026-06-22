// components/HistoryScreen.js - Pantalla de historial de registros
// Descripción: Muestra todos los registros guardados en orden cronológico

import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, RefreshControl,
  Alert, FlatList
} from 'react-native';
import { globalStyles, colors } from './styles';
import { Ionicons } from '@expo/vector-icons';
import { getMoods, deleteMood, clearAllMoods } from '../utils/storage';

// Función para formatear fecha
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return `Hoy ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
  } else if (date.toDateString() === yesterday.toDateString()) {
    return `Ayer ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
  } else {
    return date.toLocaleDateString('es-ES', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

export default function HistoryScreen() {
  const [moods, setMoods] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  // Cargar historial
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await getMoods();
      // Ordenar por fecha descendente (más reciente primero)
      const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setMoods(sorted);
      setTotalItems(sorted.length);
    } catch (error) {
      console.error('Error cargando historial:', error);
      Alert.alert('Error', 'No se pudo cargar el historial');
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadHistory().then(() => setRefreshing(false));
  }, []);

  // Eliminar un registro
  const handleDelete = (index) => {
    Alert.alert(
      '🗑️ Eliminar registro',
      '¿Estás seguro de que quieres eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMood(index);
              await loadHistory();
              Alert.alert('✅', 'Registro eliminado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el registro');
            }
          }
        }
      ]
    );
  };

  // Eliminar todo el historial
  const handleClearAll = () => {
    if (moods.length === 0) {
      Alert.alert('ℹ️', 'No hay registros para eliminar');
      return;
    }

    Alert.alert(
      '⚠️ Eliminar todo',
      '¿Estás seguro de que quieres eliminar TODOS los registros? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar todo', 
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllMoods();
              await loadHistory();
              Alert.alert('✅', 'Todos los registros fueron eliminados');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el historial');
            }
          }
        }
      ]
    );
  };

  // Renderizar cada item
  const renderItem = ({ item, index }) => (
    <View style={[globalStyles.card, { marginBottom: 10 }]}>
      <View style={globalStyles.row}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 30, marginRight: 12 }}>{item.emoji || '😐'}</Text>
          <View>
            <Text style={[globalStyles.subtitle, { fontSize: 16, marginBottom: 2 }]}>
              {item.mood || 'Neutral'}
            </Text>
            <Text style={globalStyles.text}>{formatDate(item.date)}</Text>
          </View>
        </View>
        <TouchableOpacity 
          onPress={() => handleDelete(index)}
          style={{ padding: 8 }}
        >
          <Ionicons name="trash-outline" size={22} color={colors.error} />

        </TouchableOpacity>
      </View>
      {item.note && (
        <Text style={[globalStyles.text, { marginTop: 8, fontStyle: 'italic' }]}>
          " {item.note} "
        </Text>
      )}
    </View>
  );

  return (
    <View style={globalStyles.container}>
      {/* Cabecera con acciones */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16 }}>
        <View>
          <Text style={globalStyles.title}>📋 Historial</Text>
          <Text style={globalStyles.text}>{totalItems} registros guardados</Text>
        </View>
        <TouchableOpacity 
          style={[globalStyles.button, { backgroundColor: colors.error, paddingHorizontal: 16 }]}
          onPress={handleClearAll}
        >
          <Text style={globalStyles.buttonText}>Limpiar todo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={moods}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={globalStyles.emptyState}>
            <Ionicons name="document-text-outline" size={60} color={colors.textSecondary} />
            <Text style={globalStyles.emptyStateText}>
              No hay registros aún
            </Text>
            <Text style={[globalStyles.text, { textAlign: 'center', marginTop: 8 }]}>
              Registra tu primer estado de ánimo en la pestaña "Registrar"
            </Text>
          </View>
        }
      />
    </View>
  );
}