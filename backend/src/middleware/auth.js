import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "torque_maritime_academy_jwt_secret_key_2026";

/**
 * Authentication Middleware: Verifies the JWT token in Authorization header.
 * Attaches decoded payload { id, email, role, name } to req.user.
 */
export const authenticate = (req, res, next) => {
  const authHeader = req.header("Authorization");
  const token = authHeader && authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    return res.status(401).json({
      error: { message: "Access denied. Authentication token is required." }
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      error: { message: "Invalid or expired authentication token." }
    });
  }
};

/**
 * Authorization Middleware: Checks if user's role is allowed.
 * Usage: authorize("admin", "instructor")
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { message: "Forbidden. You do not have permission to access this resource." }
      });
    }
    next();
  };
};

export { JWT_SECRET };

