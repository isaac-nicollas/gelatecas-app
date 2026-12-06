// Arquivo: src/app/_layout.tsx
// Layout raiz: envolve o app com o AuthProvider (Context API) e define a pilha de navegação.
// Os grupos (auth) e (app) são registrados automaticamente pelo Expo Router.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}
