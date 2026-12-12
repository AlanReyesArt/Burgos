// Middleware para verificar si el usuario tiene una sesión iniciada
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
    return res.status(401).json({ success: false, message: 'Acceso no autorizado. Inicie sesión.' });
  }
  return res.redirect('/auth/login');
};

// Middleware para autorizar según rol del usuario (ADMIN vs VENDEDOR)
const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ success: false, message: 'No autenticado.' });
    }
    const userRole = req.session.user.roleName;
    if (allowedRoles.includes(userRole)) {
      return next();
    }
    if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
      return res.status(403).json({ success: false, message: 'Permiso denegado para su rol.' });
    }
    return res.status(403).render('errors/403', { message: 'No tiene permisos para acceder a este módulo.' });
  };
};

module.exports = {
  isAuthenticated,
  checkRole
};
