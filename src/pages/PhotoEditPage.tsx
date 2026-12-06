import { useState, useEffect } from 'react';
import type React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Title,
  Stack,
  Group,
  Button,
  Select,
  Textarea,
  NumberInput,
  Text,
  Image,
  Card,
  Grid,
  Center,
  Loader,
  Alert,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { PoleType, PoleMaterial, PoleCondition, PolePhoto } from '../shared/types';
import { poleTypeLabels, materialLabels, conditionLabels } from '../shared/utils/labels';
import { photoApi } from '../entities/pole-photo/api'; // <--- ДОБАВИЛИ ИМПОРТ

export function PhotoEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [photo, setPhoto] = useState<PolePhoto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Поля формы
  const [poleType, setPoleType] = useState<PoleType | null>(null);
  const [material, setMaterial] = useState<PoleMaterial | null>(null);
  const [condition, setCondition] = useState<PoleCondition>('unknown');
  const [comment, setComment] = useState('');
  const [latitude, setLatitude] = useState<number | ''>('');
  const [longitude, setLongitude] = useState<number | ''>('');

  // Загружаем данные при монтировании
  useEffect(() => {
    if (!id) return;
    setIsLoading(true);

    photoApi.getById(id)
      .then((data) => {
        setPhoto(data);
        // Заполняем форму полученными данными
        setPoleType(data.poleType);
        setMaterial(data.material);
        setCondition(data.condition);
        setComment(data.comment ?? '');
        setLatitude(data.latitude ?? '');
        setLongitude(data.longitude ?? '');
      })
      .catch((err) => {
        setError(err.message || 'Не удалось загрузить данные');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const handleNumberChange =
    (setter: React.Dispatch<React.SetStateAction<number | ''>>) =>
    (value: number | string) => {
      if (value === '' || value === null || value === undefined) {
        setter('');
      } else if (typeof value === 'number') {
        setter(value);
      } else {
        const parsed = Number(value);
        setter(Number.isNaN(parsed) ? '' : parsed);
      }
    };

  const onSave = async () => {
    if (!id) return;
    setIsSubmitting(true);

    try {
      // Отправляем PUT запрос на сервер
      await photoApi.update(id, {
        pole_type: poleType, // Отправляем snake_case, как ждет бэкенд
        material: material,
        condition: condition,
        comment: comment || null,
        latitude: latitude === '' ? null : latitude,
        longitude: longitude === '' ? null : longitude,
      });

      notifications.show({
        title: 'Успешно',
        message: 'Данные фотографии обновлены',
        color: 'green',
      });

      navigate(`/photos/${id}`);
    } catch (err: any) {
      // Если сервер вернул 403 (чужая фотография), мы покажем это здесь
      notifications.show({
        title: 'Ошибка',
        message: err.message || 'Не удалось сохранить изменения',
        color: 'red',
      });
    } finally {
      setIsSubmitting(false);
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
        <Button component={Link} to="/" w={150}>← К списку</Button>
      </Stack>
    );
  }

  return (
    <Stack>
      <Title order={2}>Редактирование записи #{photo.id}</Title>

      <Grid>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card withBorder padding="sm">
            <Image
              src={photo.imageUrl}
              alt={photo.fileName}
              radius="md"
              fallbackSrc="https://placehold.co/600x400?text=No+image"
            />
            <Text size="xs" c="dimmed" mt="xs">{photo.fileName}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 7 }}>
          <Stack maw={640}>
            <Select
              label="Тип опоры"
              data={Object.entries(poleTypeLabels).map(([value, label]) => ({ value, label }))}
              value={poleType}
              onChange={(v) => setPoleType((v as PoleType) ?? null)}
            />
            <Select
              label="Материал"
              data={Object.entries(materialLabels).map(([value, label]) => ({ value, label }))}
              value={material}
              onChange={(v) => setMaterial((v as PoleMaterial) ?? null)}
            />
            <Select
              label="Состояние"
              data={Object.entries(conditionLabels).map(([value, label]) => ({ value, label }))}
              value={condition}
              onChange={(v) => setCondition((v as PoleCondition) ?? 'unknown')}
            />
            <Textarea
              label="Комментарий"
              value={comment}
              onChange={(e) => setComment(e.currentTarget.value)}
              autosize
              minRows={2}
            />
            <Group grow>
              <NumberInput
                label="Широта"
                value={latitude}
                onChange={handleNumberChange(setLatitude)}
                decimalScale={6}
              />
              <NumberInput
                label="Долгота"
                value={longitude}
                onChange={handleNumberChange(setLongitude)}
                decimalScale={6}
              />
            </Group>

            <Group justify="flex-end">
              <Button variant="default" component={Link} to={`/photos/${photo.id}`} disabled={isSubmitting}>
                Отмена
              </Button>
              <Button onClick={onSave} loading={isSubmitting}>
                Сохранить
              </Button>
            </Group>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}