// components/ReminderScreen.js - Pantalla de recordatorios
// Descripción: Configura recordatorios para registrar el estado de ánimo

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import { globalStyles, colors } from "./styles";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Configurar notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,   // 🔔 notificación visible
    shouldShowList: true,     // 📋 aparece en el historial
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function ReminderScreen() {
  const [reminders, setReminders] = useState([]);
  const [newTime, setNewTime] = useState("09:00");
  const [newMessage, setNewMessage] = useState("¿Cómo te sientes hoy? 🌟");
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    loadReminders();
    checkPermissions();

    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("mood-reminders", {
        name: "Mood Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
      });
    }
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      const { status: newStatus } =
        await Notifications.requestPermissionsAsync();
      if (newStatus !== "granted") {
        Alert.alert(
          "Permiso necesario",
          "Necesitamos permiso para enviar recordatorios",
        );
      }
    }
  };

  const loadReminders = async () => {
    try {
      const stored = await AsyncStorage.getItem("reminders");
      if (stored) {
        const parsed = JSON.parse(stored);
        setReminders(parsed);
        setIsEnabled(parsed.length > 0);
      }
    } catch (error) {
      console.error("Error cargando recordatorios:", error);
    }
  };

  const saveReminders = async (newReminders) => {
    try {
      await AsyncStorage.setItem("reminders", JSON.stringify(newReminders));
      setReminders(newReminders);
      setIsEnabled(newReminders.length > 0);
    } catch (error) {
      console.error("Error guardando recordatorios:", error);
      Alert.alert("Error", "No se pudieron guardar los recordatorios");
    }
  };

  // Función para programar notificación
  const scheduleNotification = async (time, message) => {
  try {
    const [hours, minutes] = time.split(":").map(Number);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🧠 MindfulMe",
        body: message || "¿Cómo te sientes hoy? 🌟",
        data: { type: "mood_reminder" },
      },
      trigger: {
        hour: hours,
        minute: minutes,
        repeats: true,
        channelId: "mood-reminders", // 🔥 CLAVE
      },
    });

    return true;
  } catch (error) {
    console.error("Error programando notificación:", error);
    return false;
  }
};

  // Agregar recordatorio
  const addReminder = async () => {
    // Validaciones - Manejo de errores
    if (!newTime) {
      Alert.alert("⚠️", "Por favor, ingresa una hora válida");
      return;
    }

    // Validar formato de hora
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(newTime)) {
      Alert.alert("⚠️", "Formato de hora inválido. Usa HH:MM (ejemplo: 09:00)");
      return;
    }

    if (reminders.length >= 5) {
      Alert.alert("⚠️", "Máximo 5 recordatorios permitidos");
      return;
    }

    // Programar notificación
    const success = await scheduleNotification(newTime, newMessage);

    if (success) {
      const newReminder = {
        id: Date.now().toString(),
        time: newTime,
        message: newMessage || "¿Cómo te sientes hoy? 🌟",
        active: true,
      };

      const updatedReminders = [...reminders, newReminder];
      await saveReminders(updatedReminders);

      Alert.alert("✅", `Recordatorio programado para las ${newTime}`);
      setNewTime("09:00");
      setNewMessage("¿Cómo te sientes hoy? 🌟");
    } else {
      Alert.alert("❌ Error", "No se pudo programar el recordatorio");
    }
  };

  // Eliminar recordatorio
  const deleteReminder = async (id) => {
    Alert.alert(
      "🗑️ Eliminar recordatorio",
      "¿Estás seguro de que quieres eliminar este recordatorio?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            const updated = reminders.filter((r) => r.id !== id);
            await saveReminders(updated);

            // Cancelar notificaciones (limpieza)
            await Notifications.cancelAllScheduledNotificationsAsync();

            // Reprogramar las restantes
            for (const reminder of updated) {
              await scheduleNotification(reminder.time, reminder.message);
            }

            Alert.alert("✅", "Recordatorio eliminado");
          },
        },
      ],
    );
  };

  // Activar/desactivar recordatorio
  const toggleReminder = async (id) => {
    const updated = reminders.map((r) => {
      if (r.id === id) {
        return { ...r, active: !r.active };
      }
      return r;
    });

    await saveReminders(updated);

    // Reprogramar todos
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const reminder of updated) {
      if (reminder.active) {
        await scheduleNotification(reminder.time, reminder.message);
      }
    }
  };

  return (
    <ScrollView
      style={globalStyles.container}
      contentContainerStyle={globalStyles.scrollContainer}
    >
      {/* Encabezado */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>⏰ Recordatorios</Text>
        <Text style={globalStyles.text}>
          Programa recordatorios para registrar tu estado de ánimo
        </Text>
      </View>

      {/* Estado de notificaciones */}
      <View style={globalStyles.card}>
        <View style={globalStyles.row}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons
              name={isEnabled ? "notifications" : "notifications-off"}
              size={24}
              color={isEnabled ? colors.success : colors.error}
            />
            <Text style={[globalStyles.textWhite, { marginLeft: 10 }]}>
              {isEnabled ? "Recordatorios activos" : "Sin recordatorios"}
            </Text>
          </View>
          <Text style={globalStyles.text}>{reminders.length} / 5</Text>
        </View>
      </View>

      {/* Formulario para nuevo recordatorio */}
      <View style={globalStyles.card}>
        <Text style={globalStyles.subtitle}>🆕 Nuevo recordatorio</Text>

        <Text style={[globalStyles.text, { marginBottom: 4 }]}>
          Hora (HH:MM)
        </Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Ejemplo: 09:00"
          placeholderTextColor={colors.textSecondary}
          value={newTime}
          onChangeText={setNewTime}
          keyboardType="default"
          maxLength={5}
        />

        <Text style={[globalStyles.text, { marginBottom: 4, marginTop: 8 }]}>
          Mensaje
        </Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Mensaje del recordatorio"
          placeholderTextColor={colors.textSecondary}
          value={newMessage}
          onChangeText={setNewMessage}
          maxLength={100}
        />

        <TouchableOpacity
          style={[globalStyles.button, { marginTop: 8 }]}
          onPress={addReminder}
          disabled={reminders.length >= 5}
        >
          <Text style={globalStyles.buttonText}>➕ Agregar recordatorio</Text>
        </TouchableOpacity>

        {reminders.length >= 5 && (
          <Text
            style={[
              globalStyles.text,
              { color: colors.error, textAlign: "center", marginTop: 8 },
            ]}
          >
            Límite de recordatorios alcanzado (máximo 5)
          </Text>
        )}
      </View>

      {/* Lista de recordatorios */}
      {reminders.length > 0 ? (
        <View style={globalStyles.card}>
          <Text style={globalStyles.subtitle}>📋 Mis recordatorios</Text>

          {reminders.map((reminder) => (
            <View
              key={reminder.id}
              style={[
                globalStyles.row,
                {
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[globalStyles.textWhite, { fontSize: 16 }]}>
                  ⏰ {reminder.time}
                </Text>
                <Text style={globalStyles.text} numberOfLines={1}>
                  {reminder.message}
                </Text>
                <Text
                  style={[
                    globalStyles.text,
                    {
                      fontSize: 10,
                      color: reminder.active ? colors.success : colors.error,
                    },
                  ]}
                >
                  {reminder.active ? "✅ Activo" : "❌ Desactivado"}
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Switch
                  value={reminder.active}
                  onValueChange={() => toggleReminder(reminder.id)}
                  trackColor={{ false: "#3A3A5A", true: colors.primary }}
                  thumbColor={reminder.active ? "#FFFFFF" : "#A0A0B8"}
                />
                <TouchableOpacity
                  onPress={() => deleteReminder(reminder.id)}
                  style={{ marginLeft: 10 }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={22}
                    color={colors.error}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={globalStyles.card}>
          <View style={globalStyles.emptyState}>
            <Ionicons
              name="alarm-outline"
              size={50}
              color={colors.textSecondary}
            />
            <Text style={globalStyles.emptyStateText}>
              No hay recordatorios configurados
            </Text>
            <Text
              style={[globalStyles.text, { textAlign: "center", marginTop: 8 }]}
            >
              Agrega un recordatorio para no olvidar registrar tu estado
            </Text>
          </View>
        </View>
      )}

      {/* Consejo */}
      <View
        style={[
          globalStyles.card,
          { borderLeftWidth: 4, borderLeftColor: colors.primary },
        ]}
      >
        <Text style={[globalStyles.textWhite, { fontSize: 13 }]}>
          💡 Consejo: Establece recordatorios en momentos clave del día (mañana,
          tarde y noche) para tener un mejor seguimiento de tu estado emocional.
        </Text>
      </View>
    </ScrollView>
  );
}
