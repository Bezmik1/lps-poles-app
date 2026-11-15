import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Loader, Center } from '@mantine/core';

export const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();

  // Пока проверяем токен при загрузке страницы, показываем лоадер
  if (isLoading) {
    return (
      <Center h="50vh">
        <Loader size="xl" />
      </Center>
    );
  }

  // Если пользователя нет, выкидываем на страницу логина
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Если пользователь есть, рендерим дочерние маршруты
  return <Outlet />;
};