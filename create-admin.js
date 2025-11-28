

async function registerAdmin() {
  // Conectar a la base de datos
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME
  });

  // Datos del admin
  const adminEmail = 'admin@ejemplo.com'; // Cambia si quieres
  const adminPassword = 'admin123'; // ⚠️ CAMBIA ESTA CONTRASEÑA
  const adminName = 'Administrador';

  try {
    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    // Insertar en la base de datos
    const [result] = await connection.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [adminName, adminEmail, hashedPassword, 'admin']
    );
    
    console.log('\n✅ ¡ADMIN CREADO EXITOSAMENTE!');
    console.log('================================');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('================================\n');
    
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('\n⚠️  El email ya existe en la base de datos');
      console.log('Intenta con otro email o elimina el usuario existente\n');
    } else {
      console.error('\n❌ Error:', error.message, '\n');
    }
  } finally {
    await connection.end();
  }
}

registerAdmin();