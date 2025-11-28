
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast'; // ✅ CORREGIDO
import type { Rating } from '@/types/book'; // ✅ INTERFAZ IMPORTADA

export default function AdminPage() {
  const router = useRouter();
  const { toast } = useToast(); // ✅ USO CORRECTO DEL HOOK
  const [ratings, setRatings] = useState<Rating[]>([]); // ✅ TIPO CORRECTO
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    loadRatings();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/me');
      if (response.data.role !== 'admin') {
        router.push('/login');
      }
    } catch (error) {
      router.push('/login');
    }
  };

  const loadRatings = async () => {
    try {
      const response = await api.get('/admin/ratings');
      setRatings(response.data);
    } catch (error) {
      toast({ title: 'Error', description: 'No se pudieron cargar las calificaciones', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const deleteRating = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta calificación?')) return;

    try {
      await api.delete(`/admin/ratings/${id}`);
      toast({ title: 'Éxito', description: 'Calificación eliminada' });
      loadRatings();
    } catch (error) {
      toast({ title: 'Error', description: 'No se pudo eliminar', variant: 'destructive' });
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout');
      router.push('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Cargando...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Panel de Administrador</h1>
        <div className="flex gap-2">
          <Button onClick={loadRatings}>Actualizar</Button>
          <Button variant="outline" onClick={logout}>
            Cerrar Sesión
          </Button>
        </div>
      </header>

      {ratings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">No hay calificaciones registradas</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ratings.map((rating) => (
            <Card key={rating.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <div>
                    <p className="text-lg font-medium">{rating.user_name}</p>
                    <p className="text-sm text-gray-500">{rating.user_email}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        className={star <= rating.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Libro ID:</span> {rating.book_id}
                </p>
                {rating.review && (
                  <p className="text-sm mb-4">
                    <span className="font-medium">Reseña:</span> {rating.review}
                  </p>
                )}
                <p className="text-xs text-gray-400 mb-4">
                  Calificado el: {new Date(rating.created_at).toLocaleDateString()}
                </p>
                <Button variant="destructive" size="sm" onClick={() => deleteRating(rating.id)}>
                  Eliminar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}