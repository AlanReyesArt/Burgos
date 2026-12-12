const UserModel = require('../models/UserModel');

class AuthController {
  // Renderizar formulario de login
  static showLogin(req, res) {
    if (req.session && req.session.user) {
      return res.redirect('/dashboard');
    }
    res.render('auth/login', { error: null });
  }

  // Procesar inicio de sesión
  static async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Ingrese correo y contraseña.' });
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Credenciales inválidas.' });
      }

      const isMatch = await UserModel.verifyPassword(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Credenciales inválidas.' });
      }

      // Guardar sesión en el servidor
      req.session.user = {
        id: user.id_usuario,
        name: user.nombre,
        email: user.email,
        roleId: user.id_rol,
        roleName: user.roleName
      };

      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.json({ 
          success: true, 
          message: 'Inicio de sesión exitoso', 
          user: req.session.user 
        });
      }

      return res.redirect('/dashboard');
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ success: false, message: 'Error interno en el servidor.' });
    }
  }

  // Cerrar sesión
  static logout(req, res) {
    req.session.destroy(err => {
      if (err) console.error('Error al destruir sesión:', err);
      res.redirect('/auth/login');
    });
  }
}

module.exports = AuthController;
