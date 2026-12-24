// Writes the hashed admin password and a random session secret into .env
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const password = process.env.ADMIN_PW || '';
if (password.length < 8) {
  console.error('Set ADMIN_PW to at least 8 characters (see README.md)');
  process.exit(1);
}

const file = path.join(__dirname, '..', '.env');
let env = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : fs.readFileSync(file + '.example', 'utf8');

function set(name, value) {
  const line = `${name}='${value}'`;
  const pattern = new RegExp(`^${name}=.*$`, 'm');
  // A function as replacement keeps the $ signs in the hash unchanged
  env = pattern.test(env) ? env.replace(pattern, () => line) : env.trimEnd() + '\n' + line + '\n';
}

set('ADMIN_PASSWORD', bcrypt.hashSync(password, 10));
set('SESSION_SECRET', crypto.randomBytes(32).toString('hex'));
fs.writeFileSync(file, env);
console.log('.env updated. Restart the server if it is running.');
