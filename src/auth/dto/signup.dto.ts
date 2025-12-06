import { IsEmail, IsString, MinLength, Matches } from 'class-validator';

export class SignupDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'username can contain only letters, numbers and underscore',
  })
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6, { message: 'password must be at least 6 characters' })
  password: string;
}
