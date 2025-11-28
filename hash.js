const bcrypt = require('bcryptjs');

bcrypt.hash('ab123456', 10).then(hash => {
  console.log('\n📋 COPIA ESTE HASH:\n');
  console.log(hash);
  console.log('\n');
});
