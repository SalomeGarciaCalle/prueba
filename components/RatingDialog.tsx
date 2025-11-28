'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import { api } from '@/lib/api';
import { StarRating } from './StarRating';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { GoogleBook } from '@/types/book';

interface RatingDialogProps {
  book: GoogleBook;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RatingDialog({ book, open, onOpenChange }: RatingDialogProps) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const submitRating = async () => {
    if (rating === 0) {
      toast({ title: 'Error', description: 'Debes seleccionar una puntuación', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/rate-book', {
        bookId: book.id,
        rating,
        review,
      });
      
      toast({ title: 'Éxito', description: 'Calificación guardada correctamente' });
      onOpenChange(false);
      setRating(0);
      setReview('');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        
        if (axiosError.response?.status === 401) {
          toast({ title: 'Error', description: 'Debes iniciar sesión para calificar', variant: 'destructive' });
        } else {
          toast({ title: 'Error', description: 'No se pudo guardar la calificación', variant: 'destructive' });
        }
      } else {
        toast({ title: 'Error', description: 'Ocurrió un error inesperado', variant: 'destructive' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Calificar: {book.volumeInfo?.title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <label className="block text-sm font-medium mb-2">Puntuación</label>
            <StarRating rating={rating} onRatingChange={setRating} />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Reseña (opcional)</label>
            <Textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Escribe tu opinión sobre este libro..."
              rows={4}
            />
          </div>
          
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={submitRating} disabled={isSubmitting}>
              {isSubmitting ? 'Guardando...' : 'Guardar Calificación'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}