const db = require('../config/db');
const bcrypt = require('bcryptjs');

class UserModel {
  // Buscar usuario por correo electrónico
  static async findByEmail(email) {
    const [rows] = await db.query(
      `SELECT u.*, r.nombre_rol as roleName 
       FROM usuarios u 
       JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.email = ? AND u.estado = 1 
       LIMIT 1`,
      [email]
    );
    return rows[0] || null;
  }

  // Verificar contraseña mediante bcrypt
  static async verifyPassword(plainPassword, passwordHash) {
    return await bcrypt.compare(plainPassword, passwordHash);
  }

  // Crear nuevo usuario con hash
  static async create({ id_rol, nombre, email, password, telefono }) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const [result] = await db.query(
      `INSERT INTO usuarios (id_rol, nombre, email, password_hash, telefono) 
       VALUES (?, ?, ?, ?, ?)`,
      [id_rol, nombre, email, hash, telefono]
    );
    return result.insertId;
  }
}

module.exports = UserModel;
