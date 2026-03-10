import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { RefreshToken } from '../entities/RefreshToken';
// import { hashPassword, comparePassword } from '../utils/password'; // BUG: Not using hashPassword
import { comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../middlewares/error.middleware';
import { AuthResponse } from '../types';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private tokenRepository = AppDataSource.getRepository(RefreshToken);

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    // BUG: No validation for email already exists
    // Should check if user exists before creating

    // BUG: Password is stored in plain text - missing hashing!
    const user = this.userRepository.create({
      name,
      email,
      password: password, // SECURITY ISSUE: Not hashed!
    });

    await this.userRepository.save(user);

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email });

    await this.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email });

    await this.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = verifyRefreshToken(refreshToken);

    const storedToken = await this.tokenRepository.findOne({
      where: { token: refreshToken, userId: payload.id, isRevoked: false },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    await this.tokenRepository.update({ id: storedToken.id }, { isRevoked: true });

    const newAccessToken = generateAccessToken({ id: payload.id, email: payload.email });
    const newRefreshToken = generateRefreshToken({ id: payload.id, email: payload.email });

    await this.saveRefreshToken(payload.id, newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    await this.tokenRepository.update({ token: refreshToken }, { isRevoked: true });
  }

  private async saveRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const refreshToken = this.tokenRepository.create({
      token,
      userId,
      expiresAt,
    });

    await this.tokenRepository.save(refreshToken);
  }
}
