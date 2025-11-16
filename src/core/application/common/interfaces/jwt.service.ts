export abstract class JwtService {
  abstract generateToken(
    userId: number,
    mobilePhone: string,
    name: string,
  ): string;
}
