import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { isUUID } from 'class-validator';

export const USER_ID_HEADER = 'x-user-id';

export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | string[] | undefined> }>();
    const raw = request.headers['x-user-id'];

    const value = Array.isArray(raw) ? raw[0] : raw;

    if (!value || !isUUID(value)) {
      throw new BadRequestException(
        `Header "${USER_ID_HEADER}" (uuid) es requerido`,
      );
    }

    return value;
  },
);
