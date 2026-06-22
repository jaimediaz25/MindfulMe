// components/styles.js - Estilos compartidos para toda la aplicación
// Descripción: Define los estilos globales y temas de color

import { StyleSheet } from 'react-native';

// Paleta de colores para la aplicación
export const colors = {
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  primaryLight: '#8B83FF',
  background: '#0F0F1A',
  backgroundCard: '#1A1A2E',
  backgroundCardHover: '#252540',
  text: '#FFFFFF',
  textSecondary: '#A0A0B8',
  border: '#2A2A4A',
  success: '#4CAF50',
  error: '#FF6B6B',
  warning: '#FFD93D',
  info: '#6C63FF',
  // Colores para estados de ánimo
  moodHappy: '#FFD93D',
  moodSad: '#6C63FF',
  moodAngry: '#FF6B6B',
  moodAnxious: '#FF9F43',
  moodCalm: '#4ECDC4',
  moodTired: '#A0A0B8',
  moodExcited: '#FF6B9D',
  moodNeutral: '#95A5A6',
};

// Estilos globales
export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: colors.backgroundCard,
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  text: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  textWhite: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  buttonDisabled: {
    backgroundColor: '#2A2A4A',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#252540',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 15,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    color: colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
});