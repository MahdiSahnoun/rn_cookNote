export type User = {
  id: string
  name: string
  email: string
  // Jamais le mot de passe en clair : uniquement son empreinte SHA-256 salée.
  passwordHash: string
  salt: string
  createdAt: string
}

// Ce que l'interface a le droit de connaître d'un utilisateur.
export type PublicUser = Omit<User, 'passwordHash' | 'salt'>

export type RegisterInput = {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export type LoginInput = Pick<RegisterInput, 'email' | 'password'>
