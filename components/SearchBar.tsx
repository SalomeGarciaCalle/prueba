'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { BookCard } from './BookCard';
import type { GoogleBook } from '@/types/book'; // ✅ IMPORTA LA INTERFAZ

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GoogleBook[]>([]); // ✅ TIPO CORRECTO
  const [loading, setLoading] = useState(false);

  const searchBooks = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length < 3) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get(`/search-books?query=${value}`);
      setResults(response.data);
    } catch (error) {
      console.error('Error buscando:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8">
      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <Input
          placeholder="Busca un libro por título o autor..."
          value={query}
          onChange={searchBooks}
          className="pl-10"
        />
      </div>

      {query.length >= 3 && (
        <div className="mt-4">
          {loading ? (
            <div className="text-center py-4">Buscando...</div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">No se encontraron resultados</div>
          )}
        </div>
      )}
    </div>
  );
}
