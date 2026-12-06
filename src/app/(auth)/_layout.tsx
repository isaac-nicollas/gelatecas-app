// Arquivo: src/app/(auth)/_layout.tsx
// Telas públicas (login e cadastro). Se o usuário já está logado, vai direto para o Início.
import { Redirect, Stack } from 'expo-router';
import { Carregando } from '../../components/Estados';
import { useAuth } from '../../context/AuthContext';

export default function AuthLayout() {
  const { token, carregando } = useAuth();

  if (carregando) return <Carregando />;
  if (token) return <Redirect href="/" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
