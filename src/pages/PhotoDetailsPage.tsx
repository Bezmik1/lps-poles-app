import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Image, Title, Group, Stack, Text, Button, Card, Grid,
  Center, Loader, Alert, Modal, // <--- ДОБАВИЛИ Modal
} from '@mantine/core';
import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications'; // <--- ДОБАВИЛИ УВЕДОМЛЕНИЯ
import { useAuth } from '../features/auth/AuthContext'; // <--- ДОБАВИЛИ АВТОРИЗАЦИЮ
import { PoleConditionBadge } from '../entities/pole-photo/PoleConditionBadge';
import { materialLabels, poleTypeLabels } from '../shared/utils/labels';
import type { PolePhoto } from '../shared/types';
import { photoApi } from '../entities/pole-photo/api';

export function PhotoDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // Получаем текущего пользователя
  
  const [photo, setPhoto] = useState<PolePhoto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isDeleting, setIsDeleting] = useState(false); // Состояние удаления
  const [isModalOpen, setIsModalOpen] = useState(false); // Состояние окна подтверждения

  useEffect(() => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    photoApi.getById(id)
      .then((data) => {
        setPhoto(data);
      })
      .catch((err) => {
        setError(err.message || 'Не удалось загрузить данные фотографии');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  // Функция удаления
  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);

    try {
      await photoApi.delete(id);
      notifications.show({
        title: 'Удалено',
        message: 'Фотография успешно удалена',
        color: 'green',
      });
      navigate('/'); // Уходим на главную
    } catch (err: any) {
      notifications.show({
        title: 'Ошибка',
        message: err.message || 'Не удалось удалить',
        color: 'red',
      });
      setIsModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <Center h="50vh">
        <Loader size="xl" />
      </Center>
    );
  }

  if (error || !photo) {
    return (
      <Stack>
        <Alert color="red" title="Ошибка">
          {error || 'Запись не найдена'}
        </Alert>
        <Button component={Link} to="/" w={150}>
          ← К списку
        </Button>
      </Stack>
    );
  }

  // ПРОВЕРКА ПРАВ: сравниваем ID текущего юзера и ID загрузившего
  const isOwner = String(user?.id) === String(photo.uploadedBy || (photo as any).uploaded_by);

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Запись #{photo.id}</Title>
        <Group>
          <Button variant="default" component={Link} to="/">← К списку</Button>
          
          {/* Кнопки показываются ТОЛЬКО если ты владелец */}
          {isOwner && (
            <>
              <Button color="red" variant="light" onClick={() => setIsModalOpen(true)}>
                Удалить
              </Button>
              <Button onClick={() => navigate(`/photos/${photo.id}/edit`)}>
                Редактировать
              </Button>
            </>
          )}
        </Group>
      </Group>

      <Grid>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Image
            src={photo.imageUrl}
            alt={photo.fileName}
            radius="md"
            fallbackSrc="https://placehold.co/800x600?text=No+image"
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card withBorder>
            <Stack>
              <div>
                <Text size="sm" c="dimmed">Файл</Text>
                <Text>{photo.fileName}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">Тип опоры</Text>
                <Text>{poleTypeLabels[photo.poleType]}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">Материал</Text>
                <Text>{materialLabels[photo.material]}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">Состояние</Text>
                <PoleConditionBadge condition={photo.condition} />
              </div>
              <div>
                <Text size="sm" c="dimmed">Уверенность</Text>
                <Text>{(photo.confidence * 100).toFixed(0)}%</Text>
              </div>
              {photo.latitude !== undefined && photo.longitude !== undefined && (
                <div>
                  <Text size="sm" c="dimmed">Координаты</Text>
                  <Text>{photo.latitude}, {photo.longitude}</Text>
                </div>
              )}
              {photo.comment && (
                <div>
                  <Text size="sm" c="dimmed">Комментарий</Text>
                  <Text>{photo.comment}</Text>
                </div>
              )}
              <div>
                <Text size="sm" c="dimmed">Загружено</Text>
                <Text>{new Date(photo.uploadedAt).toLocaleString('ru-RU')}</Text>
              </div>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>

      {/* ОКНО ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ */}
      <Modal 
        opened={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Подтвердите удаление"
        centered
      >
        <Text mb="lg">Вы уверены, что хотите удалить эту фотографию? Это действие нельзя отменить.</Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={() => setIsModalOpen(false)} disabled={isDeleting}>
            Отмена
          </Button>
          <Button color="red" onClick={handleDelete} loading={isDeleting}>
            Удалить
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}