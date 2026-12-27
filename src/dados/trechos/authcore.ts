  verifyAccessToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, config.security.jwt.accessSecret, {
        algorithms: ['HS256'],
        issuer: config.app.name,
        audience: 'api',
      }) as TokenPayload;

      if (decoded.type !== 'access') {
        throw new AuthenticationError('Invalid token type');
      }

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Token expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid token');
      }
      throw error;
    }
  }
