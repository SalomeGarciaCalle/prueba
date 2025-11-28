'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RatingDialog } from './RatingDialog';
import { BookOpen, Star } from 'lucide-react';

interface GoogleBook {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    imageLinks?: {
      thumbnail?: string;
    };
  };
}

interface BookCardProps {
  book: GoogleBook;
}

export function BookCard({ book }: BookCardProps) {
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [averageRating, setAverageRating] = useState(4.5);

  const volumeInfo = book.volumeInfo || {};

  return (
    <>
      <Card className="cursor-pointer hover:shadow-lg transition-shadow">
        <CardHeader>
          {volumeInfo.imageLinks?.thumbnail ? (
            <img
              src={volumeInfo.imageLinks.thumbnail}
              alt={volumeInfo.title}
              className="w-full h-48 object-cover rounded-md mb-4"
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 rounded-md mb-4 flex items-center justify-center">
              <BookOpen size={48} className="text-gray-400" />
            </div>
          )}
          <CardTitle className="text-lg">{volumeInfo.title}</CardTitle>
          <CardDescription>
            {volumeInfo.authors?.join(', ') || 'Autor desconocido'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              <Star className="fill-yellow-400 text-yellow-400" size={16} />
              <span className="text-sm">{averageRating}</span>
            </div>
            <button
              onClick={() => setShowRatingDialog(true)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Calificar
            </button>
          </div>
        </CardContent>
      </Card>

      <RatingDialog
        book={book}
        open={showRatingDialog}
        onOpenChange={setShowRatingDialog}
      />
    </>
  );
}