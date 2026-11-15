import { Paper, Title, Text, Button, Stack } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null; // Защита на всякий случай

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Paper withBorder shadow="sm" p="xl" radius="md" style={{ maxWidth: 500, margin: '0 auto' }}>
      <Title order={2} mb="md">Профиль пользователя</Title>
      
      <Stack gap="xs" mb="xl">
        <Text><strong>ID:</strong> {user.id}</Text>
        <Text><strong>Имя:</strong> {user.name}</Text>
        <Text><strong>Email:</strong> {user.email}</Text>
      </Stack>

      <Button color="red" variant="outline" onClick={handleLogout}>
        Выйти из аккаунта
      </Button>
    </Paper>
  );
};