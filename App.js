// App.js - Archivo principal de la aplicación MindfulMe
// Descripción: Aplicación para seguimiento de estado de ánimo en wearable
// Autor: Joel Alejandro Lara Rodríguez y Jaime Diaz Gonzalez
// Fecha: Junio 2026

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Importar pantallas
import HomeScreen from './components/HomeScreen';
import RegisterScreen from './components/RegisterScreen';
import HistoryScreen from './components/HistoryScreen';
import ChartsScreen from './components/ChartsScreen';
import TipsScreen from './components/TipsScreen';
import ReminderScreen from './components/ReminderScreen';

// Crear navegador de tabs
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;
              const iconSize = size || 24;

              // Asignar iconos según la ruta
              if (route.name === 'Inicio') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Registrar') {
                iconName = focused ? 'add-circle' : 'add-circle-outline';
              } else if (route.name === 'Historial') {
                iconName = focused ? 'list' : 'list-outline';
              } else if (route.name === 'Gráficos') {
                iconName = focused ? 'stats-chart' : 'stats-chart-outline';
              } else if (route.name === 'Consejos') {
                iconName = focused ? 'bulb' : 'bulb-outline';
              } else if (route.name === 'Recordatorios') {
                iconName = focused ? 'notifications' : 'notifications-outline';
              }

              return <Ionicons name={iconName} size={iconSize} color={color} />;
            },
            tabBarActiveTintColor: '#6C63FF',
            tabBarInactiveTintColor: '#A0A0A0',
            tabBarStyle: {
              backgroundColor: '#1A1A2E',
              borderTopColor: '#2A2A4A',
              height: 60,
              paddingBottom: 8,
              paddingTop: 8,
            },
            tabBarLabelStyle: {
              fontSize: 10,
              fontWeight: '500',
            },
            headerStyle: {
              backgroundColor: '#1A1A2E',
            },
            headerTitleStyle: {
              color: '#FFFFFF',
              fontWeight: 'bold',
              fontSize: 18,
            },
            headerTintColor: '#FFFFFF',
            headerTitleAlign: 'center',
          })}
        >
          <Tab.Screen name="Inicio" component={HomeScreen} />
          <Tab.Screen name="Registrar" component={RegisterScreen} />
          <Tab.Screen name="Historial" component={HistoryScreen} />
          <Tab.Screen name="Gráficos" component={ChartsScreen} />
          <Tab.Screen name="Consejos" component={TipsScreen} />
          <Tab.Screen name="Recordatorios" component={ReminderScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}