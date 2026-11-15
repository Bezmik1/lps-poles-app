import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextInput, PasswordInput, Button, Paper, Title, Tabs, Alert } from '@mantine/core';
import { useAuth } from '../features/auth/AuthContext';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  
  const [activeTab, setActiveTab] = useState<string | null>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (activeTab === 'login') {
        await login({ email, password });
      } else {
        await register({ email, password, name });
      }
      navigate('/'); // При успехе кидаем на главную
    } catch (err: any) {
      setError(err.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper withBorder shadow="md" p={30} mt={30} radius="md" style={{ maxWidth: 400, margin: '0 auto' }}>
      <Tabs value={activeTab} onChange={setActiveTab} mb="md">
        <Tabs.List grow>
          <Tabs.Tab value="login">Вход</Tabs.Tab>
          <Tabs.Tab value="register">Регистрация</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <Title order={3} align="center" mb="lg">
        {activeTab === 'login' ? 'С возвращением!' : 'Создать аккаунт'}
      </Title>

      {error && <Alert color="red" mb="md">{error}</Alert>}

      <form onSubmit={handleSubmit}>
        {activeTab === 'register' && (
          <TextInput
            label="Имя"
            placeholder="Ваше имя"
            required
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            mb="md"
          />
        )}
        <TextInput
          label="Email"
          placeholder="you@example.com"
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          mb="md"
        />
        <PasswordInput
          label="Пароль"
          placeholder="Ваш пароль"
          required
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          mb="xl"
        />
        <Button type="submit" fullWidth loading={loading}>
          {activeTab === 'login' ? 'Войти' : 'Зарегистрироваться'}
        </Button>
      </form>
    </Paper>
  );
};