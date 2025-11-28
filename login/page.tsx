'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<'user' | 'admin'>('user');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = userType === 'admin' ? '/login/admin' : '/login/user';
      const response = await api.post(endpoint, { email, password });
      
      toast({ title: 'Éxito', description: `Bienvenido ${response.data.user.name}` });
      router.push(userType === 'admin' ? '/admin' : '/');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 401) {
          toast({ title: 'Error', description: 'Credenciales inválidas', variant: 'destructive' });
        } else {
          toast({ title: 'Error', description: 'Error al iniciar sesión', variant: 'destructive' });
        }
      } else {
        toast({ title: 'Error', description: 'Ocurrió un error inesperado', variant: 'destructive' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-center">Iniciar Sesión</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex gap-2 mb-4">
              <Button
                type="button"
                variant={userType === 'user' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setUserType('user')}
              >
                Usuario
              </Button>
              <Button
                type="button"
                variant={userType === 'admin' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setUserType('admin')}
              >
                Administrador
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Contraseña</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Cargando...' : 'Iniciar Sesión'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              ¿No tienes cuenta?{' '}
              <button
                onClick={() => router.push('/register')}
                className="text-blue-600 hover:underline"
              >
                Regístrate
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}