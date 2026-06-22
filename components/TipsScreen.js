// components/TipsScreen.js - Pantalla de consejos personalizados
// Descripción: Muestra consejos según el estado de ánimo y recomendaciones generales

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { globalStyles, colors } from './styles';
import { Ionicons } from '@expo/vector-icons';
import { getTodayMood } from '../utils/storage';

// Base de datos de consejos
const TIPS_DATABASE = {
  'Feliz': [
    '🌟 Comparte tu alegría con alguien especial hoy',
    '📸 Captura este momento de felicidad en una foto',
    '🎵 Escucha tu canción favorita para mantener la energía',
    '💫 Haz una lista de cosas por las que estás agradecido',
    '🌈 Sal a caminar y disfruta del día'
  ],
  'Triste': [
    '💝 Permítete sentir tristeza, es una emoción válida',
    '📞 Habla con alguien de confianza sobre cómo te sientes',
    '📝 Escribe tus pensamientos para liberar emociones',
    '🧘‍♀️ Practica respiración profunda para calmarte',
    '🎬 Mira una película que te haga reír'
  ],
  'Ansioso': [
    '🌿 Respira profundamente: 4-7-8 (inhala 4s, retén 7s, exhala 8s)',
    '🎯 Enfócate en el presente, no en el futuro',
    '🚶‍♂️ Da un paseo para liberar tensión',
    '📱 Reduce el tiempo de redes sociales si te abruma',
    '🎧 Escucha música relajante o sonidos de la naturaleza'
  ],
  'Enojado': [
    '⏳ Tómate un minuto para contar hasta 10',
    '🏃‍♂️ Canaliza la energía en ejercicio físico',
    '💭 Reflexiona antes de reaccionar impulsivamente',
    '🗣️ Expresa tu enojo de manera asertiva, no agresiva',
    '🎵 Escucha música para calmar tu mente'
  ],
  'Calmado': [
    '🧘‍♂️ Mantén esta paz interior, eres un ejemplo',
    '📖 Lee un libro o escucha un podcast inspirador',
    '🌱 Aprovecha para hacer algo creativo',
    '🙏 Practica la gratitud en este momento de calma',
    '💆‍♂️ Comparte tu tranquilidad con otros'
  ],
  'Cansado': [
    '😴 Descansa y respeta tus límites',
    '💧 Hidrátate bien para recuperar energía',
    '🧘‍♀️ Haz una pausa activa de 10 minutos',
    '🎵 Escucha música suave para relajarte',
    '🛌 Asegúrate de dormir al menos 7-8 horas'
  ],
  'Emocionado': [
    '🚀 Canaliza tu energía en algo productivo',
    '💡 Aprovecha esta motivación para comenzar un proyecto',
    '📝 Anota tus ideas mientras están frescas',
    '🎉 Comparte tu emoción con otros',
    '🌟 Visualiza tus metas y sueños'
  ],
  'Neutral': [
    '🧘‍♀️ Practica la atención plena y el mindfulness',
    '📅 Planifica tu día de manera equilibrada',
    '🥗 Mantén una alimentación balanceada',
    '🤝 Conecta con amigos o familiares',
    '🌿 Aprovecha para aprender algo nuevo'
  ],
};

// Consejos generales (cuando no hay estado registrado)
const GENERAL_TIPS = [
  '🌟 Cuida tu salud mental tanto como la física',
  '🗓️ Registra tu estado de ánimo diariamente para conocerte mejor',
  '💝 Practica la auto-compasión y el amor propio',
  '🧘‍♀️ La meditación mejora significativamente el bienestar emocional',
  '📚 Leer sobre inteligencia emocional puede cambiar tu vida',
  '🤝 Cultiva relaciones saludables y auténticas',
  '🎯 Establece metas realistas y celebra tus logros'
];

export default function TipsScreen() {
  const [todayMood, setTodayMood] = useState(null);
  const [currentTips, setCurrentTips] = useState([]);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    loadTips();
  }, []);

  const loadTips = async () => {
    try {
      const mood = await getTodayMood();
      setTodayMood(mood);
      
      if (mood && TIPS_DATABASE[mood.mood]) {
        const tips = TIPS_DATABASE[mood.mood];
        // Mezclar consejos para variedad
        const shuffled = [...tips].sort(() => Math.random() - 0.5);
        setCurrentTips(shuffled);
      } else {
        // Si no hay estado registrado, usar consejos generales
        const shuffled = [...GENERAL_TIPS].sort(() => Math.random() - 0.5);
        setCurrentTips(shuffled);
      }
    } catch (error) {
      console.error('Error cargando consejos:', error);
      setCurrentTips(GENERAL_TIPS);
    }
  };

  const nextTip = () => {
    if (currentTips.length > 0) {
      setTipIndex((tipIndex + 1) % currentTips.length);
    }
  };

  const prevTip = () => {
    if (currentTips.length > 0) {
      setTipIndex((tipIndex - 1 + currentTips.length) % currentTips.length);
    }
  };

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

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.scrollContainer}>
      
      {/* Encabezado */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>💡 Consejos personalizados</Text>
        <Text style={globalStyles.text}>
          Basados en tu estado de ánimo actual
        </Text>
        {todayMood && (
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            marginTop: 10,
            backgroundColor: colors.backgroundCardHover,
            padding: 10,
            borderRadius: 10
          }}>
            <Text style={{ fontSize: 30, marginRight: 10 }}>
              {getMoodEmoji(todayMood.mood)}
            </Text>
            <Text style={[globalStyles.textWhite, { fontSize: 16 }]}>
              Estado actual: {todayMood.mood}
            </Text>
          </View>
        )}
      </View>

      {/* Consejo actual */}
      {currentTips.length > 0 ? (
        <View style={[globalStyles.card, { 
          minHeight: 200,
          backgroundColor: colors.backgroundCardHover,
          borderColor: colors.primary,
          borderWidth: 1,
        }]}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 50, marginBottom: 16 }}>💫</Text>
            <Text style={[globalStyles.title, { fontSize: 20, textAlign: 'center' }]}>
              {currentTips[tipIndex]}
            </Text>
            <Text style={[globalStyles.text, { marginTop: 16, fontSize: 12 }]}>
              Consejo {tipIndex + 1} de {currentTips.length}
            </Text>
          </View>
          
          {/* Navegación de consejos */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
            <TouchableOpacity 
              style={[globalStyles.button, { flex: 1, marginRight: 5, paddingVertical: 10 }]}
              onPress={prevTip}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[globalStyles.button, { flex: 1, marginLeft: 5, paddingVertical: 10 }]}
              onPress={nextTip}
            >
              <Ionicons name="bulb-outline" size={50} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={globalStyles.card}>
          <View style={globalStyles.emptyState}>
            <Ionicons name="bulb-outline" size={50} color={colors.textSecondary} />
            <Text style={globalStyles.emptyStateText}>
              No hay consejos disponibles
            </Text>
          </View>
        </View>
      )}

      {/* Consejos rápidos adicionales */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>🌈 Consejos para tu bienestar</Text>
        
        <View style={{ marginVertical: 4 }}>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 10 }}>🧘</Text>
            <Text style={[globalStyles.textWhite, { flex: 1 }]}>
              Practica meditación 5 minutos al día
            </Text>
          </View>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 10 }}>💧</Text>
            <Text style={[globalStyles.textWhite, { flex: 1 }]}>
              Mantente hidratado para un mejor estado de ánimo
            </Text>
          </View>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 10 }}>🏃</Text>
            <Text style={[globalStyles.textWhite, { flex: 1 }]}>
              El ejercicio regular reduce el estrés y la ansiedad
            </Text>
          </View>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 10 }}>😴</Text>
            <Text style={[globalStyles.textWhite, { flex: 1 }]}>
              Dormir bien es clave para tu salud emocional
            </Text>
          </View>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 10 }}>🤗</Text>
            <Text style={[globalStyles.textWhite, { flex: 1 }]}>
              Conecta con personas que te hagan sentir bien
            </Text>
          </View>
        </View>
      </View>

      {/* Botón de actualizar */}
      <TouchableOpacity 
        style={[globalStyles.button, { marginTop: 8 }]}
        onPress={loadTips}
      >
        <Text style={globalStyles.buttonText}>🔄 Actualizar consejos</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}