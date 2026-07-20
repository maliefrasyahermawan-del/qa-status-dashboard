import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET
const EXPIRES_IN = '8h'

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, fullName: user.full_name },
    SECRET,
    { expiresIn: EXPIRES_IN },
  )
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET)
}
