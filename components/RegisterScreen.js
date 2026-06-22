// components/RegisterScreen.js - Pantalla para registrar estado de ánimo
// Descripción: Permite seleccionar el estado de ánimo y agregar una nota

import React, { useState } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, TextInput, 
  Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { globalStyles, colors } from './styles';
import { Ionicons } from '@expo/vector-icons';
import { saveMood } from '../utils/storage';

// Lista de estados de ánimo disponibles
const MOODS = [
  { name: 'Feliz', emoji: '😊', color: colors.moodHappy },
  { name: 'Calmado', emoji: '😌', color: colors.moodCalm },
  { name: 'Emocionado', emoji: '🤩', color: colors.moodExcited },
  { name: 'Neutral', emoji: '😐', color: colors.moodNeutral },
  { name: 'Triste', emoji: '😢', color: colors.moodSad },
  { name: 'Ansioso', emoji: '😰', color: colors.moodAnxious },
  { name: 'Enojado', emoji: '😠', color: colors.moodAngry },
  { name: 'Cansado', emoji: '😴', color: colors.moodTired },
];

export default function RegisterScreen({ navigation }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Función para guardar el registro
  const handleSave = async () => {
    // Validaciones - Manejo de errores
    if (!selectedMood) {
      Alert.alert(
        '⚠️ Selecciona un estado',
        'Por favor, selecciona cómo te sientes antes de guardar.',
        [{ text: 'Entendido' }]
      );
      return;
    }

    try {
      setIsSaving(true);
      
      // Crear objeto de registro
      const moodData = {
        mood: selectedMood.name,
        emoji: selectedMood.emoji,
        note: note.trim() || '',
        date: new Date().toISOString(),
      };

      // Guardar en almacenamiento
      await saveMood(moodData);
      
      // Mostrar mensaje de éxito
      Alert.alert(
        '✅ ¡Registro guardado!',
        `Has registrado tu estado de ánimo como "${selectedMood.name}"`,
        [
          { 
            text: 'Ver historial', 
            onPress: () => navigation.navigate('Historial') 
          },
          { text: 'Registrar otro', style: 'cancel' }
        ]
      );

      // Limpiar formulario
      setSelectedMood(null);
      setNote('');

    } catch (error) {
      // Manejo de errores al guardar
      console.error('Error al guardar:', error);
      Alert.alert(
        '❌ Error',
        'Hubo un problema al guardar tu registro. Por favor, intenta de nuevo.',
        [{ text: 'Intentar de nuevo' }]
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={globalStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={globalStyles.scrollContainer}>
        
        {/* Título */}
        <View style={globalStyles.card}>
          <Text style={globalStyles.title}>📝 ¿Cómo te sientes hoy?</Text>
          <Text style={globalStyles.text}>
            Selecciona tu estado de ánimo y escribe cómo te sientes
          </Text>
        </View>

        {/* Selección de estado de ánimo */}
        <View style={globalStyles.card}>
          <Text style={globalStyles.subtitle}>Selecciona tu estado</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            {MOODS.map((mood) => (
              <TouchableOpacity
                key={mood.name}
                style={{
                  alignItems: 'center',
                  padding: 12,
                  margin: 6,
                  borderRadius: 12,
                  backgroundColor: selectedMood?.name === mood.name ? mood.color : colors.backgroundCardHover,
                  borderWidth: selectedMood?.name === mood.name ? 3 : 1,
                  borderColor: selectedMood?.name === mood.name ? mood.color : colors.border,
                  minWidth: 75,
                  transform: [{ scale: selectedMood?.name === mood.name ? 1.05 : 1 }],
                }}
                onPress={() => setSelectedMood(mood)}
              >
                <Text style={{ fontSize: 32 }}>{mood.emoji}</Text>
                <Text style={[globalStyles.text, { color: colors.text, marginTop: 4 }]}>
                  {mood.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Nota opcional */}
        <View style={globalStyles.card}>
          <Text style={globalStyles.subtitle}>✍️ Nota (opcional)</Text>
          <TextInput
            style={[
              globalStyles.input,
              { 
                minHeight: 100, 
                textAlignVertical: 'top',
                paddingTop: 12,
              }
            ]}
            placeholder="¿Cómo te sientes? ¿Qué pasó hoy?"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
            value={note}
            onChangeText={setNote}
            maxLength={500}
          />
          <Text style={[globalStyles.text, { textAlign: 'right', fontSize: 12 }]}>
            {note.length}/500 caracteres
          </Text>
        </View>

        {/* Botón guardar */}
        <TouchableOpacity
          style={[
            globalStyles.button,
            { 
              backgroundColor: selectedMood ? colors.primary : '#2A2A4A',
              marginTop: 8,
              paddingVertical: 16,
            }
          ]}
          onPress={handleSave}
          disabled={!selectedMood || isSaving}
        >
          <Text style={globalStyles.buttonText}>
            {isSaving ? 'Guardando...' : '💾 Guardar registro'}
          </Text>
        </TouchableOpacity>

        {/* Indicador de selección */}
        {selectedMood && (
          <View style={[globalStyles.card, { backgroundColor: 'transparent', borderWidth: 0 }]}>
            <Text style={[globalStyles.text, { textAlign: 'center' }]}>
              Estado seleccionado: {selectedMood.emoji} {selectedMood.name}
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}