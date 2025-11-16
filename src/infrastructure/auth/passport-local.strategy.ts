import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { LoginInteractorCommand } from '@Application/user/commands/impl/login-interactor.command';
import { validateOrReject } from 'class-validator';

@Injectable()
export class PassportLocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly commandBus: CommandBus) {
    super({ usernameField: 'mobilePhone', passReqToCallback: true });
  }

  async validate(
    req: Request,
    mobilePhone: string,
    password: string,
  ): Promise<any> {
    let fcmToken = req.body['fcmToken'];
    const deviceType = req.body['deviceType'];
    if (!fcmToken || fcmToken === 'null') {
      fcmToken = '';
    }
    const normalizedPhone = mobilePhone.startsWith('+') ? mobilePhone.slice(1) : mobilePhone;    
    const loginInteractorCommand = new LoginInteractorCommand({
      mobilePhone: normalizedPhone,
      password,
      fcmToken,
      deviceType,
    });
    await validateOrReject(loginInteractorCommand);
    return this.commandBus.execute(loginInteractorCommand);
  }
}
