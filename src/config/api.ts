// Arquivo: src/config/api.ts
// Endereço base da API. Defina EXPO_PUBLIC_API_URL no arquivo .env (veja o .env.example).
import { Platform } from 'react-native';

// Valores padrão: o emulador Android enxerga o computador em 10.0.2.2; o simulador iOS usa localhost.
const urlPadrao = Platform.OS === 'android' ? 'http://10.0.2.2:3000/api' : 'http://localhost:3000/api';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? urlPadrao;
