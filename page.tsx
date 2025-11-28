'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { BookCard } from '@/components/BookCard';
import { SearchBar } from '@/components/SearchBar';
import { useRouter } from 'next/navigation';
import type { GoogleBook } from '@/types/book'; // ✅ INTERFAZ IMPORTADA

export default function Home() {
  const [books, setBooks] = useState<GoogleBook[]>([]); // ✅ TIPO CORRECTO
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadFeaturedBooks();
  }, []);

  const loadFeaturedBooks = async () => {
    try {
      const response = await api.get('/featured-books');
      setBooks(response.data);
    } catch (error) {
      console.error('Error cargando libros:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">📚 Libros Destacados</h1>
        <SearchBar />
      </header>

      {loading ? (
        <div className="text-center py-8">Cargando libros...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={() => router.push('/login')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Iniciar Sesión
        </button>
      </div>
    </div>
  );
}
