import { Redirect, Stack } from 'expo-router';
import { Carregando } from '../../components/Estados';
import { useAuth } from '../../context/AuthContext';

export default function AuthLayout() {
  const { token, carregando } = useAuth();

  if (carregando) return <Carregando />;
  if (token) return <Redirect href="/" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
