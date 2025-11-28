const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'books'
    });
    
    const [users] = await connection.execute(
      'SELECT id, email, role FROM users WHERE email = ?',
      ['admin@example.com']
    );
    
    console.log('✅ CONEXIÓN EXITOSA');
    console.log('Usuarios encontrados:', users.length);
    console.log('Datos del usuario:', users[0]);
    
    await connection.end();
  } catch (error) {
    console.error('❌ ERROR DE CONEXIÓN:', error.message);
  }
}

testConnection();
